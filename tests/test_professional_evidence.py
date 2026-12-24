from __future__ import annotations
import json, os, shutil, struct, subprocess, sys, tempfile, unittest
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
EVIDENCE=ROOT/"labs/professional-evidence/IR-2026-014"
CORRELATOR=ROOT/"labs/professional-scripts/correlate-incident.py"
class ProfessionalEvidenceTests(unittest.TestCase):
 def test_case_files_exist(self):
  for rel in ["logs/auth.log","logs/nginx_access.log","logs/application.jsonl","logs/dns_queries.log","host/asset_inventory.csv","network/IR-2026-014.pcap"]:
   self.assertTrue((EVIDENCE/rel).is_file(),rel)
  self.assertIn("documentation",(EVIDENCE/"README.md").read_text().lower())
 def test_pcap_is_ethernet_nine_frames(self):
  data=(EVIDENCE/"network/IR-2026-014.pcap").read_bytes()
  self.assertEqual(data[:4],bytes.fromhex("d4c3b2a1"))
  _,major,minor,_,_,snaplen,network=struct.unpack("<IHHIIII",data[:24])
  self.assertEqual((major,minor,network),(2,4,1))
  offset=24; frames=0
  while offset<len(data):
   self.assertGreaterEqual(len(data)-offset,16)
   _,_,included,original=struct.unpack("<IIII",data[offset:offset+16])
   self.assertLessEqual(included,snaplen); self.assertEqual(included,original)
   offset+=16+included; self.assertLessEqual(offset,len(data)); frames+=1
  self.assertEqual(frames,9)
 def test_correlation_finds_failure_burst_then_success(self):
  with tempfile.TemporaryDirectory() as temp:
   subprocess.run([sys.executable,str(CORRELATOR),"--evidence",str(EVIDENCE),"--output-dir",temp],check=True,capture_output=True,text=True)
   result=json.loads((Path(temp)/"correlation.json").read_text())
   row=next(x for x in result["source_summary"] if x["source_ip"]=="198.51.100.35")
   self.assertEqual(row["ssh_failures"],4); self.assertEqual(row["ssh_successes"],1)
   self.assertEqual(row["max_ssh_failures_in_window"],4); self.assertEqual(row["http_denials"],2)
   self.assertTrue(row["success_after_three_or_more_failures"])
   self.assertEqual(result["data_quality"],{"malformed_auth":0,"malformed_nginx":0,"malformed_jsonl":0,"malformed_dns":0})
   self.assertIn("not proof",result["interpretation"])


 @unittest.skipUnless(shutil.which("yara"), "YARA is not installed on this host")
 def test_yara_training_rule_matches_harmless_sample(self):
  rule = EVIDENCE / "rules/training-marker.yar"
  sample = EVIDENCE / "host/training-artifact.txt"
  result = subprocess.run(["yara", str(rule), str(sample)], check=True, capture_output=True, text=True)
  self.assertIn("CyberQuest_Synthetic_Training_Marker", result.stdout)

 def test_hash_manifest_must_be_outside_evidence(self):
  script = ROOT / "labs" / "professional-scripts" / "hash-evidence.sh"
  with tempfile.TemporaryDirectory() as temp:
   copied = Path(temp) / "evidence-copy"
   shutil.copytree(EVIDENCE,copied)
   inside = copied / "new" / "nested" / "SHA256SUMS"
   result = subprocess.run(["bash",str(script),"create",str(copied),str(inside)],capture_output=True,text=True)
   self.assertEqual(result.returncode,64)
   self.assertIn("outside the evidence source directory",result.stderr)
   self.assertFalse(inside.parent.exists())
 def test_nginx_script_default_output_directory_is_expanded(self):
  script = ROOT / "labs" / "professional-scripts" / "nginx-access-summary.sh"
  with tempfile.TemporaryDirectory() as temp:
   env = {**os.environ, "TMPDIR": temp}
   subprocess.run(
    ["bash", str(script), str(EVIDENCE / "logs/nginx_access.log")],
    check=True, capture_output=True, text=True, env=env, cwd=temp
   )
   report = Path(temp) / "reports" / "IR-2026-014" / "nginx-summary.txt"
   self.assertTrue(report.is_file())
   self.assertIn("2\t401", report.read_text(encoding="utf-8"))

 def test_real_bash_awk_and_hash_workflows(self):
  scripts = ROOT / "labs" / "professional-scripts"
  with tempfile.TemporaryDirectory() as temp:
   output = Path(temp)
   ssh = subprocess.run(["bash",str(scripts/"ssh-auth-summary.sh"),str(EVIDENCE/"logs/auth.log"),str(output/"ssh")],check=True,capture_output=True,text=True)
   normalized = (output/"ssh"/"ssh-auth-normalized.tsv").read_text(encoding="utf-8")
   self.assertEqual(normalized.count("\tFAIL\n"),4)
   self.assertIn("198.51.100.35",ssh.stdout)
   web = subprocess.run(["bash",str(scripts/"nginx-access-summary.sh"),str(EVIDENCE/"logs/nginx_access.log"),str(output/"web")],check=True,capture_output=True,text=True)
   self.assertIn("2\t401",web.stdout)
   manifest = output/"SHA256SUMS"
   subprocess.run(["bash",str(scripts/"hash-evidence.sh"),"create",str(EVIDENCE),str(manifest)],check=True,capture_output=True,text=True)
   self.assertTrue(manifest.is_file())
   verified = subprocess.run(["bash",str(scripts/"hash-evidence.sh"),"verify",str(EVIDENCE),str(manifest)],check=True,capture_output=True,text=True)
   self.assertIn("OK",verified.stdout)
   nmap_script = (scripts/"nmap-office-inventory.sh").read_text(encoding="utf-8")
   self.assertIn("for target in web records",nmap_script)
   self.assertIn("-sT",nmap_script)
   self.assertNotIn("read -r target",nmap_script)
if __name__=="__main__": unittest.main()
