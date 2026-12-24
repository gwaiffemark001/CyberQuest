# Digital Forensics & Incident Response — Offline Career Pack

> Original offline curriculum. Practice with the supplied synthetic evidence only. Real evidence collection requires lawful authority and the relevant organization's procedures.

## Purpose of the role
DFIR practitioners preserve evidence, reconstruct events and support response decisions. A reliable investigation is reproducible and careful about the boundary between observation and interpretation.

## Complete learning sequence

### 1. Evidence principles
Understand authority, scope, chain of custody, acquisition notes, original preservation, working copies, hashes and secure evidence storage. Record who collected an item, when, where it came from, how it was acquired, how it was stored and who accessed it. Never improvise evidence collection from a device you do not have permission to examine.

### 2. File and system artifacts
Learn filesystems, metadata, timestamps, event logs, shell-history limitations, browser artifacts, process execution artifacts and network traces. Each artifact has different reliability and retention behavior. Absence of an event may mean the event did not occur, was not logged, was rotated away or was not collected.

### 3. Timeline analysis
Preserve original time strings, normalize to a stated time zone, document clock offsets and correlate with stable identifiers. Distinguish event time from collection time and SIEM ingestion time. Avoid merging events based only on a reused username or IP address.

### 4. Acquisition and analysis
Use supplied evidence files first. Learn logical vs physical acquisition, write protection, memory volatility and validated tool workflows. Hashes support integrity checking but do not prove authorship or benignness. Analyze working copies and preserve original evidence.

### 5. Incident response and reporting
Explain scope, evidence sources, timeline, impact, containment decisions, confidence, unanswered questions and recommended follow-up. Ensure another analyst can reproduce the work. Do not overstate conclusions from a single artifact.

## Offline practical assignments
- [ ] Hash the supplied evidence file, create a working copy and verify matching digests.
- [ ] Build a timeline from fictional authentication, DNS and endpoint events.
- [ ] Inspect metadata and explain why two timestamps may differ.
- [ ] Write a case report with chain-of-custody entries and uncertainty statements.
- [ ] Compare an original file with a deliberately altered copy and explain what the hash comparison proves.

## Tools and responsible use
Use the supplied Python scripts and fictional logs first. Optional tools include Autopsy, The Sleuth Kit, Wireshark and GDB for appropriate evidence types. Do not open unknown binaries on your normal host; use a dedicated isolated analysis VM. Keep tool version, command options and acquisition settings in the report.

## Portfolio evidence
Chain-of-custody form; evidence hash manifest; normalized event timeline; acquisition notes; and a DFIR report that cites source files and states limitations.

## Included CyberQuest materials
Practice files are bundled under `labs/python/`. Use `EXPLANATIONS.md`, `sample_auth.log`, `sample_iocs.txt`, `sample_evidence.txt`, and Expert Track modules `defender-incident-timeline`, `dfir-evidence-acquisition` and `expert-reverse-engineering`.

## Study method
Preserve original artifacts. Record every transformation. Explain each inference with its source. Ask what alternative explanation could produce the same observation. A good report makes uncertainty visible rather than hiding it.


## Detailed specialist curriculum

### A. Evidence principles

An investigation begins with authority, scope and preservation. Record the case identifier, source device or file, collector, date/time and timezone, acquisition method, tool/version, source and destination, hashes, storage location, access history and deviations. Never browse or alter an original simply because it is convenient. Work from a verified copy where the procedure allows it.

### B. Hashing and acquisition

A cryptographic digest is computed over exact bytes. Matching SHA-256 values strongly support that two byte streams are identical; they do not prove authorship, authenticity, safety or that the original computer was uncompromised. Understand logical acquisition versus physical imaging, metadata preservation, write blocking, volatile evidence and the limits of a single-file hash.

**Offline task:** use `sample_evidence.txt`. Record its size and source, compute SHA-256, make a working copy, verify the copy, and demonstrate that changing a separate disposable copy changes its digest. Never overwrite the sample.

### C. Build timelines

Normalize timestamps while retaining originals and timezone context. Identify clock drift, delayed log forwarding, daylight-saving changes and event ordering ambiguity. Correlate file, authentication, process and network evidence. Use a timeline table with source, timestamp, timezone, event, interpretation and confidence.

### D. Common artifact families

Study authentication logs, process execution records, service installation, scheduled tasks, browser history/cache concepts, DNS and proxy records, filesystem timestamps, archive metadata and application logs. Each data source has a collection method and blind spots. Do not infer intent from one artifact alone.

### E. Memory and malware triage

Understand what memory can preserve that disk artifacts may not: running processes, connections, loaded modules and volatile configuration. Learn static triage of harmless samples: file type, hashes, strings, imports and metadata. Any dynamic malware work requires a disposable, isolated VM with snapshots and no bridged network. This package does not distribute live malware.

## Practical lab sequence

| Lab | Task | Output |
|---|---|---|
| Integrity | Hash sample evidence and a working copy | Hash manifest |
| Custody | Complete an evidence handling form | Chain-of-custody register |
| Timeline | Correlate the provided synthetic authentication events | Normalized event timeline |
| Artifact comparison | Compare metadata and content of sample files | Artifact notes and hashes |
| Incident reconstruction | Explain the sequence and confidence | Forensic report with limitations |

## Competency rubric

A strong examiner preserves originals, records reproducible steps, identifies timezone and collection limits, separates fact from inference, explains why a hash is useful but insufficient, and makes conclusions proportionate to the evidence. If evidence could have been altered, disclose it rather than hiding the issue.

## Offline references already in the project

Use Python file handling, hashing, log analysis, networking and Expert modules `dfir-evidence-acquisition`, `defender-incident-timeline` and `expert-enterprise-capstone`. Optional tools such as Autopsy, The Sleuth Kit, Volatility and Plaso are not bundled; install from official sources only, record version/licence/hash, and practise first on supplied or purpose-built sample data.


## Professional evidence workflow and portfolio

Follow the IR-2026-014 SOC/DFIR steps in [professional workflows](../labs/professional-workflows/README.md). The analyst workstation includes SHA-256, YARA, TShark, tcpdump, file and Python tools for the supplied harmless evidence. Use the [chain-of-custody template](../labs/professional-workflows/report-templates/chain-of-custody.csv), preserve original files, record tool versions and timezones, and analyse working copies. The included YARA rule only matches a harmless training marker; a match is not proof of malware or execution. Produce an evidence inventory, hash manifest, normalized timeline and incident report with limitations and alternative explanations.
