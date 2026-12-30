# Digital forensics workbook — evidence acquisition, integrity, timelines, disk and memory analysis

**Scope:** use only the disposable CyberQuest Linux/Windows VMs, local Juice Shop events and PCAPs created on the isolated CyberQuest lab network. Never acquire a personal, employer, school or third-party device without explicit authority. Do not clear logs, delete source files or run repair tools against original evidence.

## Learning outcomes

By completing the practicals you will:
- distinguish preservation, acquisition, examination, analysis and reporting;
- record authority, source identity, collection time, timezone, tool version and chain of custody;
- export native Windows EVTX channels without clearing them;
- preserve Linux journal/authentication logs and a scoped lab PCAP;
- preserve a powered-off libvirt VM disk and create a separate working image;
- calculate and verify SHA-256 hashes using the CyberQuest case-manifest utility;
- inspect disk partition and filesystem metadata using The Sleuth Kit;
- create a filesystem/event timeline using Plaso;
- understand what Volatility 3 can and cannot infer from a memory image;
- correlate endpoint, identity, application and network events;
- write a defensible report with source references, competing hypotheses and limitations.

## Technical model — evidence, provenance and integrity

Evidence is not the same as an alert. An alert is an analytic output; a raw log, EVTX file, packet capture, disk image or memory image is a different source with its own acquisition time, collection method, parser and limitations.

Use this sequence:

1. **Preservation:** prevent avoidable changes, establish authority and record the initial system state.
2. **Acquisition:** collect the relevant logs, files, disk, memory or packet data.
3. **Integrity:** hash original and copied files; record the tool/version and every transfer.
4. **Examination:** parse records, inspect filesystem objects, processes or network conversations.
5. **Analysis:** correlate time and identity, test alternative explanations and reconstruct only what the evidence supports.
6. **Reporting:** document findings, method, limitations, confidence, impact and reproducible source references.

A SHA-256 match shows that the bytes hashed at verification match the bytes hashed when the manifest was created. It does not prove that the source was authentic, that the acquisition was complete, that the clock was correct or that the evidence owner had authority.

### Volatile and non-volatile data

Volatile information may disappear when a system shuts down: process memory, active network connections, logged-on sessions and transient runtime state. Volatility 3 analyses a previously acquired memory image; it does not acquire RAM.

Non-volatile information includes disk content, event logs, persistent configuration, application data and saved packet captures. A powered-off virtual disk is usually easier to preserve consistently than a mounted, changing disk. Live triage can capture useful current state, but it changes the system; record the side effects.

### Time and timestamp semantics

Record:
- source timestamp exactly as stored;
- source timezone and daylight-saving context;
- analyst acquisition time in UTC;
- host clock synchronisation state and any known drift;
- the timestamp field being examined (created, modified, accessed, event-recorded or indexed).

Do not merge events into a single timeline until the time zones and clock offsets are understood. Filesystem timestamps have filesystem-specific semantics and may be changed by copying, extraction or conversion.

## Lesson 1 — Create a case and preserve host/network evidence

### 1.1 Create a case workspace

On the analyst Kali VM:

~~~bash
umask 077
mkdir -p evidence/CQ-DFIR-001/original/windows
mkdir -p evidence/CQ-DFIR-001/original/linux
mkdir -p evidence/CQ-DFIR-001/original/network
mkdir -p evidence/CQ-DFIR-001/working
mkdir -p evidence/CQ-DFIR-001/notes
date -u --iso-8601=seconds
timedatectl status
hostnamectl
~~~

- umask 077 creates new files/directories with private default permissions.
- mkdir -p creates the case folder hierarchy.
- date -u records the analyst workstation's UTC time.
- timedatectl records timezone and synchronisation state.
- hostnamectl records the analyst host identity.

Create a case note containing case ID, authorisation, incident question, source VM names, snapshot IDs, source addresses, collector, start/end times, tool versions, output paths and known limitations. Never put passwords, session cookies, private keys or unrelated personal data in the notes.

### 1.2 Record the chain of custody

Use a CSV or case-management record with these columns:

| Field | What to record |
|---|---|
| Evidence ID | Unique label such as CQ-DFIR-001-E01 |
| Source | Hostname, VM, interface, channel or file |
| Owner/authority | Person authorising collection and scope |
| Collector | Analyst and workstation |
| Method | Export, copy, image, memory acquisition or PCAP |
| Start/end | UTC time and source timezone |
| Tool | Name, version and relevant command/options |
| Original path | Source location |
| Destination | Evidence storage path |
| Size/hash | Byte count and SHA-256 |
| Handling | Transfer, access, verification, storage changes |
| Limitations | Missing logs, live-source changes, parser errors |

Every transfer or access should be attributable to an operator and time. Keep the chain-of-custody record separate from the source evidence.

### 1.3 Generate a harmless Windows event

On the disposable CQ-WIN01 VM, verify the hostname and user:

~~~powershell
hostname
whoami
Get-Date -Format o
tzutil /g
~~~

Stop if this is not the intended CyberQuest Windows guest. Create a harmless marker file and launch a benign child process:

~~~powershell
New-Item -ItemType Directory -Path C:\CQ-DFIR-CASE-001 -Force
Set-Content -Path C:\CQ-DFIR-CASE-001\marker.txt -Value "CQ-DFIR-CASE-001 synthetic evidence marker"
Get-FileHash C:\CQ-DFIR-CASE-001\marker.txt -Algorithm SHA256
Start-Process -FilePath "$env:WINDIR\System32\cmd.exe" -ArgumentList "/c","hostname" -Wait -NoNewWindow
~~~

The marker is plain text, not an executable. Get-FileHash records the file digest. Start-Process creates a benign process event. If process-creation auditing (Security event 4688) or Sysmon event 1 is enabled, the action may appear in that telemetry. Absence of an event means you must check audit/collection coverage; it does not prove the process never ran.

### 1.4 Export Windows event channels without clearing them

Open elevated PowerShell on CQ-WIN01. First list channels that exist:

~~~powershell
wevtutil el | Select-String "Security|System|PowerShell/Operational|TaskScheduler/Operational|Sysmon/Operational"
~~~

Create a separate export folder:

~~~powershell
$case = "C:\CQ-DFIR-CASE-001\exports"
New-Item -ItemType Directory -Path $case -Force
~~~

Export the core Security and System channels:

~~~powershell
wevtutil epl Security "$case\Security.evtx" /ow:true
wevtutil epl System "$case\System.evtx" /ow:true
~~~

If present and relevant, export PowerShell, Task Scheduler and Sysmon channels:

~~~powershell
wevtutil epl Microsoft-Windows-PowerShell/Operational "$case\PowerShell-Operational.evtx" /ow:true
wevtutil epl Microsoft-Windows-TaskScheduler/Operational "$case\TaskScheduler-Operational.evtx" /ow:true
wevtutil epl Microsoft-Windows-Sysmon/Operational "$case\Sysmon-Operational.evtx" /ow:true
~~~

wevtutil epl exports a channel to an EVTX file. /ow:true allows the destination export file to be overwritten when intentionally repeating the export. It does not clear the source channel. Do not run wevtutil cl during this practical.

Hash the exports:

~~~powershell
Get-ChildItem $case -Filter *.evtx | Get-FileHash -Algorithm SHA256 |
  Format-Table Path,Hash -AutoSize
~~~

Record which channels were unavailable or disabled. Transfer the EVTX files to the analyst evidence store using a controlled lab method. Hash the copied files again; the values should match the source export hashes.

### 1.5 Acquire Linux journal and authentication evidence

On the disposable Linux target, verify identity, time and address:

~~~bash
hostnamectl
date -u --iso-8601=seconds
timedatectl status
ip -br addr
ip route
~~~

Choose a bounded collection period. The following uses an example time range; adjust it to the exercise window:

~~~bash
sudo journalctl --utc --since "2026-12-30 00:00:00" --until "2026-12-30 01:00:00" --output=short-iso-precise > /tmp/CQ-DFIR-CASE-001-journal.log
sudo journalctl --list-boots
sudo last -F
sudo ss -tupna
~~~

- --utc prints journal times in UTC.
- --since and --until bound collection.
- --output=short-iso-precise retains a precise ISO-like timestamp.
- journalctl --list-boots shows available boot IDs and times.
- last -F reads login history.
- ss -tupna records current sockets and process details where permitted. It is a live snapshot, not a historical log.

If /var/log/auth.log exists, collect it separately:

~~~bash
if sudo test -f /var/log/auth.log; then
  sudo cp --preserve=timestamps /var/log/auth.log /tmp/CQ-DFIR-CASE-001-auth.log
fi
sha256sum /tmp/CQ-DFIR-CASE-001-journal.log
~~~

Not every distribution uses /var/log/auth.log. Some systems rely primarily on journald. Record the sources actually available, not the sources you expected to exist.

### 1.6 Capture only the owned lab target's network traffic

On the sensor/analyst VM, identify the lab interface and route:

~~~bash
ip -br addr
ip route
tcpdump --version
~~~

Use the interface and target address confirmed by the lab inventory. For a short, bounded capture:

~~~bash
sudo timeout 120 tcpdump -i <LAB_INTERFACE> -nn -s 0 -w /tmp/CQ-DFIR-CASE-001.pcap 'host <LAB_TARGET_IP>'
~~~

Replace placeholders with the dedicated CyberQuest lab interface and the exact target IP. timeout 120 stops the capture after two minutes. -i selects the interface; -nn disables name/port resolution; -s 0 captures full packets; -w writes a PCAP; the filter limits collection to traffic involving the target. Do not capture a general household, school or employer interface.

Inspect and hash the capture:

~~~bash
capinfos /tmp/CQ-DFIR-CASE-001.pcap
sha256sum /tmp/CQ-DFIR-CASE-001.pcap
~~~

The packet count and capture time depend on the actual lab run. A capture with no packets may indicate the wrong interface, filter or time window. Do not report it as proof that no network activity occurred.

### 1.7 Transfer and inventory evidence

Copy the approved exports into the case's original directory using a controlled transfer. Do not analyse the only source copy. On the analyst VM:

~~~bash
sha256sum evidence/CQ-DFIR-001/original/windows/*
sha256sum evidence/CQ-DFIR-001/original/linux/*
sha256sum evidence/CQ-DFIR-001/original/network/*
~~~

Compare hashes with the source-side values. Any mismatch requires a stop and investigation before analysis continues.

Create a manifest outside the original evidence folder:

~~~bash
python3 labs/soc/forensics/case_manifest.py create evidence/CQ-DFIR-001/original --output evidence/CQ-DFIR-001/notes/original-manifest.csv
~~~

Later, verify it:

~~~bash
python3 labs/soc/forensics/case_manifest.py verify evidence/CQ-DFIR-001/original --manifest evidence/CQ-DFIR-001/notes/original-manifest.csv
~~~

The utility hashes files and detects modified, missing and newly added files. It does not digitally sign the manifest or provide a trusted timestamp. Protect a separate copy of the manifest and record who created it.

## Lesson 2 — Preserve a VM disk and build a filesystem timeline

### 2.1 Identify and shut down the disposable VM

On the Kali hypervisor host:

~~~bash
sudo virsh list --all
sudo virsh domstate cq-linux-target
sudo virsh domblklist cq-linux-target --details
~~~

Confirm that cq-linux-target is the intended disposable VM. Shut it down cleanly:

~~~bash
sudo virsh shutdown cq-linux-target
sudo virsh domstate cq-linux-target
~~~

Wait until domstate reports shut off. If it does not, investigate from the VM console; do not force-stop it merely to speed up evidence acquisition. Read the exact backing file path reported by domblklist; do not guess a disk path or image a physical disk.

### 2.2 Copy and hash the original virtual disk

Use an evidence volume with adequate free space:

~~~bash
mkdir -p /evidence/CQ-DFIR-001/disk
qemu-img info /path/to/cq-linux-target.qcow2
cp --reflink=auto --sparse=always /path/to/cq-linux-target.qcow2 /evidence/CQ-DFIR-001/disk/cq-linux-target-original.qcow2
sha256sum /path/to/cq-linux-target.qcow2 /evidence/CQ-DFIR-001/disk/cq-linux-target-original.qcow2
~~~

Replace the source path with the path actually shown by virsh domblklist. qemu-img info records format, virtual size and backing-chain information. cp creates a separate copy; --reflink=auto uses copy-on-write only where supported, and --sparse=always preserves sparse regions where possible. Matching hashes show the source and copy had identical bytes at hash time.

Keep the original copy unchanged. Create a separate working copy for analysis.

### 2.3 Convert the working copy to raw format

~~~bash
qemu-img convert -p -f qcow2 -O raw /evidence/CQ-DFIR-001/disk/cq-linux-target-original.qcow2 /evidence/CQ-DFIR-001/working/cq-linux-target-working.raw
qemu-img info /evidence/CQ-DFIR-001/working/cq-linux-target-working.raw
sha256sum /evidence/CQ-DFIR-001/working/cq-linux-target-working.raw
~~~

The conversion creates a derived file. Its hash is not expected to equal the QCOW2 hash. Record the input hash, output hash, qemu-img version and exact command. Do not call the converted raw image bit-identical to the compressed/sparse QCOW2 source.

### 2.4 Inspect the partition table with The Sleuth Kit

Install The Sleuth Kit using the package supported by your Kali release, then record versions:

~~~bash
mmls -V
fls -V
istat -V
icat -V
~~~

List the image's partition table:

~~~bash
mmls /evidence/CQ-DFIR-001/working/cq-linux-target-working.raw
~~~

Read the output and identify the start sector of the Linux filesystem. Do not guess the offset. For each candidate partition, note its start sector and length.

List files recursively inside the selected partition:

~~~bash
fls -r -o <START_SECTOR> /evidence/CQ-DFIR-001/working/cq-linux-target-working.raw > evidence/CQ-DFIR-001/working/filesystem-list.txt
head -n 40 evidence/CQ-DFIR-001/working/filesystem-list.txt
grep -i 'cq-lab\|marker' evidence/CQ-DFIR-001/working/filesystem-list.txt
~~~

-r recursively lists directory entries. -o gives the partition start sector from mmls. The listing contains metadata addresses and paths specific to the image. A missing marker may mean the wrong partition was selected, the path is different or the file was not present.

For a discovered metadata address:

~~~bash
istat -o <START_SECTOR> /evidence/CQ-DFIR-001/working/cq-linux-target-working.raw <METADATA_ADDRESS>
icat -o <START_SECTOR> /evidence/CQ-DFIR-001/working/cq-linux-target-working.raw <METADATA_ADDRESS> > evidence/CQ-DFIR-001/working/recovered-marker.txt
sha256sum evidence/CQ-DFIR-001/working/recovered-marker.txt
cat evidence/CQ-DFIR-001/working/recovered-marker.txt
~~~

istat displays metadata for a filesystem object. icat writes the content associated with the metadata address to standard output, redirected to a new working file. Never overwrite the image. Fragmented, compressed, deleted or unsupported filesystems may need additional methods; an extraction failure is not proof that a file never existed.

### 2.5 Build a Plaso timeline

Check the installed commands and version:

~~~bash
log2timeline.py --help
psort.py --help
~~~

Create a Plaso storage file from the raw working image:

~~~bash
log2timeline.py --storage-file evidence/CQ-DFIR-001/working/timeline.plaso /evidence/CQ-DFIR-001/working/cq-linux-target-working.raw
~~~

The command parses supported artifacts into a timeline storage file. Parsing can take time and may produce warnings for unsupported or damaged artifacts. Preserve the warnings as analysis notes.

Sort the events and export a CSV:

~~~bash
psort.py -o l2tcsv -w evidence/CQ-DFIR-001/working/timeline.csv evidence/CQ-DFIR-001/working/timeline.plaso
head -n 20 evidence/CQ-DFIR-001/working/timeline.csv
~~~

The CSV format and available columns depend on the Plaso version. Important timeline events should be checked against their underlying source artifacts. A timeline is a parser-generated index, not ground truth.

## Lesson 3 — Analyse memory, correlate evidence and report findings

### 3.1 Understand memory acquisition

Volatility 3 analyses a memory image; it does not acquire RAM. Memory acquisition requires an approved collector and must be performed before the source VM is shut down or reverted. Use only the disposable Windows CyberQuest VM. Verify the acquisition tool's publisher, version and documentation; record start/end times, acquisition side effects, output path and hash.

Do not suspend, resume, power off or revert the source VM until required memory capture is complete. Memory acquisition changes system state; document it.

### 3.2 Run Volatility 3 on a previously acquired lab image

Check the installed command:

~~~bash
command -v vol
vol --help
vol --help | grep windows | head -n 20
~~~

Use the installed vol command. If installed from a source checkout, use that checkout's documented launcher instead. Run baseline Windows plugins against the acquired working copy:

~~~bash
vol -f evidence/CQ-DFIR-001/working/windows-memory.raw windows.info
vol -f evidence/CQ-DFIR-001/working/windows-memory.raw windows.pslist
vol -f evidence/CQ-DFIR-001/working/windows-memory.raw windows.pstree
vol -f evidence/CQ-DFIR-001/working/windows-memory.raw windows.cmdline
vol -f evidence/CQ-DFIR-001/working/windows-memory.raw windows.netscan
~~~

-f selects the memory image. windows.info identifies supported OS/kernel details; windows.pslist lists processes; windows.pstree displays parent/child relationships; windows.cmdline lists command-line information available in memory; windows.netscan searches for network artifacts. Output depends on memory format, build, symbols and plugin support.

A process name is not enough to label it malicious. Investigate path, parent, user, start time, command line, signature/hash where available, expected software inventory and network context. A missing result may reflect acquisition time or parser limitations.

### 3.3 Correlate the incident timeline

Compare:
- Windows Security 4624/4625 authentication events and 4688 process creation, if enabled;
- Sysmon event 1 process creation, if installed/configured;
- PowerShell Operational 4104 script-block records, if enabled;
- Task Scheduler Operational records, if available;
- Linux SSH/authentication logs and journal timestamps;
- Wazuh alert timestamp and agent identity;
- Zeek connection/DNS/HTTP/TLS logs;
- Suricata EVE alerts, DNS and flow records;
- original PCAP and capture time window;
- filesystem metadata and any memory artifacts.

For every event, retain raw source reference, original timestamp, timezone, normalized UTC time, principal, host, process/connection identifier and the hypothesis it supports. Record conflicting evidence and benign explanations. Do not treat a missing event as proof of absence until collection, parsing and retention are verified.

### 3.4 Build a defensible hypothesis

Ask:
1. What exact alert/question triggered the investigation?
2. Which raw source proves the observation?
3. Which additional source could confirm or disprove it?
4. Are source clocks/timezones understood?
5. Could normal user activity, scheduled maintenance or software updates explain it?
6. What evidence is missing or no longer available?
7. What conclusion is supported now, and with what confidence?
8. What further acquisition or response action is authorised?

### 3.5 Report structure

Produce a report with:
- executive summary and scope;
- case ID and acquisition authority;
- systems, accounts and time window;
- evidence register, hashes and chain-of-custody actions;
- tools/versions and commands;
- timeline with raw evidence references;
- findings, impact and confidence;
- competing hypotheses and disproving evidence;
- collection/analysis limitations;
- recommendations and retest;
- evidence storage, retention and cleanup plan.

## Evidence integrity utility

CyberQuest includes labs/soc/forensics/case_manifest.py, a Python standard-library utility. It creates and verifies SHA-256 manifests for evidence folders, avoids following symlinks and flags modified, missing or unlisted files. It does not modify evidence.

Create a manifest outside the evidence folder:

~~~bash
python3 labs/soc/forensics/case_manifest.py create evidence/CQ-DFIR-001/original --output evidence/CQ-DFIR-001/notes/original-manifest.csv
~~~

Verify it later:

~~~bash
python3 labs/soc/forensics/case_manifest.py verify evidence/CQ-DFIR-001/original --manifest evidence/CQ-DFIR-001/notes/original-manifest.csv
~~~

A successful result reports the number of files checked. A failure lists a discrepancy. The manifest is not a digital signature or a trusted timestamping service; protect the manifest and store a separate copy.

## Cleanup and preservation

Do not delete original evidence after analysis. Preserve original EVTX, journal exports, PCAP, VM disk and memory image according to the case plan. Remove only temporary test artifacts after evidence is captured and the case owner approves cleanup. Restore VM snapshots only after required memory/disk acquisition and evidence verification. Keep evidence storage encrypted and access-controlled.

## References

- The Sleuth Kit documentation: https://www.sleuthkit.org/sleuthkit/docs.php
- Plaso timeline creation: https://plaso.readthedocs.io/en/stable/sources/user/Creating-a-timeline.html
- Volatility 3 Windows tutorial: https://volatility3.readthedocs.io/en/latest/getting-started-windows-tutorial.html
- Microsoft wevtutil reference: https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/wevtutil