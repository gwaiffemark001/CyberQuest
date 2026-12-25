import pathlib
import re
import shutil
import sys
import tempfile
import unittest
from unittest import mock

ROOT = pathlib.Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "sidecar"))
from cyberquest_sidecar import ComposeRangeManager, SidecarError


class ContainerRangePolicyTests(unittest.TestCase):
    def setUp(self):
        self.manager = ComposeRangeManager(ROOT)

    def test_catalog_has_fixed_manifest_and_isolation_markers(self):
        result = self.manager.catalog()
        self.assertEqual([lab["id"] for lab in result["labs"]], ["office-network", "blue-team-incident"])
        self.assertTrue(all(lab["manifestPresent"] for lab in result["labs"]))
        self.assertEqual(result["available"], self.manager.detect_engine() is not None)

    def test_every_fixed_manifest_has_loopback_only_services_and_pinned_base_images(self):
        for lab in self.manager.LABS.values():
            manifest = (ROOT / lab["path"]).read_text(encoding="utf-8")
            self.assertIn(f'127.0.0.1:{lab["published_port"]}:8080', manifest)
            self.assertIn("    internal: true", manifest)
            self.assertNotIn("volumes:", manifest)
            for service, limit in lab["pid_limits"].items():
                self.assertIn(f"    pids_limit: {limit}", manifest)
            for dockerfile in (ROOT / lab["path"]).parent.rglob("Dockerfile"):
                self.assertRegex(
                    dockerfile.read_text(encoding="utf-8"),
                    r"(?m)^FROM python:3\.12-alpine@sha256:[0-9a-f]{64}$",
                )


    def test_shared_analyst_image_is_digest_and_snapshot_pinned(self):
        dockerfile = (ROOT / "labs/analyst-workstation/Dockerfile").read_text(encoding="utf-8")
        self.assertRegex(
            dockerfile,
            r"(?m)^FROM --platform=linux/amd64 debian:bookworm-20261218-slim@sha256:89752e4ca018819124905ecbc6990f385c0e2aab3b7cf7ccb104d7ad3fc5ab5b$",
        )
        self.assertIn("snapshot.debian.org/archive/debian/${CQ_DEBIAN_SNAPSHOT}", dockerfile)
        self.assertIn("snapshot.debian.org/archive/debian-security/${CQ_DEBIAN_SNAPSHOT}", dockerfile)
        bootstrap = "apt-get install -y --no-install-recommends ca-certificates"
        switch_to_https = "sed -i 's#http://snapshot.debian.org/#https://snapshot.debian.org/#g' /etc/apt/sources.list"
        self.assertLess(dockerfile.index(bootstrap), dockerfile.index(switch_to_https))
        self.assertLess(
            dockerfile.index(switch_to_https),
            dockerfile.index("apt-get -o Acquire::Check-Valid-Until=false update", dockerfile.index(switch_to_https)),
        )
        self.assertIn("dpkg-query -W", dockerfile)
        self.assertIn("build-manifest.txt", dockerfile)

    def test_analyst_services_declare_the_pinned_amd64_platform(self):
        for path in (
            "labs/ranges/office-network/compose.yaml",
            "labs/ranges/blue-team-incident/compose.yaml",
        ):
            manifest = (ROOT / path).read_text(encoding="utf-8")
            self.assertRegex(manifest, r"(?ms)^  analyst:\n(?:.*\n)*?    platform: linux/amd64\n")

    def test_container_healthchecks_use_bundled_scripts(self):
        manifest = (ROOT / "labs/ranges/office-network/compose.yaml").read_text(encoding="utf-8")
        normalized_manifest = re.sub(r"\s+", "", manifest)
        self.assertEqual(normalized_manifest.count('test:["CMD","python","/app/healthcheck.py"]'), 1)
        path = "labs/web-security-lab/healthcheck.py"
        self.assertTrue((ROOT / path).is_file())
        self.assertIn('("127.0.0.1", 8080)', (ROOT / path).read_text(encoding="utf-8"))

    def test_every_container_declares_its_process_limit(self):
        manifest = (ROOT / "labs/ranges/office-network/compose.yaml").read_text(encoding="utf-8")
        self.assertEqual(manifest.count("    pids_limit: 48"), 2)
        self.assertEqual(manifest.count("    pids_limit: 64"), 1)

    def test_podman_start_applies_pid_limits_after_compose_up(self):
        engine = {
            "name": "podman",
            "command": ["podman", "compose"],
            "runtime": "podman",
            "version": "4.9.3",
        }

        current_limit = None

        def execute(command, timeout):
            if command[1] == "ps":
                return {"stdout": "container-id\n", "stderr": ""}
            if command[1] == "update":
                nonlocal current_limit
                current_limit = command[3]
            if command[1] == "exec":
                if command[-1] == "/lab-tools/network-check.py":
                    return {
                        "stdout": "web: reachable at web:8080\nrecords: reachable at records:9000\n",
                        "stderr": "",
                    }
                return {"stdout": f"{current_limit}\n", "stderr": ""}
            return {"stdout": "", "stderr": ""}

        with (
            mock.patch.object(self.manager, "detect_engine", return_value=engine),
            mock.patch.object(self.manager, "_execute", side_effect=execute) as run,
            mock.patch.object(self.manager, "_wait_for_podman_range") as wait_for_range,
        ):
            result = self.manager.start("office-network")

        updates = [
            call.args[0]
            for call in run.call_args_list
            if call.args[0][1:3] == ["update", "--pids-limit"]
        ]
        self.assertEqual(result["state"], "running")
        self.assertEqual(
            updates,
            [
                ["podman", "update", "--pids-limit", "64", "container-id"],
                ["podman", "update", "--pids-limit", "48", "container-id"],
                ["podman", "update", "--pids-limit", "48", "container-id"],
            ],
        )
        self.assertEqual(
            [
                call.args[0]
                for call in run.call_args_list
                if call.args[0][-1] == "/sys/fs/cgroup/pids.max"
            ],
            [
                ["podman", "exec", "container-id", "cat", "/sys/fs/cgroup/pids.max"],
                ["podman", "exec", "container-id", "cat", "/sys/fs/cgroup/pids.max"],
                ["podman", "exec", "container-id", "cat", "/sys/fs/cgroup/pids.max"],
            ],
        )
        container_queries = [
            call.args[0]
            for call in run.call_args_list
            if call.args[0][1:3] == ["ps", "--quiet"]
        ]
        self.assertEqual(len(container_queries), 3)
        for query, service in zip(container_queries, ("web", "records", "analyst")):
            self.assertIn(
                f"label=com.docker.compose.project={self.manager.LABS['office-network']['project']}",
                query,
            )
            self.assertIn(f"label=com.docker.compose.service={service}", query)
        wait_for_range.assert_called_once_with(
            engine,
            self.manager.LABS["office-network"],
            "container-id",
        )

    def test_podman_readiness_retries_until_network_and_host_port_are_ready(self):
        results = [
            {"stdout": "web: reachable at web:8080\nrecords: not reachable\n", "stderr": ""},
            {"stdout": "web: reachable at web:8080\nrecords: reachable at records:9000\n", "stderr": ""},
        ]
        with (
            mock.patch.object(self.manager, "_execute", side_effect=results) as execute,
            mock.patch("cyberquest_sidecar.socket.create_connection") as connect,
            mock.patch("cyberquest_sidecar.time.sleep") as sleep,
        ):
            self.manager._wait_for_podman_range(
                {"runtime": "podman"},
                self.manager.LABS["office-network"],
                "analyst-id",
            )

        self.assertEqual(execute.call_count, 2)
        self.assertEqual(
            execute.call_args_list[0].args[0],
            ["podman", "exec", "analyst-id", "python3", "/lab-tools/network-check.py"],
        )
        connect.assert_called_once_with(("127.0.0.1", 8088), timeout=2)
        sleep.assert_called_once_with(0.5)

    def test_blue_team_podman_readiness_uses_its_fixed_services_and_port(self):
        lab = self.manager.LABS["blue-team-incident"]
        with (
            mock.patch.object(
                self.manager,
                "_execute",
                return_value={
                    "stdout": (
                        "dashboard: reachable at dashboard:8080\n"
                        "events: reachable at events:9001\n"
                    ),
                    "stderr": "",
                },
            ) as execute,
            mock.patch("cyberquest_sidecar.socket.create_connection") as connect,
        ):
            self.manager._wait_for_podman_range({"runtime": "podman"}, lab, "analyst-id")

        self.assertEqual(
            execute.call_args.args[0],
            ["podman", "exec", "analyst-id", "python3", "/lab-tools/network-check.py"],
        )
        self.assertEqual(execute.call_args.kwargs["timeout"], 30)
        connect.assert_called_once_with(("127.0.0.1", 8090), timeout=2)

    def test_podman_readiness_retries_a_startup_probe_timeout(self):
        with (
            mock.patch.object(
                self.manager,
                "_execute",
                side_effect=[
                    SidecarError(504, "The readiness probe timed out."),
                    {
                        "stdout": (
                            "dashboard: reachable at dashboard:8080\n"
                            "events: reachable at events:9001\n"
                        ),
                        "stderr": "",
                    },
                ],
            ) as execute,
            mock.patch("cyberquest_sidecar.socket.create_connection"),
            mock.patch("cyberquest_sidecar.time.sleep"),
        ):
            self.manager._wait_for_podman_range(
                {"runtime": "podman"},
                self.manager.LABS["blue-team-incident"],
                "analyst-id",
            )

        self.assertEqual(execute.call_count, 2)

    def test_podman_start_cleans_up_if_pid_enforcement_fails(self):
        engine = {
            "name": "podman",
            "command": ["podman", "compose"],
            "runtime": "podman",
            "version": "4.9.3",
        }

        def execute(command, timeout):
            if command[1] == "ps":
                return {"stdout": "container-id\n", "stderr": ""}
            if command[1] == "update":
                raise SidecarError(502, "PID limit update failed.")
            return {"stdout": "", "stderr": ""}

        with mock.patch.object(self.manager, "detect_engine", return_value=engine), mock.patch.object(
            self.manager, "_execute", side_effect=execute
        ) as run:
            with self.assertRaises(SidecarError) as error:
                self.manager.start("office-network")

        self.assertIn("PID limit update failed.", error.exception.message)
        self.assertTrue(any(call.args[0][-2:] == ["down", "--remove-orphans"] for call in run.call_args_list))
        self.assertNotIn("office-network", self.manager.active)

    def test_podman_start_stops_range_if_readiness_fails(self):
        engine = {
            "name": "podman",
            "command": ["podman", "compose"],
            "runtime": "podman",
            "version": "4.9.3",
        }
        with (
            mock.patch.object(self.manager, "detect_engine", return_value=engine),
            mock.patch.object(self.manager, "_execute", return_value={"stdout": "", "stderr": ""}) as run,
            mock.patch.object(self.manager, "_apply_podman_pid_limits", return_value={"analyst": "analyst-id"}),
            mock.patch.object(
                self.manager, "_wait_for_podman_range", side_effect=SidecarError(504, "Range readiness timed out.")
            ),
        ):
            with self.assertRaises(SidecarError) as error:
                self.manager.start("office-network")

        self.assertEqual(error.exception.status, 504)
        self.assertTrue(any(call.args[0][-2:] == ["down", "--remove-orphans"] for call in run.call_args_list))
        self.assertNotIn("office-network", self.manager.active)

    def test_unknown_lab_id_is_rejected(self):
        with self.assertRaises(SidecarError) as error:
            self.manager.start("../host")
        self.assertEqual(error.exception.status, 404)

    def test_no_engine_means_no_execution(self):
        self.manager.detect_engine = lambda: None
        with self.assertRaises(SidecarError) as error:
            self.manager.start("office-network")
        self.assertEqual(error.exception.status, 503)

    def test_tampered_manifest_fails_policy_check(self):
        with tempfile.TemporaryDirectory() as directory:
            root = pathlib.Path(directory)
            manifest = root / "labs/ranges/office-network/compose.yaml"
            manifest.parent.mkdir(parents=True)
            manifest.write_text("services:\n  web:\n    privileged: true\n", encoding="utf-8")
            manager = ComposeRangeManager(root)
            with self.assertRaises(SidecarError) as error:
                manager._manifest("office-network")
            self.assertEqual(error.exception.status, 503)

    def test_manifest_with_host_mount_is_rejected(self):
        with tempfile.TemporaryDirectory() as directory:
            root = pathlib.Path(directory)
            manifest = root / "labs/ranges/blue-team-incident/compose.yaml"
            manifest.parent.mkdir(parents=True)
            valid = (ROOT / "labs/ranges/blue-team-incident/compose.yaml").read_text(encoding="utf-8")
            manifest.write_text(valid.replace("networks:\n  training:", "volumes:\n  host-data:\nnetworks:\n  training:"), encoding="utf-8")
            manager = ComposeRangeManager(root)
            with self.assertRaises(SidecarError) as error:
                manager._manifest("blue-team-incident")
            self.assertEqual(error.exception.status, 503)


if __name__ == "__main__":
    unittest.main()
