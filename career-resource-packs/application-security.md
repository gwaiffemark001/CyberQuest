# Application Security Engineer — Offline Career Pack

> Original offline curriculum. Run vulnerable examples only on the local CyberQuest target or an authorized disposable application.

## Purpose of the role
Application security engineers help teams design, build, test and maintain software that resists misuse. Their work spans architecture, secure coding, testing, remediation and verification.

## Complete learning sequence

### 1. Understand the application stack
Learn browser behavior, HTML, JavaScript, HTTP, cookies, sessions, APIs, databases, server frameworks, identity and deployment. Map how untrusted input crosses components. Understand which checks happen in the browser and which must happen on the server.

### 2. Learn vulnerability root causes
Study broken access control, injection, XSS, CSRF, SSRF, file handling, deserialization, authentication, session and business-logic failures. Understand why the bug occurs, not just the payload shape. A vulnerability is a broken assumption or control in a particular context.

### 3. Make secure design decisions
Threat-model assets, actors, trust boundaries, abuse cases, secrets, dependencies and recovery. Turn threats into requirements with testable acceptance criteria and owners. Prefer secure defaults and reduce the number of places where sensitive decisions are made.

### 4. Build security into development
Use parameterized queries, context-aware output encoding, safe APIs, server-side authorization, secrets management, dependency control, code review and security tests. Client-side validation improves usability but is not an authorization or trust boundary.

### 5. Verify and improve
Write regression tests, compare vulnerable/fixed behavior, review deployment configuration and measure whether controls remain effective as the application changes. Retest the original failure and ordinary business functionality.

## Offline practical assignments
- [ ] Map a local web application's roles, routes and sensitive actions.
- [ ] Reproduce a seeded local access-control or SQL query flaw and trace the source-code root cause.
- [ ] Compare vulnerable and fixed handlers and write regression tests for allowed and denied behavior.
- [ ] Produce a threat model and control-to-test matrix for a small fictional application.
- [ ] Write a security finding that a developer can reproduce and fix without needing to guess.

## Tools and responsible use
Use browser developer tools, the local CyberQuest web target and source comparisons first. Optional tools include OWASP ZAP, Burp Suite Community, Semgrep and dependency scanners. Tool results need manual triage and should be run on code and targets you own or are authorized to assess.

## Portfolio evidence
Data-flow diagram; threat model; secure coding examples; regression-test suite; dependency review; and a remediation report with before/after evidence.

## Included CyberQuest materials
The bundled offline library includes OWASP Cheat Sheets for Authentication, Authorization, XSS Prevention, SQL Injection Prevention, File Upload, SSRF Prevention, Threat Modeling and Logging. Use Expert Track modules `web-app-mapping`, `web-access-control-injection`, `web-remediation-verification`, `engineer-threat-model-asvs` and `expert-root-cause`.

## Study method
For each vulnerability, write the root cause, affected trust boundary, preconditions, reproducible evidence, impact, exact fix and regression test. Compare the vulnerable and fixed source side by side.


## Detailed specialist curriculum

### A. Understand the application before its bugs

Trace a request from browser to web server, application handler, identity/session middleware, database or external service, then back to the response. Identify trust boundaries and where validation, authentication, authorization and output encoding occur. Learn the difference between client-side convenience checks and server-side security controls.

### B. Model threats and requirements

Describe assets, actors, entry points, data flows, trust boundaries and security assumptions. For each important operation ask: who is the actor, what resource is being accessed, what action is requested, what policy decides, and what evidence proves the decision? Convert risks into testable security requirements.

### C. Core vulnerability classes

Study injection as a failure to separate data from instructions; access-control weaknesses as missing or incorrect server-side decisions; XSS as untrusted data entering an executable browser context; CSRF as a request authorization problem; SSRF as a server making an unintended request; path traversal as unsafe path resolution; insecure deserialization as trusting structured input; and information disclosure as returning details beyond the intended audience. Learn preconditions and mitigations, not just names.

### D. Secure design and implementation

Prefer parameterized queries, server-side authorization checks on every object/action, context-aware output encoding, safe templating, CSRF protections, strict allow-list validation where suitable, safe file handling, controlled outbound requests, non-verbose public errors, secure session management and least-privilege service identities. Add negative tests as well as happy-path tests.

### E. Verification and release

Combine code review, static analysis, dependency review, dynamic testing and manual business-logic testing. Document tool limitations and false positives. A fix is not verified until a regression test demonstrates the vulnerable behavior is blocked without breaking legitimate use.

## Local workshop: required evidence

1. Open `labs/web-security-lab/README.md` and run the lab on loopback or through the internal Compose range.
2. Compare `/lab/sql` with `/fixed/sql`; retain the request, returned synthetic rows and source-code difference.
3. Compare `/lab/profile` with `/fixed/profile`; the vulnerable route omits ownership checks, while the protected route obtains the actor from a server-issued expiring session and checks the record owner. Log in with the local training student/admin accounts in `labs/web-security-lab/README.md`; changing an `actor` query parameter must not change the authenticated identity.
4. Compare the sandboxed reflection route with the escaped route; explain why this is a safe context demonstration and not an unrestricted XSS payload runner.
5. Compare debug output with the fixed generic response.
6. Write a finding and a regression test for each behavior.

## Competency rubric

A strong AppSec practitioner can explain how the bug arises in source code, identify the correct security boundary, create a test that fails before the fix and passes after it, discuss residual risks, and communicate a fix developers can implement.

## Offline references already in the project

Use local OWASP materials in `offline-library/`, the web foundations and appsec modules, and Expert modules `web-app-mapping`, `web-access-control-injection`, `web-remediation-verification` and `engineer-threat-model-asvs`. PortSwigger Web Security Academy and OWASP ASVS are useful further references, but external sites are supplementary; the bundled app and local exercises are the offline core.


## Professional AppSec workflow and deliverables

Use the local vulnerable/fixed web-security lab to compare SQL injection, object-level authorization, output encoding and session handling. Use the [professional toolkit](../PROFESSIONAL_TOOLKIT.md) to separate bundled Git/Python tools from optional Semgrep, Gitleaks, Trivy, OWASP ZAP and Burp Suite. Those optional products are not installed or connected by default. For each issue, preserve a minimal request/response, explain the code-level root cause, produce a fix, add a regression test and demonstrate the corrected result. Use the [security finding template](../labs/professional-workflows/report-templates/security-finding.md) and include a sanitized code-review artifact in the portfolio.
