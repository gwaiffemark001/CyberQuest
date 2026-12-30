# SOC Analyst: detection engineering with Sigma and YARA

**Execution boundary:** create and test rules against CyberQuest lab logs and harmless marker files. Run the process-creation practical only on CQ-WIN01, a disposable Windows VM. Do not deploy a new analytic to production without peer review, a change ticket, a rollback plan and an owner.

## Short forms you may see in this module

You do not need to know these before you begin. Use this table when a short form appears in the instructions. The [CyberQuest beginner dictionary](../../docs/BEGINNER_GLOSSARY.md) explains more terms.

| Short form | Full name and simple meaning |
|---|---|
| **ATT&CK** | **Adversarial Tactics, Techniques, and Common Knowledge** — MITRE's knowledge base of behaviours used by real-world attackers. |
| **JSON** | **JavaScript Object Notation** — A text format for storing and exchanging structured information. |
| **SHA-256** | **Secure Hash Algorithm 256-bit** — A hash function that produces a 256-bit result to help check whether data has changed. |
| **SIEM** | **Security Information and Event Management** — A system that collects security records from many computers so analysts can search them. |
| **SOC** | **Security Operations Center** — The team that monitors activity and investigates security alerts. |
| **VM** | **Virtual Machine** — A computer created in software that runs inside another computer. |
| **YARA** | **YARA rule-matching tool** — A tool used to describe patterns that may identify files or malware families. |

## Learning outcomes

By the end of this module you will be able to:

1. Explain the difference between an event, an analytic, an alert and an incident.
2. Identify the source channel, event provider, event identifier and field names before writing a rule.
3. Read Sigma YAML metadata, logsource, selections, modifiers, Boolean conditions and false-positive notes.
4. Convert a Sigma rule into a target SIEM query using the Sigma CLI and a backend plugin.
5. Explain why a converted query still requires field mapping, test data and backend review.
6. Write and test a YARA rule using text, hexadecimal and file-size conditions.
7. Build positive, negative and boundary test samples.
8. Record rule version, test hashes, expected output, false positives and coverage gaps.
9. Distinguish a syntactically valid rule from a detection that has been shown to work.

## Technical model

### Event, analytic, alert and incident

- **Event:** an observation from an endpoint, application, network sensor or identity system.
- **Analytic:** a rule or query that expresses a hypothesis about a pattern in events or files.
- **Alert:** the output produced when an analytic matches. It may need triage.
- **Incident:** a confirmed or suspected security matter that requires coordinated investigation and response.

A process name or string alone is rarely enough to identify malicious behaviour. Detection engineering should express behaviour, identity, context, sequence and the data required to prove the hypothesis.

### Sigma

Sigma is a vendor-neutral YAML format for log-based detection rules. The core sections are:
- title, id, status and description: identify the rule and its lifecycle;
- logsource: describes the product, service or event category that produces the data;
- detection: names field/value selections and the Boolean condition;
- falsepositives: records expected benign matches;
- level: communicates relative urgency, not a complete incident severity score;
- references and tags: preserve source material and optional ATT&CK mapping.

A backend converts Sigma selections to a SIEM query language such as Splunk SPL. A processing pipeline maps generic event fields to the target platform's schema. If the source field is absent, parsed differently or has a different type, a converted query may return nothing or overmatch. Conversion is not runtime validation.

### Sigma modifiers and Boolean logic

A field name can use a modifier such as:
- contains: the field contains a string;
- endswith: the field ends with a value;
- startswith: the field begins with a value;
- re: the value is matched as a regular expression;
- all: all values in the associated list must match.

Selections are combined using the condition. For example, selection_a and selection_b requires both selections; selection_a or selection_b accepts either. Parentheses group logic. Do not assume a list always means OR: Sigma's default and the all modifier change how lists are interpreted.

### YARA

YARA is used to classify byte patterns in files or memory regions. Its main parts are:
- rule name and metadata;
- strings, which define text, hex or regular-expression patterns;
- condition, which evaluates the patterns and optional properties such as filesize;
- optional private rules and rule namespaces for larger collections.

A YARA match means that the specified pattern and condition were found. It does not prove the file is malware. A benign file can contain a suspicious-looking string, and packed/encrypted content may not expose strings that are present at runtime.

### Quality assurance

Every rule needs:
- a positive case that should match;
- a negative case that should not match;
- a boundary case for size, encoding, case or field absence;
- the exact source log/file and parser;
- expected output and actual output;
- false-positive analysis;
- a version, owner, review date and rollback path.

## Lesson 1 — Build and convert a Sigma process-creation rule

### Beginner checkpoint — prepare Sigma CLI and understand conversion output

**Where:** Kali/analyst VM using a separate Python virtual environment. `python3 -m venv` creates the environment; `source .../activate` activates it for the current terminal; `python -m pip` installs packages into that environment. `sigma version` should print the installed version, and `sigma plugin list` should show available plugins. The exact list changes with CLI versions.

The `sigma convert -t splunk -p sysmon` command converts the rule into a Splunk Search Processing Language (SPL) query using the Sysmon pipeline. The output is a query, not a running detection and not evidence that the rule was deployed. Review the generated field names against the real event schema. If the pipeline or target is missing, install the appropriate Sigma plugin in this virtual environment and rerun the conversion.

### Understand what a Sigma rule does before converting it

Sigma is a common text format for describing security detections. A rule states which kind of log record to examine and what fields or values should match. Sigma does not collect logs and does not automatically install a detection in your monitoring system.

The lesson creates a separate Python environment for the Sigma command-line tool:

~~~bash
python3 -m venv ~/cq-sigma-env
source ~/cq-sigma-env/bin/activate
python -m pip install --upgrade pip
python -m pip install sigma-cli
sigma version
sigma plugin list
~~~

- python3 -m venv creates an isolated Python environment.
- source activates it in the current terminal.
- python -m pip installs packages into that environment.
- sigma version confirms the program is available.
- sigma plugin list shows the conversion backends and pipelines currently installed.

A plugin adds support for a particular target format. The lesson installs the Splunk plugin, then lists available targets and pipelines. Splunk Search Processing Language (SPL) is the query language used by Splunk. Converting a Sigma rule to SPL means translating the general rule into a query format for that platform.

The supplied rule file can be read with sed. It is YAML, a human-readable format that uses indentation to group fields. Read its title, logsource, detection and condition sections. Then run the conversion command from the lesson. The generated query should include the process fields and marker value from the rule.

A successful conversion only proves that the converter produced text. You must still check the destination field names against real ingested events and run the query in the actual monitoring platform before claiming that detection works.


### Command walkthrough — prepare a local Sigma CLI environment

On Kali or another supported Python host, create an isolated virtual environment so that Sigma dependencies do not modify the system Python:

~~~bash
python3 -m venv ~/cq-sigma-env
source ~/cq-sigma-env/bin/activate
python -m pip install --upgrade pip
python -m pip install sigma-cli
sigma version
sigma plugin list
~~~

python3 -m venv creates an isolated package environment. source activates it for the current shell. pip install sigma-cli installs the command-line converter. sigma plugin list shows available backends. The exact version string depends on the package release; record it in your evidence.

Install the Splunk backend and inspect the available pipelines:

~~~bash
sigma plugin install splunk
sigma list targets
sigma list pipelines
~~~

A pipeline is required to map Sigma's generic Windows process fields to the fields used by the selected log source. The CyberQuest rule below is written for Windows Sysmon process-creation events, so the example conversion uses the Sysmon pipeline.

### Read the CyberQuest Sigma rule

Open:

~~~bash
sed -n '1,220p' labs/soc/rules/cyberquest-process-marker.yml
~~~

The rule selects:
- Sysmon process-creation event ID 1;
- the Windows command processor image ending in cmd.exe;
- a command line containing the unique marker CQ-SIGMA-TRAINING-MARKER.

The marker is harmless and identifies the CyberQuest test command. The rule does not treat every cmd.exe process as suspicious. Its low level and false-positive explanation make the training purpose explicit.

### Convert the rule to Splunk SPL

Run from the repository root while the Sigma environment is active:

~~~bash
sigma convert -t splunk -p sysmon -O index=cyberquest_lab labs/soc/rules/cyberquest-process-marker.yml
~~~

- -t splunk selects the Splunk backend.
- -p sysmon selects the processing pipeline for Sysmon data.
- -O index=cyberquest_lab passes an index option to the backend.
- The final path is the Sigma rule being converted.

The command should print a Splunk query. Save the exact output and Sigma/backend versions in your detection record. If the installed converter does not list the sysmon pipeline, inspect sigma list pipelines; do not guess a pipeline name or label an unconverted rule as validated.

### Guided practical — generate the known-positive process event

On CQ-WIN01, use the guarded CyberQuest installer rather than installing Sysmon with a default configuration. The helper and its XML configuration must be in \`C:\CQ-SOC-Lab\windows\`; the verified Microsoft executable must be at \`C:\CQ-SOC-Lab\Sysmon64.exe\`. The file-transfer and snapshot steps are in [the Windows SOC telemetry lesson](../soc/windows-event-logs-sysmon.md).

First, check the executable's digital signature in an elevated PowerShell window:

~~~powershell
Get-AuthenticodeSignature C:\CQ-SOC-Lab\Sysmon64.exe |
  Format-List Status,StatusMessage,SignerCertificate
~~~

The Status must be Valid and the signer must identify Microsoft Corporation. If either check fails, stop; do not run the executable. Read the Sysmon licence and accept it only if you agree to its terms.

Now run the CyberQuest helper:

~~~powershell
Set-Location C:\CQ-SOC-Lab\windows
.\Install-CQSysmon.ps1 -SysmonPath C:\CQ-SOC-Lab\Sysmon64.exe -ConfirmCyberQuestLab -SnapshotVerified -AcceptSysmonEula
Get-Service Sysmon64
~~~

\`Set-Location\` moves PowerShell into the folder containing the helper and its XML file. \`-SysmonPath\` identifies the executable. \`-ConfirmCyberQuestLab\` confirms the disposable CyberQuest host/domain, \`-SnapshotVerified\` confirms the pre-change VM snapshot, and \`-AcceptSysmonEula\` records that you accepted the licence.

The helper checks the Windows computer name, membership of \`cq-lab.test\`, Microsoft signature, configuration schema and Sysmon service/event channel. It refuses to overwrite an existing Sysmon installation. A successful install should report that the Sysmon service is running and that the operational channel is available. If the helper refuses, read the message and correct the stated prerequisite; do not bypass its checks.

Confirm the operational event channel exists:

~~~powershell
Get-WinEvent -ListLog "Microsoft-Windows-Sysmon/Operational"
~~~

Generate one harmless command-line marker:

~~~powershell
Start-Process -FilePath "$env:WINDIR\System32\cmd.exe" -ArgumentList "/c","echo CQ-SIGMA-TRAINING-MARKER" -Wait -NoNewWindow
Get-WinEvent -FilterHashtable @{LogName='Microsoft-Windows-Sysmon/Operational'; Id=1} -MaxEvents 50 |
  Where-Object { $_.Message -match "CQ-SIGMA-TRAINING-MARKER" } |
  Select-Object TimeCreated,Id,Message
~~~

Expected observation: an event ID 1 record whose command line includes the marker. If no event is present, check that Sysmon is running, the channel exists and the process was launched after Sysmon started.

Generate a benign negative event:

~~~powershell
Start-Process -FilePath "$env:WINDIR\System32\cmd.exe" -ArgumentList "/c","hostname" -Wait -NoNewWindow
~~~

The hostname command should not match the marker selection. Review both raw events and record the difference.

### Validate field mapping in the SIEM

If the Wazuh Windows agent is collecting the Sysmon operational channel, search the actual event in the Wazuh dashboard. Inspect the raw JSON and note the fields for Event ID, image, process command line, host and user. In Splunk, inspect one ingested event before running the converted query. If the backend output uses a field that does not exist in your index, fix the pipeline or field mapping and retest.

A correct conversion plus one observed positive event is still not enough. Confirm that:
- the positive test matches;
- the benign hostname command does not match;
- a command from another executable does not match unless the rule is meant to detect it;
- the raw event contains the fields used by the rule.

## Lesson 2 — Write and test YARA rules

### Beginner checkpoint — test YARA against a positive and a negative file

**Where:** Kali/analyst VM, with committed harmless samples only. `yara --version` checks the engine; `sed` reads the rule; `cat` displays the training sample; `yara -s` prints the matching rule and matching strings when a sample hits.

The positive marker file should produce the CyberQuest rule name. The negative sample should produce no match. For the strict rule, create the separate positive and benign negative examples exactly as shown and compare both results. YARA matches byte patterns and conditions in a file; it does not decide whether a file is malicious. Record the rule version, sample hash, positive/negative outcome and any false-positive concern.

### Understand a YARA rule and test both matching and non-matching files

YARA is a tool for describing patterns that may identify files. A rule can look for text strings or byte patterns and then decide whether a file matches. A match is a clue for investigation, not a final malware verdict.

Check the tool and inspect the CyberQuest rule:

~~~bash
yara --version
sed -n '1,180p' labs/soc/rules/cyberquest-marker.yar
cat labs/soc/samples/benign-marker.txt
yara -s labs/soc/rules/cyberquest-marker.yar labs/soc/samples/benign-marker.txt
~~~

- yara --version prints the installed tool version.
- sed displays the beginning of the rule file.
- cat prints the harmless sample file's contents.
- yara runs the rule against the sample.
- -s asks YARA to show which strings matched.

The expected positive example should show the rule name and file path. The sample is intentionally harmless. The output proves only that the specified text pattern was found.

The guided practical creates a positive copy and a negative example containing ordinary text. The strict rule should match the positive file and not the negative file. Check the exit status after each run if the lesson asks you to: a match and a no-match have different exit codes. Do not edit the rule to force a match.

A false positive is a normal file incorrectly flagged by a rule. A false negative is a suspicious file the rule fails to match. Test both kinds of boundaries before releasing a rule.


### Command walkthrough — inspect the existing harmless YARA rule

~~~bash
yara --version
sed -n '1,180p' labs/soc/rules/cyberquest-marker.yar
cat labs/soc/samples/benign-marker.txt
yara -s labs/soc/rules/cyberquest-marker.yar labs/soc/samples/benign-marker.txt
~~~

The rule matches the explicit CYBERQUEST-BENIGN-TRAINING-MARKER string in a local text file. The -s option asks YARA to show which strings matched. It is an expected positive sample, not malware.

Create a private copy of a negative sample and scan both:

~~~bash
mkdir -p evidence/cq-yara
cp labs/soc/samples/benign-marker.txt evidence/cq-yara/positive.txt
printf '%s\n' 'CyberQuest ordinary software test file with no SOC training marker' > evidence/cq-yara/negative.txt
yara -s labs/soc/rules/cyberquest-marker-strict.yar evidence/cq-yara/positive.txt
yara -s labs/soc/rules/cyberquest-marker-strict.yar evidence/cq-yara/negative.txt
echo $?
~~~

The positive file should print the rule name. The negative file should print no match and return status 1. A scanner error uses a different exit status; inspect the error rather than recording it as a clean negative.

### Understand the rule condition

Open the companion rule:

~~~bash
sed -n '1,200p' labs/soc/rules/cyberquest-marker-strict.yar
~~~

The strict rule requires both a descriptive CyberQuest prefix and the marker string, and constrains the file size. This reduces accidental matches on a random file that happens to contain the marker text.

YARA string options include:
- ascii: look for the ASCII representation;
- wide: look for UTF-16LE-style wide strings;
- nocase: perform case-insensitive matching;
- fullword: require word boundaries;
- xor: test a byte-wise XOR transform where supported by the installed YARA version.

Hex strings can describe fixed byte sequences and allow bounded wildcards/jumps. Regular expressions are useful but may be expensive if too broad. Use a small number of discriminating strings and test the exact YARA version and engine options.

### Guided practical — boundary and false-positive tests

Create three files in the private evidence directory:
1. a positive text file containing both expected strings;
2. a negative file with the prefix but no marker;
3. a boundary file with the marker but not the prefix.

Run the strict rule against all three. The positive should match; the two negative/boundary files should not. Add a case-variation sample if you change the rule to use nocase. Record file hashes, sizes, exact YARA version and output.

Never add real malware to this lesson's repository samples. Dynamic malware analysis belongs in the isolated malware-analysis lab, not this marker exercise.

## Lesson 3 — Tune, package and maintain detection content

### Beginner checkpoint — validate a real process event with the guarded installer

**Where:** perform the Windows event generation inside the disposable CQ-WIN01 VM; use Kali to read and convert Sigma rules. Before collecting Sysmon process events, follow the Windows SOC lesson to copy the CyberQuest helper, XML and Microsoft Sysmon executable into the expected folders, take a snapshot and verify the Microsoft signature.

Run `Install-CQSysmon.ps1` with `-ConfirmCyberQuestLab`, `-SnapshotVerified` and `-AcceptSysmonEula`; do not use an unconfigured default Sysmon install. The helper checks the host/domain, signature, schema and existing service. After it succeeds, `Get-Service Sysmon64` should show Running and the operational event channel should exist. Generate the harmless process marker, then confirm event ID 1 appears locally before validating the Sigma rule against it.

A converted Sigma query must also be checked against the actual SIEM field mapping. A local event and a converted query do not prove that a production rule was deployed. The release practical must include a positive marker, benign negative event, regression output, false-positive notes, version/owner and rollback plan.

### Test, document and release detection changes carefully

A detection should have an owner, a version, test evidence and a rollback plan. Before adding it to a live monitoring system, test it using a known positive event and normal activity that should not alert.

The CyberQuest detection validation script checks the supplied test material and writes a report to the selected output path. Read its help before running it and check that the input folder contains synthetic training events. The report should identify which checks passed, which did not match and any error that prevented validation.

For Sigma, test the rule against raw events and verify that the field mapping is correct for the platform. For YARA, test harmless positive and negative files. Do not treat a successful local validation as proof that a remote SIEM or endpoint agent has received the rule.

Your release note should include the rule name and version, event source, intended behaviour, positive test result, negative test result, known false positives, deployment location, owner and rollback method. If the query field names or log source change, retest before relying on the alert.


A rule is production-ready only after the owner knows its data source, expected event volume, false-positive profile, performance characteristics, deployment location, rollback method and review date.

### Sigma rule lifecycle

1. Create the YAML rule and assign a stable UUID.
2. Record its title, author, date, status and references.
3. Confirm the event source and raw fields.
4. Convert for each SIEM/backend that will use the rule.
5. Review generated queries and field mappings.
6. Test positive, negative and boundary events.
7. Peer-review before deployment.
8. Monitor matches and adjust thresholds/filters without broadening the rule blindly.
9. Version the change and keep the previous known-good rule for rollback.

### YARA rule lifecycle

1. Record the file type and sample hash.
2. Write the narrowest stable strings/hex pattern.
3. Add file-size and other conditions if they improve specificity.
4. Test a positive, at least two benign negatives and a boundary sample.
5. Review expected matches against known clean software.
6. Record YARA version and flags.
7. Package the rule with a description, sample hashes and review date.
8. Roll back a noisy rule rather than silently suppressing unrelated events.

### Independent task

Create one Sigma rule for a known benign event and one YARA rule for a harmless file marker. Include:
- the hypothesis and intended data source;
- the rule file and version;
- converter/backend/pipeline, if used;
- positive and negative sample descriptions and hashes;
- expected and actual outputs;
- field mapping and missing telemetry;
- false positives and known blind spots;
- deployment owner, review date and rollback procedure.

### Defensive connection

The Penetration Testing path creates known actions in a lab. Detection engineering should look for the observable behaviour and context, not only the literal test string. Use ATT&CK tags as classification metadata after the behaviour is established; a tag is not evidence that a technique occurred.

### Evidence and cleanup

Store rule source, converter output, tool versions, test case hashes and actual results. Remove temporary evidence copies after recording them. Keep the shared sample files clearly labelled as benign training material. Do not deploy these marker rules to a production endpoint without review.



## Execute the YARA positive/negative controls with the real engine

The fixed CyberQuest marker samples let you prove that a YARA rule matches its intended benign positive and does not match a benign negative. From the repository root on the SOC Linux host, run:

~~~bash
python3 labs/soc/detection_validation.py \
  --output evidence/soc/yara-validation.json
~~~

The runner invokes the installed YARA command-line engine against only the repository's fixed rule and two fixed training files. It fails when YARA is unavailable, the rule does not compile, the positive sample does not match, or the negative sample matches. It records the YARA version and SHA-256 hashes of the rule and samples. It does not claim malware coverage and does not scan arbitrary folders or endpoints.

A successful result validates only this training rule and its two controls. Continue with at least two additional benign files, a boundary sample and an analyst review of possible false positives before proposing any production rule. The Sigma CLI exercise above remains separate: convert the Sigma rule to the target backend, inspect the generated query/field mapping and test it against the actual SIEM data.

## References

- Sigma CLI installation and conversion: https://sigmahq.io/docs/guide/getting-started.html
- Sigma CLI upstream project: https://github.com/SigmaHQ/sigma-cli
- Microsoft Sysmon: https://learn.microsoft.com/sysinternals/downloads/sysmon
- YARA documentation: https://yara.readthedocs.io/

## Detection engineering regression and release capstone

Complete the [Detection Engineering Capstone](../../labs/soc/DETECTION_ENGINEERING_CAPSTONE.md) after Lesson 3. The capstone expands the marker rule into a small reviewed pack for authentication sequences, group changes, service installation and encoded PowerShell. It requires backend conversion, field-map review, positive/negative controls, regression tests, false-positive analysis, version ownership and rollback. The regression harness validates the local case-triage heuristics; execute the Sigma-generated query against your configured SIEM and verify raw ingestion separately before claiming live detection.
