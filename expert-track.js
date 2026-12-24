/*
 * CyberQuest Expert Track — original offline curriculum.
 * This file is data-only: imported lessons are rendered as escaped text and are never executed.
 */
(function (global) {
  "use strict";
  const all = ["soc", "pentest", "dfir", "appsec", "cloud", "grc", "security-engineer", "vuln-management"];
  const module = (id, level, title, careers, summary, prereq, teaching, workflow, lab, evidence, pass, question, options, answer, explanation) => ({
    id, level, title, careers, summary, prereq, teaching, workflow, lab, evidence, pass,
    assessment: { question, options, answer, explanation }
  });

  const levels = [
    { id: "operator", title: "Level 1 — Operator", duration: "4–8 weeks", outcome: "Operate a disposable workstation, explain the system state you observe, and prove that access controls behave as intended.", focus: "Linux, accounts, permissions, processes, services, logs and safe change control." },
    { id: "network-automation", title: "Level 2 — Networks and automation", duration: "6–10 weeks", outcome: "Collect repeatable network and log evidence, write robust small tools, and explain uncertainty instead of guessing.", focus: "Packet evidence, service verification, Python data handling and reproducible analysis." },
    { id: "specialist", title: "Level 3 — Choose a specialization", duration: "3–5 months", outcome: "Perform a complete, bounded specialist investigation and produce defensible evidence.", focus: "Defensive investigations, web assessment, forensics and security validation." },
    { id: "engineer", title: "Level 4 — Engineer", duration: "4–8 months", outcome: "Design, audit, remediate and retest systems rather than only identifying symptoms.", focus: "Threat modelling, secure design, identity infrastructure, cloud controls and remediation." },
    { id: "expert", title: "Level 5 — Towards expert practice", duration: "Ongoing; measured in years", outcome: "Investigate unfamiliar systems, understand root causes, communicate limitations and contribute work that peers can review.", focus: "Vulnerability root-cause analysis, reverse engineering, enterprise capstones and peer review." }
  ];

  const modules = [
    module("operator-linux-baseline", "operator", "Build and explain a Linux baseline", all,
      "Create a disposable Linux workstation and learn to describe its identity, version, storage, users, processes and network configuration before changing anything.",
      ["Computer foundations", "Linux command-line foundations"],
      {
        simple: "A baseline is a trustworthy description of a computer at a known time. You record what machine it is, who can use it, what is running and how it communicates. Without a baseline, later changes are difficult to recognize.",
        technical: "Collect host identity, distribution and kernel version, uptime, block devices, mounted filesystems, local accounts, process inventory, listening sockets, routes and resolver settings. Record collection time and machine identifier. Prefer read-only inspection before administrative changes.",
        professional: "A usable baseline is repeatable: the same collection procedure can be run again and differences can be compared. Separate configuration state from transient runtime state. Store outputs with timestamps and protect sensitive account or network details.",
        advanced: "Account for collection bias, clock drift, namespace/container boundaries, volatile process state, permissions and incomplete command output. A baseline is evidence of what was observed by a particular collector at a particular time—not proof that the host is clean."
      },
      ["Create a new disposable VM or isolated lab container; snapshot it before work.", "Record the operating system, kernel, hostname and time source.", "Inspect filesystems, users, processes, routes, DNS configuration and listening sockets using read-only commands.", "Save outputs in a dated evidence directory and hash the files.", "Repeat the collection after a harmless change and explain which results changed and why."],
      { mode: "REAL VM OR ISOLATED LINUX CONTAINER", topology: "One learner workstation; no external network required.", reset: "Revert to the clean snapshot or destroy and recreate the disposable container.", boundary: "Do not collect personal files or credentials from the host computer." },
      ["A machine profile", "A time-stamped command transcript", "SHA-256 manifest for collected outputs", "A short note distinguishing persistent configuration from transient state"],
      ["Can identify the target and collection time", "Can explain each command and the relevant fields", "Can reproduce the same collection", "Does not claim that an inventory proves the machine is uncompromised"],
      "What is the strongest conclusion a host baseline supports?", ["The host is certainly clean", "It records selected state observed at a particular time", "Every process shown is safe", "The machine cannot change after collection"], 1,
      "A baseline is a bounded observation. It helps compare state and investigate changes, but it cannot prove that every component is benign or that no event occurred outside the collection window."),
    module("operator-identities-permissions", "operator", "Prove identity and least-privilege boundaries", all,
      "Create users and groups in a disposable system and prove that the access matrix works for both permitted and denied actions.",
      ["operator-linux-baseline"],
      {
        simple: "An account says who or what is requesting access. A group lets administrators manage several accounts together. A permission decides whether that identity may read, change or run a resource. Least privilege means giving only the access needed for a task.",
        technical: "On Linux, discretionary access checks commonly evaluate owner, group and other mode bits, with ACLs and additional controls potentially modifying the result. Directory read lists names; directory execute/search permits path traversal. A file's effective accessibility also depends on every parent directory.",
        professional: "Design an access matrix before creating accounts. Test intended access and forbidden access using separate unprivileged accounts. Record the exact identity, resource, operation and result. Avoid using the administrator account to test ordinary user behavior.",
        advanced: "Consider supplementary groups, ACL masks, umask, capabilities, set-user-ID behavior, mount options, MAC systems such as SELinux/AppArmor and service-specific authorization. Effective access is the combined result of multiple control layers."
      },
      ["Create a project group and two non-administrator users in the disposable VM.", "Create a shared project directory and define read/write expectations before changing permissions.", "Apply owner/group/mode or ACL settings in the lab.", "Test create, read, modify and delete operations as each account.", "Record both successful and denied attempts; correct any unexpected access."],
      { mode: "REAL VM", topology: "One Linux VM with two standard users and a shared practice directory.", reset: "Restore the pre-lab snapshot; do not use a personal or managed computer.", boundary: "Do not alter host account permissions or recursively change system directories." },
      ["Access matrix", "Commands and results for each account", "Evidence of one allowed and one denied operation per identity", "Explanation of why directory traversal matters"],
      ["All expected allow/deny tests pass", "The learner can explain owner/group/other and ACL interactions", "No account needed administrator rights for routine tasks"],
      "A user can read a file but cannot reach its containing directory. What is the likely missing right?", ["Execute/search on a directory in the path", "Write permission on the file", "A DNS record", "A TCP port"], 0,
      "Directory execute/search permission allows traversal through that directory. File read permission alone is not enough if the path cannot be traversed."),
    module("operator-services-logs", "operator", "Inventory services and trace an event into logs", ["soc", "pentest", "dfir", "security-engineer", "vuln-management"],
      "Connect a service's process, listening socket, service-manager state and log records into one evidence-backed explanation.",
      ["operator-linux-baseline"],
      {
        simple: "A service is a background program that performs a job, such as serving a website. A log is a record of an event. To understand a service, identify the program, the network port it listens on and the records it leaves behind.",
        technical: "For a systemd system, `systemctl` reports unit state and configuration, `journalctl` queries journal records, process inspection identifies the executable and owner, and socket inspection maps listeners to addresses and ports. These sources answer different questions and may not be perfectly synchronized.",
        professional: "Build a service inventory with owner, purpose, bind address, port, startup mode, package/version, log source and business justification. Investigate discrepancies: a listener that lacks an expected unit or a service running under an unexpected identity deserves follow-up.",
        advanced: "Account for socket activation, containers, PID/network namespaces, privilege separation, log rotation, journald persistence, forwarding delays and clock normalization. A PID-to-socket mapping is time-sensitive and can change while collection runs."
      },
      ["Start a harmless web or demo service inside the lab.", "Inspect its service-manager status and process identity.", "Map its listening socket and determine whether it binds loopback or all interfaces.", "Generate one known request and find its corresponding log entry.", "Stop the service and compare process, socket and log state."],
      { mode: "REAL VM OR LAB CONTAINER", topology: "One target host with one explicitly started training service.", reset: "Stop the service and recreate the container or restore the VM snapshot.", boundary: "Do not enumerate or change services on a third-party host." },
      ["Service inventory table", "One correlated process/socket/log example", "A note about timestamps and uncertainty"],
      ["Correctly distinguishes process, service, socket and log", "Identifies bind address and listening port", "Correlates a generated event without assuming every log line is complete"],
      "Which source most directly tells you whether a TCP port currently has a listening socket?", ["A package changelog", "Socket inspection output", "A browser bookmark", "The hostname alone"], 1,
      "Socket inspection shows current listening sockets. Service state and logs provide useful context, but neither alone proves a listener is present now."),
    module("operator-ssh-hardening", "operator", "Harden SSH and verify the change", ["soc", "pentest", "security-engineer", "cloud"],
      "Improve a lab SSH configuration safely, preserve a recovery path and prove the resulting authentication policy.",
      ["operator-identities-permissions", "operator-services-logs"],
      {
        simple: "SSH is a way to log in to another computer over an encrypted connection. Hardening means reducing risky login options while making sure an administrator can still recover access.",
        technical: "The SSH server evaluates authentication methods, account restrictions, host keys, cryptographic algorithms, forwarding options and session policy. Configuration can be split across included files, and effective settings may differ from the single line a learner edits.",
        professional: "Back up configuration, validate syntax, keep an existing administrative session open, apply one controlled change, reload rather than blindly restart, then test a new connection. Confirm the effective configuration and review logs for expected success and failure behavior.",
        advanced: "Use key lifecycle controls, algorithm policy, account/group allowlists, MFA or certificate authentication where appropriate, forwarding restrictions, rate controls and centralized audit. Security decisions must account for automation accounts and break-glass access."
      },
      ["Read the lab's initial SSH policy and record effective settings.", "Create a dedicated test account and key pair inside the disposable VM.", "Back up the configuration and change only the specified authentication settings.", "Validate syntax before applying the change; keep the existing session open.", "Test approved and disallowed login paths, then inspect authentication logs."],
      { mode: "REAL VM ONLY", topology: "Two isolated VMs or one VM with a loopback SSH service; take a snapshot first.", reset: "Restore the snapshot if authentication fails; do not experiment on a remote production host.", boundary: "Never disable recovery access on a machine you depend on." },
      ["Before/after effective configuration", "Successful approved login", "Rejected disallowed login", "Relevant authentication log records and recovery note"],
      ["Configuration syntax validated", "Expected authentication behavior demonstrated", "Recovery method documented", "No credentials or private keys included in the report"],
      "Why should you keep an existing administrative session open while changing SSH access policy?", ["It encrypts the configuration file", "It provides a recovery path if the new policy blocks new logins", "It automatically validates the syntax", "It makes every user an administrator"], 1,
      "A separate existing session reduces lockout risk while the change is validated. It does not replace a backup or a tested recovery plan."),
    module("network-packet-evidence", "network-automation", "Capture and explain DNS, TCP and TLS evidence", ["soc", "pentest", "dfir", "appsec", "cloud", "security-engineer", "vuln-management"],
      "Capture a known local connection and explain what each packet proves, what it does not prove and where encryption begins.",
      ["path-networking", "path-web-foundations"],
      {
        simple: "A packet capture is a recording of network traffic visible at one observation point. It can show how devices communicate, but it only shows the traffic that this capture point could see.",
        technical: "A DNS exchange uses query/response messages; TCP establishment commonly uses SYN, SYN-ACK and ACK; TLS then negotiates cryptographic parameters and keys before protected application data is exchanged. DNS may use UDP or TCP, and modern deployments can use encrypted DNS or QUIC instead of the classic sequence.",
        professional: "Write a capture plan with source, destination, interface, time window and expected protocol. Generate one controlled request, filter the capture, correlate it with application logs and describe packet fields without treating one packet as a full conversation.",
        advanced: "Account for NAT, asymmetric routing, offloading, retransmission, fragmentation, time synchronization, TLS 1.3 visibility, certificate validation, SNI/ECH and QUIC. A capture at a client cannot necessarily show what a server or network sensor observed."
      },
      ["Use a supplied offline PCAP first and identify the capture interface and time range.", "Filter for the training DNS query and map query to response.", "Identify the TCP handshake and note sequence/acknowledgement relationships.", "Locate the TLS handshake and explain which metadata remains visible in the capture.", "Correlate one request with the target application's access log."],
      { mode: "OFFLINE PCAP + OPTIONAL LOCAL CAPTURE", topology: "A known training capture or two local lab machines on a private network.", reset: "Discard the capture and return to the supplied PCAP; no network state is changed.", boundary: "Capture only your own lab traffic or traffic for which you have explicit permission." },
      ["Annotated packet timeline", "Display filter list", "Protocol flow diagram", "Limitations and visibility statement"],
      ["Identifies DNS, TCP and TLS stages accurately", "Separates handshake metadata from encrypted payload", "States capture point and missing visibility"],
      "After a successful TLS handshake, what can an ordinary passive capture generally not reveal?", ["That packets were observed", "The plaintext of properly encrypted application data", "The IP addresses visible in IP headers", "The timing of packets"], 1,
      "A passive observer may see addresses, sizes and timing, but properly protected TLS application content is encrypted. Visibility can vary with protocol version and deployment."),
    module("network-service-verification", "network-automation", "Validate service exposure against host configuration", ["pentest", "soc", "cloud", "security-engineer", "vuln-management"],
      "Compare a bounded service inventory with the target machine's own configuration and explain mismatches rather than treating scan output as a vulnerability verdict.",
      ["operator-services-logs", "network-packet-evidence"],
      {
        simple: "A network check tells you what another machine could observe from one location. The server's own configuration tells you what it believes it is running. Comparing both helps reveal missing context.",
        technical: "A TCP connect scan completes a connection attempt; SYN-based discovery interprets handshake responses; UDP checks may be inconclusive when applications are silent. Firewall rules, NAT, routing, packet loss and service binding affect observations.",
        professional: "Define a target list from the lab manifest, set a conservative scan profile, save raw output, compare each observation with local socket/service configuration and record discrepancies. Verify only the services in scope.",
        advanced: "Treat scan results as vantage-point-specific measurements. Distinguish open, closed and filtered from service identity and vulnerability. Account for proxies, load balancers, IPv4/IPv6, rate limiting, host firewall policy and transient listeners."
      },
      ["Read the lab scope and confirm the exact private target aliases.", "Review the expected service inventory before scanning.", "Run the lab's preconfigured safe service-discovery exercise against only those targets.", "Compare remote observations with local socket and service state.", "Write findings with evidence, confidence, limits and a retest plan."],
      { mode: "SIMULATED RANGE OR PRIVATE MULTI-VM NETWORK", topology: "One analyst workstation and one or more disposable targets on an isolated virtual network.", reset: "Stop the lab and restore target snapshots.", boundary: "Do not substitute public IP addresses, company systems or arbitrary domains." },
      ["Scope excerpt", "Raw observation file", "Comparison table: observed vs configured", "Findings with uncertainty"],
      ["All probes remain in the approved range", "Does not equate an open port with a vulnerability", "Explains filtered/inconclusive results", "Recommends proportionate validation"],
      "A UDP probe receives no response. What is the responsible conclusion?", ["The port is definitely open", "The port is definitely closed", "The result is inconclusive without corroborating evidence", "The host is compromised"], 2,
      "UDP has no TCP-style handshake. Silence may mean an application ignored the request, filtering occurred or the packet was lost. Report uncertainty."),
    module("python-log-engineering", "network-automation", "Build a reliable security-log parser", ["soc", "dfir", "cloud", "grc", "security-engineer", "vuln-management"],
      "Turn unstructured authentication events into a repeatable report that handles malformed records, empty input, timestamps and duplicate events.",
      ["python-foundations", "python-files"],
      {
        simple: "A parser converts raw text into structured fields. A reliable parser should not crash just because one line is incomplete. It should tell the user what it could read and what it skipped.",
        technical: "Separate input decoding, line parsing, schema validation, normalization, aggregation and output. Use explicit timestamp formats and timezone handling. Keep malformed records and counters so an analyst can audit data loss.",
        professional: "Define an input contract, write tests for normal and edge-case records, preserve source line numbers, generate CSV/JSON with deterministic ordering and document assumptions. Validate totals manually against a small sample.",
        advanced: "Consider duplicate delivery, late-arriving events, clock skew, Unicode, delimiter escaping, schema evolution, memory bounds and adversarially large input. Streaming aggregation and idempotent processing matter when datasets grow."
      },
      ["Inspect the supplied fictional authentication log and write down its fields.", "Create a parser that validates each line and normalizes timestamps.", "Count events by account and source while retaining rejected-line reasons.", "Add tests for empty input, malformed lines, duplicates and timezone offsets.", "Compare a hand-counted sample with the generated CSV report."],
      { mode: "OFFLINE PYTHON LAB", topology: "Bundled sample logs and a local Python worker; no network access.", reset: "Reset the Pyodide worker or recreate the native isolated Python workspace.", boundary: "Use only fictional logs supplied with CyberQuest." },
      ["Parser source code", "Automated tests", "CSV summary", "Malformed-record report", "Assumptions and limitations"],
      ["Empty file does not crash", "Malformed lines are counted and explained", "Timezone behavior is explicit", "Manual sample totals match automated totals"],
      "Why should a parser retain a count of malformed records?", ["To hide data loss", "To make skipped data visible and auditable", "To guarantee all records are genuine", "To eliminate the need for tests"], 1,
      "A malformed-record count makes data-quality loss visible. A report that silently discards records can lead to incorrect conclusions."),
    module("defender-detection-engineering", "specialist", "Design and test a detection, not just an alert", ["soc", "security-engineer", "cloud", "dfir"],
      "Create a detection for a fictional authentication pattern and measure true positives, false positives, missing fields and operational impact.",
      ["operator-services-logs", "python-log-engineering"],
      {
        simple: "A detection is a rule or analytic that looks for a meaningful pattern. A good detection should find useful events without alerting on every ordinary mistake.",
        technical: "Define the event schema, time window, grouping key, threshold and exclusions. Distinguish a signal from an incident: several failed logins may indicate a user mistyping a password, an automated process or an attack. Context and corroboration matter.",
        professional: "Write the detection specification before its query. Test it against known-positive and known-benign datasets, document expected alert volume, define triage fields and attach a response runbook.",
        advanced: "Measure precision/recall where labels exist, monitor drift, test evasion and telemetry gaps, version rules, track suppression logic and avoid thresholds that are easy to bypass or create excessive noise. Map to ATT&CK only when the observed behavior supports it."
      },
      ["Review supplied benign and suspicious authentication datasets.", "Define the behavior, grouping keys and time window in plain language.", "Write a query or Python analytic against the offline dataset.", "Test expected-positive and expected-negative cases.", "Record precision-related limitations, response steps and tuning plan."],
      { mode: "OFFLINE DATASET LAB", topology: "Synthetic authentication, endpoint and DNS events with known labels for training.", reset: "Restore the supplied dataset and clear the learner's generated reports.", boundary: "Do not deploy an untested detection to a production SIEM." },
      ["Detection specification", "Rule/query", "Positive and negative test results", "Triage runbook", "Known limitations"],
      ["Explains what the detection can and cannot prove", "Tests benign activity", "Includes required fields and a response path", "Uses ATT&CK as vocabulary rather than proof"],
      "What is a false positive in detection engineering?", ["A malicious event that was missed", "A benign event incorrectly raised as suspicious", "A log that has a timestamp", "A rule that has been versioned"], 1,
      "A false positive is a benign event incorrectly classified as suspicious. Good rule tuning must preserve meaningful detection while reducing noise."),
    module("defender-incident-timeline", "specialist", "Build an evidence-backed incident timeline", ["soc", "dfir", "grc", "security-engineer"],
      "Correlate fictional identity, endpoint and network records into a timeline with normalized times, confidence and alternate explanations.",
      ["network-packet-evidence", "python-log-engineering"],
      {
        simple: "An incident timeline puts events in time order so investigators can understand what may have happened. The timeline must show where each fact came from and when the clock might be wrong.",
        technical: "Normalize timestamps while retaining the original value, timezone and source. Correlate on stable identifiers where possible; usernames, IP addresses and process names can be reused. Assign confidence based on source reliability and independent corroboration.",
        professional: "Create an event ledger containing source, original timestamp, normalized timestamp, entity, observation, interpretation and confidence. Distinguish directly observed events from analyst inferences.",
        advanced: "Account for clock skew, daylight-saving transitions, ingestion delays, event truncation, endpoint tampering, NAT attribution, reused identifiers and conflicting telemetry. Preserve raw evidence and transformation logic so another analyst can reproduce the timeline."
      },
      ["Read the case brief and identify the known time zone for each dataset.", "Normalize times but preserve the original timestamp in the working table.", "Correlate login, endpoint and DNS events using account, host and time context.", "Mark direct observations separately from hypotheses.", "Write a short incident summary with unresolved questions and the next evidence to collect."],
      { mode: "OFFLINE FORENSIC DATASET", topology: "Three fictional event sources covering one simulated incident.", reset: "Re-import the untouched source files and clear working outputs.", boundary: "Do not make a claim about a real person or device from synthetic evidence." },
      ["Normalized timeline", "Source reference for every row", "Confidence rationale", "Alternative explanations", "Incident handoff"],
      ["Original timestamps are preserved", "Time-zone conversions are correct", "Facts and inferences are separated", "Unknowns are explicitly recorded"],
      "Why preserve the original timestamp after normalizing it?", ["It makes the report shorter", "It allows another analyst to audit the conversion and source context", "It proves the event is malicious", "It removes clock skew"], 1,
      "Preserving the original time and source context allows a reviewer to reproduce the normalization and assess clock or ingestion uncertainty."),
    module("dfir-evidence-acquisition", "specialist", "Acquire and verify forensic evidence", ["dfir", "soc", "grc"],
      "Practise evidence intake, hashing, working-copy control and chain-of-custody records using supplied training files.",
      ["hash-integrity", "operator-linux-baseline"],
      {
        simple: "Digital evidence can be changed by accident. Investigators record where it came from, who handled it and whether its contents stayed consistent. A hash is a compact fingerprint useful for checking file integrity.",
        technical: "A cryptographic digest such as SHA-256 is computed over exact bytes. Matching digests strongly support that two byte sequences are identical, but they do not prove source authenticity or benignness. Acquisition methods must preserve metadata and follow the applicable authority and procedure.",
        professional: "Record case identifier, collector, date/time and timezone, source description, acquisition method, tool/version, source and destination hashes, storage location, access history and any deviations. Analyze a verified working copy and preserve the original.",
        advanced: "Distinguish file hashing from whole-device imaging, logical from physical acquisition, write-blocking, metadata preservation and volatile evidence. A digest only proves equality of compared byte streams; evidence integrity depends on the complete process."
      },
      ["Use the supplied synthetic evidence file only.", "Record its source, size, timestamp and custody entry.", "Compute SHA-256 and store the digest separately.", "Create a working copy, verify that its digest matches and analyze the copy.", "Alter a disposable copy and show that the digest changes."],
      { mode: "OFFLINE EVIDENCE PACK", topology: "A supplied file and separate evidence/working directories.", reset: "Restore the original sample from the ZIP; do not overwrite it.", boundary: "Do not acquire a real person's device or data without lawful authorization and an approved procedure." },
      ["Chain-of-custody form", "Source and working-copy hashes", "Tool and version record", "Evidence handling report"],
      ["Hashes match before analysis", "Original is preserved", "Custody entries are complete", "Explains what a hash does not prove"],
      "A matching SHA-256 digest most directly supports which conclusion?", ["The file is harmless", "The compared byte streams are very likely identical", "The file author is known", "The computer is uncompromised"], 1,
      "A matching digest strongly supports byte-for-byte integrity between the two checks. It does not establish provenance, intent or malware status."),
    module("web-app-mapping", "specialist", "Map a web application before testing it", ["pentest", "appsec", "vuln-management"],
      "Understand an application's routes, roles, trust boundaries, data flows and security controls before testing a weakness.",
      ["path-web-foundations", "security-basics"],
      {
        simple: "A web application is made of pages, endpoints, users, data stores and services. Before testing it, map what each part does and which users should be allowed to do what.",
        technical: "Inventory routes, methods, parameters, cookies, session transitions, API schemas, role boundaries, server components and data stores. Build an actor-resource-action matrix. Treat browser-side controls as usability features rather than trusted authorization boundaries.",
        professional: "Start with the written scope and test accounts. Browse each role, capture normal request/response pairs and document expected behavior. Map sensitive data and business-critical actions before attempting negative tests.",
        advanced: "Look for alternate endpoints, undocumented API operations, object-level authorization gaps, tenant boundaries, asynchronous workflows, cache layers and state transitions. Record coverage and blind spots; a route list is not proof every path was tested."
      },
      ["Start the local vulnerable web training target and read its scope page.", "Create a route inventory from the provided application map and normal browser use.", "Record one normal request for each role and sensitive action.", "Build an actor-resource-action authorization matrix.", "Identify the highest-risk trust boundaries and write test hypotheses."],
      { mode: "LOCAL WEB TARGET", topology: "The deliberately vulnerable training site binds to 127.0.0.1 only; a private lab container network is optional.", reset: "Stop the target and reset its local database using the lab reset command.", boundary: "Only test the supplied CyberQuest target. It must not be exposed on a public interface." },
      ["Route and API inventory", "Role matrix", "Selected request/response examples", "Test plan with scope"],
      ["Maps roles and resources", "Identifies server-side trust boundaries", "Records expected behavior before testing", "Does not test outside the lab"],
      "Why capture normal behavior before attempting negative security tests?", ["To avoid documenting scope", "To establish expected behavior for comparison", "To bypass authentication", "To assume every route is secure"], 1,
      "A normal baseline provides expected behavior, making unusual responses easier to identify and reducing false conclusions."),
    module("web-access-control-injection", "specialist", "Validate access control and input handling", ["pentest", "appsec"],
      "Use the local training application to understand object-level authorization failures, unsafe query construction and context-sensitive output handling.",
      ["web-app-mapping"],
      {
        simple: "Access control answers who can do what to which information. Input handling answers how an application treats data supplied by a user. A secure application checks permission on the server and treats input as data, never as trusted instructions.",
        technical: "IDOR/BOLA occurs when an identifier is accepted without verifying that the authenticated actor is authorized for that object. SQL injection occurs when untrusted input changes query structure. Cross-site scripting occurs when untrusted data is interpreted as executable browser content in an unsafe output context.",
        professional: "Use the dedicated local target and test accounts. Compare a permitted action with the same action using another account's object identifier. Inspect server-side query construction and output encoding. Keep test data synthetic and record only the minimum evidence needed.",
        advanced: "Evaluate authorization at every operation and object boundary, including nested objects and batch APIs. Prefer parameterized queries, context-aware output encoding, safe templating and server-side policy checks. Retest the corrected implementation with regression tests for both allowed and denied users."
      },
      ["Use the supplied demo accounts and identify the intended role permissions.", "Reproduce one object-access mismatch inside the local target using only seeded records.", "Inspect the vulnerable code path and explain the missing server-side check.", "Compare the vulnerable and fixed implementation.", "Add regression tests for the allowed role and the denied role."],
      { mode: "LOCAL INTENTIONALLY VULNERABLE APP", topology: "Loopback-only web service and synthetic SQLite records.", reset: "Run the lab reset script; it recreates only the training database.", boundary: "Do not reuse techniques against real accounts, public sites or data outside the package." },
      ["Reproduction steps against seeded data", "Root-cause explanation", "Fixed code comparison", "Regression tests"],
      ["Demonstrates only in-scope synthetic records", "Correctly explains server-side authorization or query flaw", "Shows a fixed implementation", "Retests both success and denial paths"],
      "What is the primary defense against SQL injection in database code?", ["Remove punctuation from the browser input", "Use parameterized queries so values remain separate from query structure", "Hide the endpoint name", "Trust the client-side validator"], 1,
      "Parameterized queries keep data separate from SQL instructions. Server-side validation complements this; client-side checks alone are not a security boundary."),
    module("web-remediation-verification", "specialist", "Turn a web finding into a verified fix", ["appsec", "pentest", "security-engineer", "vuln-management"],
      "Write a precise finding, recommend a maintainable remediation and verify it with negative and positive regression tests.",
      ["web-access-control-injection", "python-log-engineering"],
      {
        simple: "Finding a bug is only part of the job. A developer needs to know what happened, why it matters, how to fix it and how to prove that the fix works without breaking normal use.",
        technical: "A good finding states affected component and version, preconditions, minimal reproduction, observed result, expected result, security impact and evidence. Remediation should address the underlying trust or validation failure rather than hide the symptom.",
        professional: "Agree a severity rationale with asset context, give a specific fix, define acceptance criteria and retest in the corrected build. Preserve before/after evidence and document residual risk or compensating controls.",
        advanced: "Use threat-model traceability, secure coding standards, negative tests, fuzz/property tests where useful, dependency provenance and deployment verification. Distinguish code-level remediation from operational mitigations and confirm the fix reached the intended environment."
      },
      ["Select one finding from the local web target.", "Write a finding with condition, evidence, impact and limitation.", "Propose a root-cause fix and a temporary mitigation if needed.", "Implement the fixed code path and write a regression test.", "Retest the vulnerable case and ordinary business workflow."],
      { mode: "LOCAL WEB TARGET + SOURCE REVIEW", topology: "Vulnerable and fixed versions of the same training endpoint.", reset: "Restore the lab repository and test database from the supplied baseline.", boundary: "Do not publish exploit details for a real service without following responsible disclosure." },
      ["Professional finding", "Fix diff", "Regression tests", "Retest evidence", "Residual-risk note"],
      ["Finding is reproducible", "Impact is evidence-based", "Fix addresses root cause", "Positive and negative regression tests pass"],
      "What best demonstrates that a remediation is effective?", ["The vulnerable endpoint was renamed", "A regression test proves the unsafe case is denied and normal behavior still works", "The finding was removed from the report", "A scanner returned no output once"], 1,
      "A reliable retest covers the original unsafe case and legitimate behavior. Renaming or hiding an endpoint is not a security fix."),
    module("engineer-threat-model-asvs", "engineer", "Threat-model a system and verify security requirements", ["appsec", "security-engineer", "cloud", "grc"],
      "Model assets, actors, trust boundaries and abuse cases for a small application, then turn risks into testable requirements.",
      ["path-security-foundations", "path-web-foundations"],
      {
        simple: "Threat modelling is structured thinking about what must be protected, who might misuse a system, where trust changes and what could go wrong. It helps teams build the right protections before a weakness reaches production.",
        technical: "Document system context, data flows, actors, assets, entry points and trust boundaries. Use a consistent threat taxonomy such as STRIDE as a brainstorming aid, not a scoring oracle. Map each threat to a control, owner and verification method.",
        professional: "Run a short review with developers and operators. Prioritize by realistic attack path, data sensitivity, exposure and business consequence. Turn high-priority controls into requirements and acceptance tests; record accepted residual risk and ownership.",
        advanced: "Model identity federation, tenant isolation, asynchronous jobs, supply-chain dependencies, secrets, deployment pipelines and operational recovery. Revisit the model when architecture, data flows or trust assumptions change."
      },
      ["Choose a fictional application with login, profile and administrative workflows.", "Draw components, data flows, external actors and trust boundaries.", "List assets and abuse cases; identify where permissions or secrets cross boundaries.", "Prioritize threats and define control requirements with owners.", "Create tests that prove the highest-priority controls work."],
      { mode: "OFFLINE DESIGN LAB", topology: "A supplied application architecture brief and editable diagram template.", reset: "Start from the blank threat-model template; no system state is changed.", boundary: "Do not paste real secrets, private architecture or customer data into the exercise." },
      ["Data-flow diagram", "Asset and threat register", "Control-to-test traceability matrix", "Residual-risk decision"],
      ["Trust boundaries are explicit", "Controls are linked to realistic threats", "Requirements are testable", "Residual risk has an owner"],
      "What makes a security requirement useful to an engineering team?", ["It says 'make the system secure'", "It names a control and a way to verify it", "It has no owner", "It is written only after an incident"], 1,
      "A testable requirement states the expected control behavior and how to verify it. Vague statements cannot guide implementation or acceptance."),
    module("engineer-active-directory-audit", "engineer", "Audit a small Active Directory domain", ["pentest", "soc", "dfir", "security-engineer", "grc"],
      "Understand domain identity, DNS, Kerberos, groups and policy by auditing a disposable multi-machine Windows domain.",
      ["path-windows", "path-networking", "path-security-foundations"],
      {
        simple: "Active Directory is a directory service used by many Windows organizations to manage users, computers and access across a domain. The domain controller helps computers and users prove identity and receive policy.",
        technical: "A domain relies on DNS service discovery, directory objects and protocols such as LDAP and Kerberos. Group membership, delegation, service accounts, Group Policy and local administrator rights combine to determine effective access. A single setting rarely explains the whole trust relationship.",
        professional: "Build the lab from a clean, licensed Windows Server image and isolated virtual switch. Inventory domain controllers, clients, privileged groups, service accounts, policy links and authentication events. Validate every finding against actual object permissions and policy scope.",
        advanced: "Review delegation paths, service account lifecycle, privileged access tiers, replication health, time synchronization, certificate services where present and audit coverage. Treat a domain as a distributed identity control plane, not simply a list of users."
      },
      ["Build the domain using the dedicated setup guide and take snapshots of every VM.", "Inventory domain controllers, DNS records, users, groups and organizational units.", "Review privileged membership and Group Policy scope.", "Generate a known test login on the client and trace its events on the domain controller.", "Document risk, defensive changes, audit evidence and a tested recovery procedure."],
      { mode: "OPTIONAL WINDOWS VM LAB — NOT INCLUDED AS A LICENSED IMAGE", topology: "One Windows Server domain controller, one Windows client and optional member server on an isolated virtual switch.", reset: "Revert all VM snapshots together; restore the domain controller and clients as one consistent lab state.", boundary: "Use legally obtained installation media and licenses. Never bridge the training domain to a work or home network." },
      ["Domain topology diagram", "Identity and privileged-group inventory", "Group Policy review", "Correlated authentication timeline", "Hardening/retest report"],
      ["DNS and time dependencies are explained", "Privileged access is reviewed with evidence", "Test event is correlated across machines", "VM isolation and recovery are documented"],
      "Which service is essential for locating many Active Directory domain services?", ["DNS", "NTP alone", "A web proxy", "A printer spooler"], 0,
      "Active Directory clients use DNS records to discover domain controllers and services. Time synchronization is also important for Kerberos, but it does not replace service discovery."),
    module("engineer-cloud-identity", "engineer", "Review cloud identity and control-plane exposure", ["cloud", "security-engineer", "grc", "soc"],
      "Use an offline cloud-architecture scenario to evaluate identity, key management, logging, public exposure and recovery without needing a live cloud account.",
      ["path-security-foundations", "python-log-engineering"],
      {
        simple: "Cloud services are computers, storage and applications provided through a service platform. Security depends heavily on who can create, read, change or delete cloud resources and how their actions are recorded.",
        technical: "Separate identity plane, management/control plane and data plane. Evaluate role assignments, workload identities, secret storage, network exposure, audit logging, encryption configuration and backup/recovery. Understand shared responsibility: the provider and customer secure different layers.",
        professional: "Read the supplied fictional architecture and configuration exports. Identify public endpoints, over-privileged identities, untracked service credentials and missing logs. Recommend the smallest safe change and define a verification query or configuration test.",
        advanced: "Consider federation, conditional access, workload identity federation, policy-as-code, key rotation, resource hierarchy, cross-account trust, immutable audit storage and drift detection. Never infer security from a provider's brand or default setting."
      },
      ["Read the fictional architecture diagram and inventory all identities.", "Map each identity to actions and resources; flag unnecessary privilege.", "Review public exposure, secrets handling and logging exports.", "Prioritize controls using business context and attack paths.", "Write policy tests and a recovery/monitoring plan."],
      { mode: "OFFLINE CONFIGURATION REVIEW", topology: "Bundled fictional cloud inventory, policy JSON and audit records; no credentials or cloud account required.", reset: "Restore the original sample configuration files.", boundary: "Never upload provider credentials or real tenant exports to the lab." },
      ["Identity-to-permission matrix", "Exposure review", "Policy test cases", "Remediation plan", "Monitoring recommendations"],
      ["Separates control plane and data plane", "Identifies excessive permissions with evidence", "Explains shared responsibility", "Does not request or store real cloud secrets"],
      "What is the safest default for a workload identity?", ["Permanent owner-level access", "Only the permissions required for its documented task", "A shared human administrator password", "No audit logging"], 1,
      "Workload identities should receive least-privilege permissions scoped to the exact task and resource, with auditable and revocable credentials."),
    module("engineer-risk-remediation", "engineer", "Prioritize findings and govern remediation", ["grc", "vuln-management", "security-engineer", "cloud"],
      "Turn raw vulnerability and control findings into a transparent, owned and time-bound remediation plan.",
      ["path-security-foundations", "operator-services-logs"],
      {
        simple: "A vulnerability score is not the same as business risk. A weakness matters differently depending on what system it affects, whether it is exposed, what information it holds and whether a safe fix exists.",
        technical: "Combine asset criticality, exposure, exploit evidence, vulnerability severity, compensating controls, remediation effort and operational constraints. Keep source scores and business decisions distinct so reviewers can see how the priority was reached.",
        professional: "Deduplicate findings, assign owners, due dates and retest conditions. Exceptions need an accountable approver, compensating control, expiry date and review trigger. Track overdue and reopened items without hiding accepted risks.",
        advanced: "Measure remediation latency, recurrence, coverage and exposure reduction. Avoid vanity metrics such as raw patch counts without asset denominators. Model uncertainty and prevent a single composite score from concealing critical context."
      },
      ["Use the supplied fictional asset and finding register.", "Deduplicate affected assets and confirm product/version applicability.", "Enrich with criticality, exposure, exploit evidence and controls.", "Create a priority queue with named owners and deadlines.", "Define exception expiry, retest and escalation criteria."],
      { mode: "OFFLINE GOVERNANCE DATASET", topology: "Fictional asset register, finding list and remediation snapshots.", reset: "Restore original CSV/JSON inputs.", boundary: "Do not treat sample records as real vulnerability intelligence." },
      ["Prioritized remediation register", "Decision rationale", "Exception approval template", "Metrics definition and retest plan"],
      ["Priorities are explainable", "Owners and due dates are present", "Exceptions expire and have approval", "Retest verifies the actual remediation"],
      "Why should an exception have an expiry date?", ["To make it permanent", "To force periodic review as risk and business context change", "To avoid assigning an owner", "To replace remediation"], 1,
      "An expiry date prevents a temporary exception from silently becoming permanent. It creates a review point for new controls, exposure and remediation options."),
    module("expert-root-cause", "expert", "Reproduce a vulnerability and explain its root cause", ["pentest", "appsec", "security-engineer", "vuln-management"],
      "Reproduce a published issue only in a disposable, intentionally vulnerable copy, trace it to the code or configuration defect and validate a fix.",
      ["web-remediation-verification", "engineer-threat-model-asvs"],
      {
        simple: "A proof that something breaks is not yet an explanation. Root-cause analysis asks which design or implementation decision allowed the failure, and what change prevents the same class of problem.",
        technical: "Preserve the affected version, dependencies, configuration and reproduction conditions. Trace input, trust boundary, validation, authorization and sink. Identify the invariant that should have held and the exact path where it failed.",
        professional: "Select an advisory with a public patch and a safe reproducer. Use a local copy, record preconditions and expected/actual behavior, compare the patch, add a regression test and write a concise technical report.",
        advanced: "Distinguish trigger from root cause, account for compiler/runtime and dependency effects, test boundary conditions, identify defense-in-depth gaps and evaluate whether the patch introduces compatibility or operational regressions."
      },
      ["Choose a published issue with a patch and a reproducible local test case.", "Download only the required source or training fixture from a trusted source before going offline.", "Record version, build and configuration; reproduce only in the disposable copy.", "Trace the failure to a code/configuration invariant and inspect the fix.", "Write a regression test and a root-cause report with limitations."],
      { mode: "DISPOSABLE LOCAL SOURCE/VM LAB", topology: "Offline copy of a deliberately vulnerable sample or training commit; no public target.", reset: "Revert the source tree or restore the VM snapshot.", boundary: "Never reproduce a vulnerability against a live third-party system without explicit authorization." },
      ["Versioned reproduction notes", "Root-cause explanation", "Patch comparison", "Regression test", "Responsible technical write-up"],
      ["Reproduction is bounded and repeatable", "Cause is traced beyond symptoms", "Fix is tested", "The report states affected versions and uncertainty"],
      "What distinguishes root-cause analysis from a superficial workaround?", ["Changing the error message", "Identifying and correcting the underlying violated security invariant", "Hiding the vulnerable route", "Removing the test"], 1,
      "Root-cause work identifies the broken assumption or control and corrects it. Concealing a symptom does not remove the underlying vulnerability."),
    module("expert-reverse-engineering", "expert", "Reverse a harmless program you compiled yourself", ["dfir", "pentest", "security-engineer"],
      "Learn binary structure, calling conventions, control flow and debugger reasoning using small benign programs compiled for the lab.",
      ["path-computer-systems", "python-foundations"],
      {
        simple: "A compiled program is machine-readable instructions plus data and metadata. Reverse engineering studies a program when source code is unavailable or when you need to understand exactly what the compiled file does.",
        technical: "Begin with file format, architecture, symbols, imports, strings, sections and entry point. A disassembler translates machine instructions into assembly representation; a debugger observes registers, memory and control flow at runtime. Compiler optimization can make source-level structure less obvious.",
        professional: "Compile your own small C program with debug symbols, inspect metadata and strings, set breakpoints at known functions, follow control flow and compare the result with source. Keep a record of tool version and binary hash.",
        advanced: "Study ABI/calling conventions, stack frames, relocation, dynamic linking, position-independent code, exception handling and optimization. Distinguish static hypotheses from runtime observations and never infer malicious intent from a single string or import."
      },
      ["Read the sample C source and compile it using the supplied safe build instructions.", "Record architecture, file type and SHA-256 hash.", "Inspect symbols, imports and strings with an offline analysis tool if installed.", "Step through one function in a debugger and annotate relevant registers/stack values.", "Compare the disassembly with source and explain any compiler transformations."],
      { mode: "OFFLINE HARMLESS SAMPLE BINARY", topology: "A tiny program written and compiled by the learner; optional Ghidra/GDB installation.", reset: "Recompile from the clean source and remove generated artifacts.", boundary: "Do not execute unknown binaries on the host. Use harmless self-built samples and an isolated analysis VM." },
      ["Source and build flags", "Binary hash and file metadata", "Annotated disassembly", "Debugger observation log", "Source-to-instruction explanation"],
      ["Identifies architecture and format", "Explains observed instructions accurately", "Separates static analysis from runtime evidence", "Uses a harmless self-built binary"],
      "What is the main difference between a disassembler and a debugger?", ["A disassembler represents instructions statically; a debugger observes execution state", "They are both password managers", "A debugger only edits HTML", "A disassembler guarantees a program is safe"], 0,
      "Disassembly is a static representation of instructions. A debugger lets an analyst observe state while a program executes. Neither proves that a binary is safe."),
    module("expert-enterprise-capstone", "expert", "Complete an enterprise-style assessment and report", all,
      "Bring the learning together in a multi-system capstone: scope, inventory, test, investigate, prioritize, remediate and present a defensible report.",
      ["At least one Level 3 specialist module", "At least one Level 4 engineering module"],
      {
        simple: "A professional engagement is not a contest to run the most tools. It is a controlled process that answers a question for a system owner, protects the systems being tested and explains what should happen next.",
        technical: "The engagement combines scope and rules of engagement, asset discovery, architecture review, evidence capture, risk analysis, incident or vulnerability validation, remediation planning and retesting. Every conclusion must point to evidence and disclose the limits of coverage.",
        professional: "Maintain a working notebook, time-stamped evidence register, test matrix, finding log, risk rationale and executive summary. Separate confirmed findings from hypotheses. Include business impact only when the facts support it.",
        advanced: "Demonstrate reproducibility, chain of custody where relevant, threat-informed prioritization, communication to technical and non-technical stakeholders, and a retest that closes the feedback loop. Peer review should challenge assumptions and evidence quality."
      },
      ["Use the local Office Network range and supplied fictional incident data; write a precise scope before starting.", "Map the topology and assets, then select proportionate tests for the selected career.", "Collect raw evidence and maintain a finding/investigation ledger.", "Prioritize observations, recommend fixes and identify decisions requiring the owner.", "Retest fixed behavior and produce an executive summary plus technical appendix."],
      { mode: "LOCAL MULTI-CONTAINER RANGE + OFFLINE DATASETS", topology: "Analyst workstation, web target and internal records service on a private network; additional VM scenarios are optional and not assumed installed.", reset: "Use the lab reset command and restore all optional VM snapshots before each attempt.", boundary: "Use only CyberQuest lab assets, synthetic data and explicitly authorized systems." },
      ["Signed scope and rules of engagement", "Asset/topology map", "Evidence register", "Prioritized findings", "Remediation and retest record", "Executive report and technical appendix"],
      ["Scope is respected", "Evidence supports each claim", "Severity is justified", "Fixes are retested", "Unknowns and limitations are communicated", "Report is understandable to both technical and business readers"],
      "Which statement best describes a strong final assessment report?", ["It lists tools and commands without explaining results", "It links each finding to reproducible evidence, impact, remediation and retest status", "It claims all systems are secure because no issue was found", "It omits scope and limitations"], 1,
      "A professional report is evidence-led, scoped, actionable and honest about limitations. Tool names alone do not demonstrate a useful security outcome.")
  ];

  const careerRoutes = {
    soc: ["operator-linux-baseline", "operator-services-logs", "network-packet-evidence", "python-log-engineering", "defender-detection-engineering", "defender-incident-timeline", "operator-ssh-hardening", "engineer-active-directory-audit", "engineer-cloud-identity", "expert-enterprise-capstone"],
    pentest: ["operator-linux-baseline", "operator-identities-permissions", "operator-services-logs", "network-packet-evidence", "network-service-verification", "web-app-mapping", "web-access-control-injection", "web-remediation-verification", "engineer-active-directory-audit", "expert-root-cause", "expert-reverse-engineering", "expert-enterprise-capstone"],
    dfir: ["operator-linux-baseline", "operator-services-logs", "network-packet-evidence", "python-log-engineering", "defender-incident-timeline", "dfir-evidence-acquisition", "engineer-active-directory-audit", "expert-reverse-engineering", "expert-enterprise-capstone"],
    appsec: ["operator-linux-baseline", "network-packet-evidence", "python-log-engineering", "web-app-mapping", "web-access-control-injection", "web-remediation-verification", "engineer-threat-model-asvs", "expert-root-cause", "expert-enterprise-capstone"],
    cloud: ["operator-linux-baseline", "operator-services-logs", "network-packet-evidence", "python-log-engineering", "operator-ssh-hardening", "engineer-threat-model-asvs", "engineer-cloud-identity", "engineer-risk-remediation", "expert-enterprise-capstone"],
    grc: ["operator-linux-baseline", "python-log-engineering", "defender-incident-timeline", "dfir-evidence-acquisition", "engineer-threat-model-asvs", "engineer-cloud-identity", "engineer-risk-remediation", "expert-enterprise-capstone"],
    "security-engineer": ["operator-linux-baseline", "operator-identities-permissions", "operator-services-logs", "operator-ssh-hardening", "network-packet-evidence", "python-log-engineering", "defender-detection-engineering", "web-remediation-verification", "engineer-threat-model-asvs", "engineer-active-directory-audit", "engineer-cloud-identity", "engineer-risk-remediation", "expert-root-cause", "expert-reverse-engineering", "expert-enterprise-capstone"],
    "vuln-management": ["operator-linux-baseline", "operator-services-logs", "network-service-verification", "python-log-engineering", "web-app-mapping", "web-remediation-verification", "engineer-risk-remediation", "expert-root-cause", "expert-enterprise-capstone"]
  };

  const offlineResourceFiles = {
    soc: "./career-resource-packs/soc-analyst.md",
    pentest: "./career-resource-packs/penetration-tester.md",
    dfir: "./career-resource-packs/dfir.md",
    appsec: "./career-resource-packs/application-security.md",
    cloud: "./career-resource-packs/cloud-security.md",
    grc: "./career-resource-packs/grc.md",
    "security-engineer": "./career-resource-packs/security-engineering.md",
    "vuln-management": "./career-resource-packs/vulnerability-management.md"
  };

  global.CYBERQUEST_EXPERT_TRACK = { version: 2, levels, modules, careerRoutes, offlineResourceFiles };
})(window);
