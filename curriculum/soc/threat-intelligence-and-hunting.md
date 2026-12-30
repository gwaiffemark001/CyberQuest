# SOC Analyst: threat intelligence, MITRE ATT&CK and hypothesis-driven hunting

**Execution boundary:** queries run against CyberQuest lab logs, your own endpoint telemetry or specifically authorised datasets. Do not upload private customer indicators to public services without approval.

## Learning outcomes

Evaluate IOC quality and confidence, use MITRE ATT&CK to describe observed behaviour, form a hunt hypothesis, choose data sources, query evidence and record limitations.

## Technical model

Threat intelligence is information about threats that has context, source, confidence, relevance and an expiry/validity window. An IP address may be a cloud host, a shared proxy, a scanner or a compromised system. An indicator without context can create false positives.

MITRE ATT&CK is a knowledge base for describing adversary tactics and techniques. A technique mapping helps organise investigation and detection, but a mapped technique is not proof that an attacker used it. ATT&CK's detection analytics and data components can help identify telemetry needed to support a hypothesis.

Threat hunting is hypothesis-driven. The analyst states a possible behaviour, identifies data sources, creates a query, reviews positive/negative results, pivots and updates the hypothesis. A hunt with no hits may mean the behaviour did not occur, the data was not collected, parsing failed, the query was wrong or retention expired.

## Lesson 1 — IOC enrichment and confidence

### Command walkthrough — inspect a lab indicator file

~~~bash
file evidence/iocs.txt
sha256sum evidence/iocs.txt
sed -n '1,30p' evidence/iocs.txt
~~~

The file and indicators in this example must come from the synthetic lab dataset. Record indicator type, first/last seen, source, confidence, context, expiry and whether it is safe to share. Do not treat an IP alone as malicious.

### Guided practical

Create an IOC table from lab data with value, type, source, confidence, context, first-seen, last-seen, expiry and action. Mark unknown values clearly.

## Lesson 2 — ATT&CK mapping and data sources

For a lab event, map the observed behaviour to a relevant tactic/technique only after confirming the behaviour. Record the exact evidence and the data source required to support the mapping. For example, process execution may require Sysmon or Linux audit/process telemetry; network communication may require flow/PCAP/Zeek; authentication may require OS/identity-provider logs.

### Guided practical

Take one controlled event from the Pentest path and construct:
1. observed fact;
2. initial hypothesis;
3. candidate ATT&CK technique;
4. supporting data source;
5. query/pivot;
6. confidence and alternative explanations.

## Lesson 3 — Build a hunt

### Independent task

Create a hunt for a sequence such as failed logins followed by a successful login and a new process on the same lab endpoint. Use Wazuh or the native logs available. Identify fields, time window, join logic, deduplication and known gaps.

### Defensive connection

Penetration-testing events provide known ground truth for validating a hunt. A good test asks whether the SOC can see the event, connect it to an identity and endpoint, and distinguish it from normal activity. The SOC should not claim a detection works merely because a rule parses.

### Evidence and cleanup

Record the hypothesis, data sources, query, result, number of events, false-positive review and limitations. Keep indicator files from approved training datasets only.
