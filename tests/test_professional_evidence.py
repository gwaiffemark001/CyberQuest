from __future__ import annotations
import json, struct, subprocess, sys, tempfile, unittest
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
   row=next(x for x in result["sources"] if x["source_ip"]=="198.51.100.35")
   self.assertEqual(row["ssh_failures"],4); self.assertEqual(row["ssh_successes"],1)
   self.assertEqual(row["max_ssh_failures_in_window"],4); self.assertEqual(row["http_denials"],2)
   self.assertTrue(row["success_after_failure_burst"])
   self.assertEqual(result["data_quality"],{"malformed_auth":0,"malformed_nginx":0,"malformed_jsonl":0})
   self.assertIn("not proof",result["interpretation"])
if __name__=="__main__": unittest.main()
