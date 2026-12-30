"""Tests for engagement scope, host resolution and URL-path enforcement."""
import json
import tempfile
import unittest
from datetime import datetime, timezone
from pathlib import Path

from labs.pentest import engagement_scope as scope_module

NOW = datetime(2026, 12, 30, 12, 0, tzinfo=timezone.utc)


def make_scope(**changes):
    scope = {
        "schema_version": 1,
        "engagement_id": "CQ-LOCAL-2026-001",
        "authorised_by": "CyberQuest lab owner",
        "authorization_reference": "CQ-OWNED-LAB-APPROVAL-001",
        "valid_from_utc": "2026-12-01T00:00:00Z",
        "valid_until_utc": "2027-12-01T00:00:00Z",
        "allowed_networks": ["127.0.0.1/32", "192.168.77.0/24"],
        "excluded_addresses": ["192.168.77.1"],
        "allowed_tcp_ports": [22, 80, 443, 3000, 8080],
        "allowed_udp_ports": [53, 123, 161],
        "limits": {"max_targets": 16, "max_http_requests": 20, "request_delay_ms": 100,
                   "nmap_max_rate": 25, "max_ports_per_scan": 50},
        "web_targets": [{"id": "juice-shop", "base_url": "http://127.0.0.1:3000",
                         "allowed_ips": ["127.0.0.1"], "path_prefixes": ["/", "/api"],
                         "allowed_methods": ["GET", "HEAD", "OPTIONS", "POST", "PUT", "PATCH"],
                         "allow_state_changing": True, "allow_destructive": False}],
    }
    scope.update(changes)
    return scope


class EngagementScopeTests(unittest.TestCase):
    def load(self, value):
        with tempfile.TemporaryDirectory() as temporary:
            path = Path(temporary) / "scope.json"
            path.write_text(json.dumps(value), encoding="utf-8")
            return scope_module.load_scope(path, now=NOW)

    def test_loads_valid_scope_and_authorizes_only_explicit_targets(self):
        scope = self.load(make_scope())
        self.assertEqual(scope_module.authorize_ip(scope, "127.0.0.1"), "127.0.0.1")
        self.assertEqual(scope_module.authorize_ip(scope, "192.168.77.30"), "192.168.77.30")
        for target in ("192.168.77.1", "192.168.78.10", "example.com"):
            with self.subTest(target=target), self.assertRaises(scope_module.ScopeError):
                scope_module.authorize_ip(scope, target)

    def test_rejects_expired_scope_and_invalid_limits(self):
        with self.assertRaises(scope_module.ScopeError):
            self.load({**make_scope(), "valid_until_utc": "2026-12-30T11:00:00Z"})
        limits = make_scope()["limits"]
        limits["max_http_requests"] = True
        with self.assertRaises(scope_module.ScopeError):
            self.load(make_scope(limits=limits))

    def test_rejects_multicast_and_unspecified_even_if_cidr_contains_them(self):
        scope = self.load(make_scope(allowed_networks=["224.0.0.0/4", "0.0.0.0/0"]))
        for target in ("224.0.0.1", "0.0.0.0"):
            with self.subTest(target=target), self.assertRaises(scope_module.ScopeError):
                scope_module.authorize_ip(scope, target)

    def test_path_prefixes_reject_encoded_traversal_and_authority_switching(self):
        target = make_scope()["web_targets"][0]
        self.assertTrue(scope_module.path_is_allowed(target, "/api/products?limit=5"))
        for path in ("/api/%2e%2e/admin", "//other.example/path", "/api\\..\\admin"):
            with self.subTest(path=path):
                self.assertFalse(scope_module.path_is_allowed(target, path))

    def test_dns_resolution_is_pinned_to_allowed_addresses(self):
        scope = self.load(make_scope(web_targets=[{
            "id": "internal-web", "base_url": "http://lab-web.cq-lab.test:8080",
            "allowed_ips": ["192.168.77.20"], "path_prefixes": ["/"],
            "allowed_methods": ["GET"],
        }]))
        original = scope_module.socket.getaddrinfo
        scope_module.socket.getaddrinfo = lambda *args, **kwargs: [
            (2, 1, 6, "", ("192.168.77.20", 8080)),
        ]
        try:
            result = scope_module.resolve_web_target(scope, scope_module.find_web_target(scope, "internal-web"))
        finally:
            scope_module.socket.getaddrinfo = original
        self.assertEqual(result, ("http", "lab-web.cq-lab.test", 8080, ["192.168.77.20"]))

    def test_dns_rebinding_outside_pin_is_refused(self):
        scope = self.load(make_scope(web_targets=[{
            "id": "internal-web", "base_url": "http://lab-web.cq-lab.test:8080",
            "allowed_ips": ["192.168.77.20"], "path_prefixes": ["/"], "allowed_methods": ["GET"],
        }]))
        original = scope_module.socket.getaddrinfo
        scope_module.socket.getaddrinfo = lambda *args, **kwargs: [
            (2, 1, 6, "", ("192.168.77.20", 8080)),
            (2, 1, 6, "", ("203.0.113.10", 8080)),
        ]
        try:
            with self.assertRaises(scope_module.ScopeError):
                scope_module.resolve_web_target(scope, scope_module.find_web_target(scope, "internal-web"))
        finally:
            scope_module.socket.getaddrinfo = original

    def test_rejects_destructive_permission_without_state_changing_permission(self):
        target = {"id": "web", "base_url": "http://127.0.0.1:3000", "allowed_ips": ["127.0.0.1"],
                  "path_prefixes": ["/"], "allowed_methods": ["GET", "DELETE"],
                  "allow_state_changing": False, "allow_destructive": True}
        with self.assertRaises(scope_module.ScopeError):
            self.load(make_scope(web_targets=[target]))

    def test_rejects_unsafe_encoded_path_prefixes(self):
        for prefix in ("/api/%2e%2e/admin", "/api\\private", "/api?mode=all", "//outside"):
            target = {"id": "web", "base_url": "http://127.0.0.1:3000", "allowed_ips": ["127.0.0.1"],
                      "path_prefixes": [prefix], "allowed_methods": ["GET"]}
            with self.subTest(prefix=prefix), self.assertRaises(scope_module.ScopeError):
                self.load(make_scope(web_targets=[target]))


if __name__ == "__main__":
    unittest.main()
