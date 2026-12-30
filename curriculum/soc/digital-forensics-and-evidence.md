# SOC Analyst: digital forensics, evidence integrity and endpoint investigation

**Execution boundary:** work from disposable CyberQuest lab endpoints and copies of evidence. Do not acquire or analyse personal, customer or third-party data without authority. Preserve original evidence and document every action.

## Learning outcomes

By the end of this module you will be able to:
- explain acquisition, chain of custody, hashing, working copies and event timelines;
- collect native Windows event logs, Linux journal/authentication records and narrowly scoped lab PCAPs;
- preserve powered-off VM disks and create analysis copies;
- use The Sleuth Kit to inspect partitions, metadata and files;
- use Plaso to create parser-based timelines;
- analyse a previously acquired Windows memory image with Volatility 3;
- correlate host, identity, application and network evidence;
- write a defensible report with source references, competing hypotheses and limitations.

## Technical model

Digital forensics is evidence-led analysis of digital artifacts. Acquisition should preserve provenance and integrity. A chain-of-custody record identifies who collected evidence, when, from which system, using what tool/version, where it was stored and who accessed it.

A hash such as SHA-256 helps verify that a file has not changed since the hash was calculated. It does not prove that the source was genuine or that acquisition was complete. Record the system clock, timezone and whether the source was live or powered off.

Live triage and offline disk analysis differ. Live collection may capture volatile state such as processes, connections and logged-on users, but it changes the target. Offline analysis reduces changes to the source but may miss volatile data. Choose the method based on the incident, authority, evidence requirements and business impact.

## Lesson 1 — Acquire evidence and establish chain of custody

### Command walkthrough

On the analyst VM, create the case workspace and record time and host identity:

~~~bash
umask 077
mkdir -p evidence/CQ-DFIR-001/original evidence/CQ-DFIR-001/working evidence/CQ-DFIR-001/notes
date -u --iso-8601=seconds
timedatectl status
hostnamectl
~~~

On the disposable Windows VM, export the Security and System EVTX channels with wevtutil epl. On the disposable Linux VM, export a bounded journal interval with journalctl --utc. Capture only the CyberQuest lab target's traffic with a short tcpdump filter. The full command-by-command procedures and safe transfer steps are in [DFIR_WORKBOOK.md](../../labs/soc/DFIR_WORKBOOK.md).

### Guided practical

Create a chain-of-custody record with evidence ID, source, asset owner/authority, collector, method, start/end time and timezone, tool/version, original path, destination, size/hash and handling history. Hash the acquired and copied evidence separately. Stop if hashes differ.

### Independent task

Acquire one Windows EVTX file and one Linux journal export from the disposable targets. Record the source timestamp, acquisition time, timezone and SHA-256. Explain which files are original exports and which are working copies.

## Lesson 2 — Examine disk evidence and construct timelines

The Sleuth Kit inspects partition tables, filesystem metadata and file content from disk images. Plaso parses supported artifacts into a timeline. Neither tool produces ground truth automatically: validate important entries against their source artifacts and document parser warnings.

### Command walkthrough

~~~bash
mmls evidence/CQ-DFIR-001/working/linux-target.raw
fls -r -o <START_SECTOR> evidence/CQ-DFIR-001/working/linux-target.raw
istat -o <START_SECTOR> evidence/CQ-DFIR-001/working/linux-target.raw <METADATA_ADDRESS>
~~~

Use mmls output to identify the actual partition offset. Do not guess it. Use the full workbook to copy the powered-off VM disk, hash the original/working copies, extract a harmless marker and generate a Plaso timeline.

### Guided practical

Build a UTC timeline from one filesystem artifact, one Windows/Linux event source and one network source. Preserve original timestamps and add normalized UTC values. Explain any clock offset, time-zone conversion or copy operation that may affect interpretation.

## Lesson 3 — Analyse memory and report defensible findings

Volatility 3 analyses a previously acquired memory image; it does not acquire RAM. Acquire memory only from the disposable Windows CyberQuest VM using an approved collector and before shutdown/reversion. Record collection side effects and hash the image.

### Command walkthrough

~~~bash
vol -f evidence/CQ-DFIR-001/working/windows-memory.raw windows.info
vol -f evidence/CQ-DFIR-001/working/windows-memory.raw windows.pslist
vol -f evidence/CQ-DFIR-001/working/windows-memory.raw windows.pstree
vol -f evidence/CQ-DFIR-001/working/windows-memory.raw windows.cmdline
vol -f evidence/CQ-DFIR-001/working/windows-memory.raw windows.netscan
~~~

A process name or single memory artifact is not enough to label a process malicious. Verify path, parent, user, time, command line, software inventory and network context. Plugin output depends on the image format, Windows build, symbol availability and Volatility version.

### Independent task

Write a forensic report with scope, authority, evidence register/hashes, chain of custody, tools/versions, UTC timeline, findings, competing hypotheses, impact, confidence, collection gaps, recommendations and retest.

### Defensive connection

SOC containment can destroy volatile evidence if performed without planning. Analysts should balance urgency with evidence preservation, business continuity and authorised decision-making.

### Evidence and cleanup

Use [the DFIR workbook](../../labs/soc/DFIR_WORKBOOK.md) for the complete practical and [the case-manifest utility](../../labs/soc/forensics/case_manifest.py) to detect evidence changes. Keep original evidence read-only, analyse working copies and retain the chain-of-custody record. Never put real endpoint images, private logs or customer records into the CyberQuest repository.