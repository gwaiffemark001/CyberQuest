# Penetration Tester / Security Assessor — Offline Career Pack

> Original offline curriculum. Every assessment exercise is restricted to CyberQuest's local targets or systems for which you have explicit written authorization.

## Purpose of the role
A penetration tester performs an authorized, scoped assessment and reports weaknesses in a way that lets an owner make a risk decision and fix the problem. Tool output is evidence to interpret, not a result by itself. A professional test protects service availability, privacy and the client's data.

## Complete learning sequence

### 1. Engagement discipline
Define written authorization, exact in-scope assets, excluded assets, test window, permitted methods, rate limits, data handling, emergency contacts and stop conditions. Keep a copy of scope beside the lab notes. A hostname or an IP address is not permission to test it.

### 2. Build technical foundations
Learn Linux and Windows administration, TCP/IP, DNS, routing, HTTP, authentication, filesystems, processes and scripting. Understand what a service does before testing it. Learn how to read normal protocol behavior so unusual results are not misinterpreted.

### 3. Enumerate and validate
Use approved target inventories and controlled discovery. Record target, vantage point, protocol, port, observation, evidence and uncertainty. An open port does not prove a vulnerability; filtered and UDP-silent results are inconclusive. Compare remote observations with service configuration where possible.

### 4. Assess applications and infrastructure
Map roles, routes, services, trust boundaries and data flows. Test authorization, input handling and configuration using only supplied lab accounts and targets. Keep proof minimal and avoid unnecessary access to data. Confirm whether a weakness is reachable and what preconditions apply.

### 5. Report and retest
Describe preconditions, concise reproduction, evidence, impact, root cause, remediation and retest. Separate confirmed findings from hypotheses. Close the loop by verifying the fix and noting residual risk. A useful report can be acted on by a developer or system owner who did not perform the test.

## Offline practical assignments
- [ ] Compare simulated network observations with service configuration on a private training target.
- [ ] Map a web application's routes and actor/resource/action matrix.
- [ ] Use the local vulnerable web target to study seeded SQL query and object-access flaws; compare with fixed examples.
- [ ] Complete the multi-container Office Network capstone and produce a scoped technical report.
- [ ] Create an evidence register, rules-of-engagement template and retest record.

## Tools and responsible use
The package includes a safe command simulator and optional real isolated Linux Bash on compatible Linux hosts. Nmap, Burp Suite Community, Wireshark and Metasploit are optional external tools; install only from official sources and use only inside isolated targets. The Compose lab starts only a packaged allow-listed topology. Do not scan public addresses or substitute arbitrary IPs into a training scope.

## Portfolio evidence
Rules of engagement; asset and service inventory; test notebook; three high-quality findings; remediation/retest record; and an executive summary plus technical appendix.

## Included CyberQuest materials
Study Expert Track modules `network-service-verification`, `web-app-mapping`, `web-access-control-injection`, `web-remediation-verification`, `engineer-active-directory-audit`, `expert-root-cause` and `expert-enterprise-capstone`. The offline library includes OWASP prevention guides. External HTB and PortSwigger links are optional and require internet access.

## Study method
For each test, record the question, exact in-scope target, normal behavior, method, evidence, interpretation, uncertainty and safe next step. Never copy a tool command without understanding its options and target. Do the exercise before opening hints.


## Detailed specialist curriculum

### A. Rules of engagement and scope

Before touching a target, define the owner, written permission, exact hosts or application, allowed test window, excluded systems, permitted test intensity, test accounts, data handling, stop condition and emergency contact. A name, IP address or publicly reachable service is not authorization. Store scope in the lab notebook and check every activity against it.

### B. Build an asset and service picture

Start with a known lab inventory. Identify network segments, hosts, services, application entry points, authentication boundaries and data stores. Record vantage point, protocol, port, observation and uncertainty. A TCP open result shows a listener responded at the time of the check; it does not prove a vulnerability. UDP silence is inconclusive. Confirm versions and configuration with authorized sources whenever possible.

### C. Assess applications and identity boundaries

Map each route, method, parameter, role and object. Build an actor-resource-action matrix. Verify both permitted and denied behavior using supplied lab identities. For input handling, understand the data type and context before testing. Compare vulnerable behavior with parameterized queries, server-side authorization and context-appropriate output encoding. Use minimal proof; do not dump unnecessary records or attempt destructive actions.

### D. Infrastructure reasoning

Understand how services, accounts, permissions, configuration and network paths interact. Study privilege boundaries and misconfiguration patterns in intentionally vulnerable targets. The aim is to explain root cause and impact—not to run a long list of commands. Advanced Windows/AD labs require an isolated domain configured on the learner's machine; until then, use the offline AD audit lessons and synthetic topology exercises.

### E. Report and retest

A finding should include title, affected asset, preconditions, concise reproduction, evidence, impact, root cause, severity rationale, remediation and retest result. State what was not tested. Separate verified findings from hypotheses. Include an executive summary and a technical appendix.

## Practical lab sequence

| Lab | Task | Evidence |
|---|---|---|
| Scope review | Define allowed targets and exclusions for Office Network | Signed-off lab scope record |
| Service validation | Compare service observations with the supplied topology | Asset/service inventory |
| Web mapping | Map routes and object access on local web lab | Route and role matrix |
| Input handling | Compare `/lab/sql` and `/fixed/sql` | Request/response and code comparison |
| Object authorization | Compare vulnerable and fixed profile paths | Allow/deny matrix and limitation note |
| Internal topology | Inspect only fixed Compose service aliases | Network diagram and transcript |
| Final assessment | Combine the above into a report | Executive summary, findings, retest |

## Competency rubric

A strong tester can show authorization and scope, explain each tool argument, retain minimal reproducible evidence, distinguish an observation from a confirmed issue, explain exploit preconditions and business impact, recommend a root-cause fix, and verify the fix. Tool output by itself does not qualify as a finding.

## Offline references already in the project

Use the networking, Linux, web foundations, application security, Python and Expert Track modules `network-service-verification`, `web-app-mapping`, `web-access-control-injection`, `web-remediation-verification`, `engineer-active-directory-audit` and `expert-enterprise-capstone`. Optional tools such as Nmap, Wireshark and Burp Suite must be obtained from their official sources and used only against the local packaged target or another explicitly authorized system.


## Professional testing workflow and reporting

Use the [professional toolkit](../PROFESSIONAL_TOOLKIT.md) to distinguish Nmap and curl tools actually included in the analyst workstation from optional tools such as Burp Suite, OWASP ZAP, ffuf and sqlmap. Practise only against the local CyberQuest web-security target and the fixed internal range aliases. Begin with authorization and rules of engagement, record target scope, reproduce a single issue, capture minimal request/response evidence, explain preconditions and impact, recommend a root-cause fix, add a regression test and retest. Use the [security finding template](../labs/professional-workflows/report-templates/security-finding.md). A scanner result or open port alone is not a confirmed vulnerability.
