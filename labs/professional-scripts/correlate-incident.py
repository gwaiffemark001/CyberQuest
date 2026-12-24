#!/usr/bin/env python3
"""Correlate synthetic OpenSSH, Nginx and JSONL telemetry; report leads, not attribution."""
from __future__ import annotations
import argparse, ipaddress, json, re
from collections import defaultdict
from datetime import datetime, timedelta, timezone
from pathlib import Path
FAILED = re.compile(r"Failed password for (?:invalid user )?(\S+) from (\S+)")
ACCEPTED = re.compile(r"Accepted (?:password|publickey) for (\S+) from (\S+)")
NGINX = re.compile(r'^(?P<ip>\S+) \S+ \S+ \[(?P<time>[^\]]+)\] "(?P<method>\S+) (?P<path>\S+) HTTP/[^"]+" (?P<status>\d{3})')
def parse_auth(path: Path, year: int):
    events=[]; malformed=0
    for line_no,line in enumerate(path.read_text(encoding="utf-8").splitlines(),1):
        match=FAILED.search(line) or ACCEPTED.search(line)
        if not match: continue
        try:
            timestamp=datetime.strptime(f"{year} {line[:15]}","%Y %b %d %H:%M:%S").replace(tzinfo=timezone.utc)
            account=match.group(1); source=str(ipaddress.ip_address(match.group(2)))
            kind="ssh_failure" if FAILED.search(line) else "ssh_success"
        except (ValueError,OverflowError): malformed+=1; continue
        events.append({"timestamp":timestamp,"source_ip":source,"username":account,"event_type":kind,"evidence":f"logs/auth.log:{line_no}"})
    return events,malformed
def parse_nginx(path: Path):
    events=[]; malformed=0
    for line_no,line in enumerate(path.read_text(encoding="utf-8").splitlines(),1):
        match=NGINX.match(line)
        if not match: malformed+=1; continue
        try:
            source=str(ipaddress.ip_address(match.group("ip")))
            timestamp=datetime.strptime(match.group("time"),"%d/%b/%Y:%H:%M:%S %z").astimezone(timezone.utc)
            status=int(match.group("status"))
        except (ValueError,OverflowError): malformed+=1; continue
        events.append({"timestamp":timestamp,"source_ip":source,"username":"unknown","event_type":"http_denial" if status in (401,403) else "http_request","path":match.group("path"),"status":status,"evidence":f"logs/nginx_access.log:{line_no}"})
    return events,malformed
def parse_jsonl(path: Path):
    events=[]; malformed=0
    for line_no,line in enumerate(path.read_text(encoding="utf-8").splitlines(),1):
        try:
            item=json.loads(line)
            timestamp=datetime.fromisoformat(item["timestamp"].replace("Z","+00:00")).astimezone(timezone.utc)
            source=str(ipaddress.ip_address(item["source_ip"]))
            events.append({"timestamp":timestamp,"source_ip":source,"username":str(item.get("username","unknown")),"event_type":"application_event","action":str(item.get("event","unknown")),"result":str(item.get("result","unspecified")),"evidence":f"logs/application.jsonl:{line_no}"})
        except (json.JSONDecodeError,KeyError,TypeError,ValueError): malformed+=1
    return events,malformed
def summarize(events,minutes):
    window=timedelta(minutes=minutes); grouped=defaultdict(list)
    for event in events: grouped[event["source_ip"]].append(event)
    rows=[]
    for source,items in sorted(grouped.items()):
        items.sort(key=lambda e:e["timestamp"])
        failures=[e for e in items if e["event_type"]=="ssh_failure"]
        successes=[e for e in items if e["event_type"]=="ssh_success"]
        left=0; best=0; best_end=None
        for right,event in enumerate(failures):
            while left<=right and event["timestamp"]-failures[left]["timestamp"]>window: left+=1
            count=right-left+1
            if count>best: best=count; best_end=event["timestamp"]
        after=bool(best_end and best>=3 and any(best_end<=e["timestamp"]<=best_end+window for e in successes))
        rows.append({"source_ip":source,"ssh_failures":len(failures),"ssh_successes":len(successes),"max_ssh_failures_in_window":best,"http_denials":sum(e["event_type"]=="http_denial" for e in items),"application_events":sum(e["event_type"]=="application_event" for e in items),"success_after_failure_burst":after,"accounts_seen":sorted({e["username"] for e in items if e["username"]!="unknown"}),"evidence_refs":[e["evidence"] for e in items]})
    return rows
def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--evidence",type=Path,required=True,help="Explicit path to the IR-2026-014 evidence directory; the Bash PTY and analyst container use different paths.")
    parser.add_argument("--year",type=int,default=2026,help="Year for syslog timestamps; case metadata defines UTC.")
    parser.add_argument("--window-minutes",type=int,default=10)
    parser.add_argument("--output-dir",type=Path,default=Path("/tmp/reports/IR-2026-014"))
    args=parser.parse_args()
    if not 1<=args.window_minutes<=1440: parser.error("--window-minutes must be between 1 and 1440")
    auth,bad_auth=parse_auth(args.evidence/"logs/auth.log",args.year)
    web,bad_web=parse_nginx(args.evidence/"logs/nginx_access.log")
    app,bad_app=parse_jsonl(args.evidence/"logs/application.jsonl")
    events=sorted(auth+web+app,key=lambda e:e["timestamp"])
    rows=summarize(events,args.window_minutes)
    result={"case_id":"IR-2026-014","event_count":len(events),"sources":rows,"data_quality":{"malformed_auth":bad_auth,"malformed_nginx":bad_web,"malformed_jsonl":bad_app},"interpretation":"A correlation is an investigation lead, not proof of compromise or attribution. Validate key ownership, approvals, endpoint evidence, source ownership and collection completeness.","timeline":[{**e,"timestamp":e["timestamp"].isoformat().replace("+00:00","Z")} for e in events]}
    args.output_dir.mkdir(parents=True,exist_ok=True)
    (args.output_dir/"correlation.json").write_text(json.dumps(result,indent=2)+"\n",encoding="utf-8")
    lines=["# IR-2026-014 correlation report","",f"Parsed events: {len(events)}","","| Source | SSH failures | SSH successes | Max failures/window | HTTP denials | App events | Success after burst |","|---|---:|---:|---:|---:|---:|---|"]
    for row in rows: lines.append(f"| {row['source_ip']} | {row['ssh_failures']} | {row['ssh_successes']} | {row['max_ssh_failures_in_window']} | {row['http_denials']} | {row['application_events']} | {'review' if row['success_after_failure_burst'] else 'no'} |")
    lines.extend(["","## Data quality","",json.dumps(result["data_quality"],sort_keys=True),"","## Interpretation","",result["interpretation"],""])
    (args.output_dir/"correlation-summary.md").write_text("\n".join(lines),encoding="utf-8")
    for row in rows: print(f"{row['source_ip']}: failures={row['ssh_failures']} successes={row['ssh_successes']} burst={row['max_ssh_failures_in_window']} denials={row['http_denials']} success_after_burst={row['success_after_failure_burst']}")
    print("A correlation is an investigation lead, not proof of compromise or attribution.")
    print(f"Reports: {args.output_dir}")
if __name__=="__main__": main()
