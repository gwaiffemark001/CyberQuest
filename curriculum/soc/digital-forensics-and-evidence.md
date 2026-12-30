# SOC Analyst: digital forensics, evidence integrity and endpoint investigation

**Execution boundary:** work from a disposable lab endpoint and copies of evidence. Do not acquire or analyse personal/customer files without authority. Preserve original evidence and document every action.

## Learning outcomes

Explain acquisition, chain of custody, hashing, working copies, event timelines and artifact limitations. Use basic forensic tooling to inspect a lab disk/image/log and build a defensible account of what happened.

## Technical model

Digital forensics is evidence-led analysis of digital artifacts. Acquisition should preserve provenance and integrity. A chain-of-custody record states who collected the evidence, when, from which system, using what tool/version, what changes were made, where it was stored and who accessed it.

A hash such as SHA-256 helps verify that a file has not changed since the hash was calculated. It does not prove that the source was genuine or that acquisition was complete. Record system time, timezone, clock drift and whether the source was live or powered off.

Live triage and offline disk analysis are different. Live collection may capture volatile state (processes, network connections, logged-on users) but can change the target. Offline analysis reduces changes to the source but may miss volatile data. Choose the method based on the incident, legal requirements and business impact.

## Lesson 1 — Acquisition and evidence integrity

### Command walkthrough — analyst workstation

~~~bash
mkdir -p evidence/case-001/original evidence/case-001/working
sha256sum evidence-source/auth.log
cp --preserve=all evidence-source/auth.log evidence/case-001/original/
sha256sum evidence/case-001/original/auth.log
stat evidence/case-001/original/auth.log
~~~

- mkdir -p creates the evidence directory hierarchy.
- sha256sum calculates a digest.
- cp --preserve=all copies the file while preserving available metadata.
- stat displays size, timestamps, owner and permissions.

Compare the source and copied-file digests. If they differ, stop analysis and investigate the copy method. For an actual forensic image, use a validated acquisition tool and follow the lab's imaging procedure rather than copying a mounted live disk.

### Guided practical

Create a chain-of-custody CSV with evidence ID, source host, collector, acquisition method, time/timezone, hash, storage location and access history. Use only a lab log or PCAP.

## Lesson 2 — Timeline and artifact analysis

Use file metadata, operating-system event logs, authentication logs, browser records and network evidence to build an event timeline. Distinguish created/modified/accessed times and account for filesystem timestamp semantics, timezone conversion, copying and clock drift.

### Command walkthrough — read a prepared lab log

~~~bash
file evidence/case-001/original/auth.log
head -n 20 evidence/case-001/original/auth.log
grep -n -Ei 'accepted|failed|sudo' evidence/case-001/original/auth.log
sha256sum evidence/case-001/original/auth.log
~~~

The file and records must come from the lab dataset. If the file is JSON/EVTX/PCAP, use a format-aware parser rather than relying on grep alone.

### Guided practical

Construct a UTC timeline from Linux auth events and a Zeek connection log. Record original timestamps and converted values. Identify any missing interval or source.

## Lesson 3 — Disk, memory and endpoint triage limitations

Autopsy/The Sleuth Kit can inspect disk images and filesystem metadata. Volatility 3 can examine memory images when the correct symbols/OS profile support is available. EVTX parsers extract Windows event records. Each tool has format, version and artifact limitations; validate tool compatibility and preserve the source image.

### Independent task

Write an analysis plan for a disposable Linux VM that shows suspicious login and service changes. Include which data should be collected live, which should be imaged offline, how to hash it and which artifacts could be absent.

### Defensive connection

SOC containment can destroy volatile evidence if performed without thought. Analysts should balance urgency with evidence preservation and communicate why an action is necessary.

### Evidence and cleanup

Keep original evidence read-only, perform analysis on a verified working copy and store the hashes and chain-of-custody record. Do not put private evidence images in the CyberQuest repository.
