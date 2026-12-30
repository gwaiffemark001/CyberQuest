# SOC Analyst: digital forensics, evidence integrity and endpoint investigation

**Execution boundary:** work from disposable CyberQuest lab endpoints and copies of evidence. Do not acquire or analyse personal, customer or third-party data without authority. Preserve original evidence and document every action.

## Short forms you may see in this module

You do not need to know these before you begin. Use this table when a short form appears in the instructions. The [CyberQuest beginner dictionary](../../docs/BEGINNER_GLOSSARY.md) explains more terms.

| Short form | Full name and simple meaning |
|---|---|
| **DFIR** | **Digital Forensics and Incident Response** — Preserving and examining digital evidence while managing a security incident. |
| **EVTX** | **Windows Event Log file format** — The format Windows uses for saved event logs. |
| **SHA-256** | **Secure Hash Algorithm 256-bit** — A hash function that produces a 256-bit result to help check whether data has changed. |
| **SOC** | **Security Operations Center** — The team that monitors activity and investigates security alerts. |
| **UTC** | **Coordinated Universal Time** — A common time reference used to compare events across locations. |
| **VM** | **Virtual Machine** — A computer created in software that runs inside another computer. |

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

### Beginner checkpoint — make the case workspace and preserve source records

**Where:** analyst Kali VM, normal user. The commands in this first step create only private folders and record the analyst computer's time and identity. `umask 077` makes new files private by default; `mkdir -p` creates the original, working and notes folders; `date -u` records UTC time; `timedatectl` shows timezone/clock status; `hostnamectl` identifies the analyst computer.

The full export procedure is in the linked DFIR workbook. On the Windows guest, use `wevtutil epl` to export Security/System EVTX copies; on the Linux guest, use the bounded `journalctl --utc --since ... --until ...` interval; capture only the named lab target/interface for a short window with `timeout ... tcpdump`. A successful export should create a non-empty file. `sha256sum` should print a 64-character hexadecimal digest followed by the path. Hash both source and transferred copies; if they differ, stop and investigate before analysis. Do not clear the original log or analyse the only evidence copy.

### Start the case and protect the original evidence

Digital forensics means examining digital information to understand what happened on a computer. Evidence may include files, disk images, memory captures and logs. The first rule is to preserve the original and work from a separate copy.

On the analyst computer, create a private case folder:

~~~bash
umask 077
mkdir -p evidence/CQ-DFIR-001/original evidence/CQ-DFIR-001/working evidence/CQ-DFIR-001/notes
date -u --iso-8601=seconds
timedatectl status
hostnamectl
~~~

- umask 077 makes new files private by default.
- mkdir -p creates the three case folders and missing parent directories.
- date records the time in UTC.
- timedatectl records the timezone and clock state.
- hostnamectl identifies the analyst computer.

The original folder is for untouched evidence. The working folder is for copies used in analysis. The notes folder stores where the evidence came from, who collected it and what was done.

When you copy a supplied practice file into the case, record its original location, size, owner, acquisition time and SHA-256 hash. A hash is a digital fingerprint calculated from the file bytes. Matching hashes later help show that the file did not change. They do not prove who created the evidence or whether it was collected correctly.

Never run an unknown program from an evidence folder. Treat disk and memory images as data, not as files to open by double-clicking.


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

### Beginner checkpoint — inspect a disk copy, not the original VM disk

**Where:** Kali host/hypervisor, with the VM shut down before copying. First use `virsh list --all`, `domstate` and `domblklist` to identify the actual VM state and disk path. Continue only when `domstate` says `shut off`. The disk path must come from `domblklist`; do not type an example path if yours differs.

`qemu-img info` should report the disk format (normally qcow2), virtual size and backing information. Hash the source and copy; they should match byte-for-byte. Converting qcow2 to raw creates a derived image, so its hash is not expected to match the qcow2 hash. The Sleuth Kit `mmls` output lists partition start sectors. Use the actual sector in `fls -o`; use the metadata address printed by `fls` with `istat` and `icat`. Never guess offsets or write recovered files into the original evidence directory. Plaso parsing can emit warnings; preserve them and validate important timeline entries against source artifacts.

### Understand the disk image commands before using them

A disk image is a file that represents the contents of a storage device. The Sleuth Kit is a collection of forensic tools for inspecting disk images without changing the original.

The commands in this lesson use placeholders for values that must be taken from the previous command's output. Do not type the angle-bracket placeholder text literally.

- **mmls image.raw** lists the partitions and their start sectors. A sector is a small numbered unit of storage. Find the partition that contains the filesystem you need.
- **fls -r -o START_SECTOR image.raw** lists files in the selected filesystem. -r means recurse through folders; -o sets the partition's starting sector offset.
- **istat -o START_SECTOR image.raw METADATA_ADDRESS** displays metadata about one selected file record. The metadata address comes from the fls result.

The expected output is a table of partitions, file paths or file metadata. The exact sector numbers and metadata addresses depend on the supplied image. If mmls shows no partition table, check that the correct image file was supplied. Do not guess the start sector.

Save your analysis notes and extracted records under the working folder. Never write recovered files into the original evidence folder. If you need to extract a file for a later practical, use a separate output directory and record the command that created it.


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

### Beginner checkpoint — treat memory output as partial evidence

**Where:** Kali analyst VM, using a previously acquired working copy of the Windows memory image. Volatility 3 analyses memory; it does not acquire RAM. `vol -f` selects the image file. `windows.info` identifies supported Windows/kernel details; `windows.pslist` lists process records; `windows.pstree` arranges parent/child processes; `windows.cmdline` retrieves command-line artefacts where present; `windows.netscan` looks for network structures.

The output depends on the Windows build, image format and available symbols. A missing process or connection is not proof it never existed. A process name alone is not a malware verdict. Correlate path, parent, account, command line, time, signature/hash, PCAP and Windows/Linux event records. Record the original hash, Volatility version, plugin name, output and limitation. Your final report must separate observed artefacts from interpretation and hypotheses.

### Read memory information and build a cautious timeline

A memory image is a saved copy of a computer's RAM at a particular time. It may contain information about running programs, command lines, network connections and other activity. The Volatility 3 tool examines a memory image using plugins.

The lesson's commands all use **vol -f** to identify the input memory image. The path should point to the working copy, not the original evidence file.

- **windows.info** shows information about the Windows memory image and helps identify its operating-system version.
- **windows.pslist** lists processes found in memory.
- **windows.pstree** arranges processes by parent/child relationship.
- **windows.cmdline** shows command-line details recovered for processes.
- **windows.netscan** looks for network connection structures in memory.

A process appearing in memory does not automatically mean it was malicious. Compare the process name, parent, account, start time, command line and network details. A missing result can reflect memory-image limitations or plugin support, not proof that the activity did not occur.

Your finding should distinguish confirmed artefacts from interpretation. Record the image hash, Volatility version, plugin name, relevant output and limitations. Do not invent missing command lines or treat an incomplete memory structure as conclusive evidence.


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