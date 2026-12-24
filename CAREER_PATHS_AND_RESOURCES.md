# Career paths, shared foundations and specialist study

CyberQuest is organised around a shared foundation followed by a chosen specialist route. A learner should not feel required to study every specialist subject before choosing a direction.

## The learning journey

### Stage 1 — Common foundations for every career

Complete the common foundation sequence first. It is designed to build the vocabulary and mental models used across information security roles.

| Order | Foundation module | Why it comes before specialization |
|---:|---|---|
| 1 | Computers and computer systems | Understand hardware, operating systems, programs, files, users, processes and permissions. |
| 2 | Linux and command line | Learn how to navigate and inspect a system safely. Start with the browser simulator; real Bash is optional and has a separate guide. |
| 3 | Windows | Understand the operating system used in many business environments, including accounts, services, PowerShell and event logs. |
| 4 | Networking | Understand IP addresses, DNS, ports, protocols, routing and packet flow. |
| 5 | Web foundations | Understand browsers, HTTP, APIs, sessions, databases and server-side applications before studying web vulnerabilities. |
| 6 | Security basics | Learn confidentiality, integrity, availability, authentication, authorization, risk, controls and responsible use. |
| 7 | Python foundations | Learn the basic programming ideas used for repeatable analysis and automation. Python is useful in many roles but is not a requirement for every entry-level job. |
| 8 | Python file practice | Work with text, CSV, JSON and fictional log files to build practical confidence. |

The in-app foundation sequence contains 12 module checkpoints because some subjects are split into introductory and more detailed modules. The table above groups those checkpoints into understandable study areas. Your progress remains saved if you later choose a different career.

### Stage 2 — Compare and choose a career

Open **Choose a career** in the CyberQuest sidebar. Each career card explains the work, who may enjoy it, skills to develop and common challenges. Choose one route to create your specialist workspace.

### Stage 3 — Focused specialist workspace

The workspace combines the shared foundations with only the specialist modules assigned to that career. The specialist area provides a plain-language role overview, skill areas, tool introductions, a staged practice roadmap, portfolio projects and a dedicated resource collection.

### Stage 4 — Build evidence and broaden later

Complete the projects and keep the outputs: investigation notes, diagrams, reports, code, test results or configuration evidence. When you are ready, choose another career. The common foundations and previously completed lessons remain available.

## The eight available specialist routes

| Career | Main question the role answers | Main work themes |
|---|---|---|
| SOC / Security Operations Analyst | Is something suspicious happening, and what should we investigate or contain? | Monitoring, alert triage, log analysis, detection, incident handling and clear escalation. |
| Penetration Tester / Authorized Security Assessor | Can an in-scope system be made to fail in a way that creates a real security impact? | Scope, reconnaissance, safe testing, evidence, vulnerability validation and professional reporting. |
| Digital Forensics & Incident Response | What happened, what evidence supports it, and what can we responsibly conclude? | Evidence preservation, hashes, artefacts, timelines, investigation and defensible reporting. |
| Application Security Engineer | How can software be designed, built and tested to resist abuse? | Secure design, code review, threat modelling, web/API testing and remediation. |
| Cloud Security Engineer | Are cloud identities, resources, networks and workloads configured and monitored safely? | IAM, cloud configuration, logs, workload protection, infrastructure as code and governance. |
| Governance, Risk & Compliance Analyst | How does an organization understand, manage and demonstrate control of cybersecurity risk? | Risk registers, policies, control mapping, audit evidence, awareness and improvement plans. |
| Security Engineer | How do we build and maintain technical safeguards across systems and infrastructure? | Hardening, identity, endpoint/network controls, automation, architecture and operations. |
| Vulnerability Management Analyst | Which weaknesses should be fixed first, by whom, and how will we verify the fix? | Asset inventory, CVE validation, severity/context, prioritization, remediation tracking and retesting. |

## How to study a career route

For each selected career, follow the same repeatable process:

1. **Read the role overview.** Make sure you understand what the person is responsible for and what decisions they make.
2. **Check the prerequisites.** Revisit a shared foundation if a specialist lesson uses a word or process you do not understand.
3. **Learn the tool's purpose first.** The career workspace explains what each listed tool does, how to make a safe first attempt and what not to do.
4. **Use the linked resource in the recommended order.** Start with the beginner material. Do not jump straight to advanced labs, expensive subscriptions or certification exams.
5. **Complete the CyberQuest practice stages.** Each stage describes a task and the evidence or work product you should create.
6. **Build the portfolio projects.** Keep your scope, method, evidence, reasoning, mistakes, fixes and final output. Remove secrets and personal information before sharing work publicly.
7. **Review and explain.** Try to teach the concept in your own words and state where your evidence is incomplete.

## Cost and resource guidance

Resource cards describe access as free, partly free, paid or requiring a local setup. A free documentation site may still refer to a paid commercial service. A free trial can expire. Cloud labs can incur charges. Always check the provider's current conditions before creating an account, entering payment details or starting a resource-intensive lab.

CyberQuest's own static lessons, glossary, command simulator, supplied sample datasets and progress tracking can work offline once the app has been cached. External resources require internet access. Real isolated Bash requires a compatible Linux host and local sidecar; see the Bash section in [`LEARNER_HANDBOOK.md`](./LEARNER_HANDBOOK.md).

## Standards and role frameworks

- [NIST NICE Framework](https://www.nist.gov/itl/applied-cybersecurity/nice/nice-framework-resource-center/occupations-jobs-and-work-roles) — use it to compare tasks, knowledge and skills associated with cybersecurity work roles. Job titles vary between employers, so compare responsibilities rather than titles alone.
- [NIST Cybersecurity Framework 2.0](https://www.nist.gov/publications/nist-cybersecurity-framework-csf-20) — a high-level structure for understanding and communicating cybersecurity outcomes.
- [CIS Critical Security Controls v8.1](https://www.cisecurity.org/controls/v8-1) — a prioritized set of safeguards used to improve organizational security.
- [MITRE ATT&CK](https://attack.mitre.org/resources/) — a common language for describing adversary tactics and techniques. It supports investigation and detection but does not, by itself, prove an incident occurred.
- [NIST Incident Response](https://csrc.nist.gov/Projects/incident-response) — guidance for understanding incident response as part of cybersecurity risk management.

## Career data is extensible

The current app's career cards, module associations, role tasks, tools, practice stages, projects and external resources are held as data in [`career-paths.js`](./career-paths.js). A future contributor can add a career by adding a new career record and mapping it to existing module IDs, or by adding specialist learning modules to `academy-curriculum.js` and mapping those IDs to the role. Do not duplicate foundation modules into every career. Reuse their IDs so improvements and progress remain shared.

Each career record should include at minimum:

- Role name, level, family and a plain-language summary.
- Typical responsibilities, fit indicators and challenges.
- Skills and tools, with first-use explanations and safety guidance.
- Valid module IDs for specialist study.
- At least five sequenced practice activities with evidence outputs.
- At least five portfolio project ideas with deliverables that can be demonstrated without using real third-party targets or data.
- Curated resources with title, provider, URL, access conditions, intended level, purpose and instructions for using the resource.

Keep resource descriptions original. Link to official documentation or original training providers. Never copy proprietary course lessons or solutions.

## Professional tools and portfolio work

After reviewing the eight career routes, use `PROFESSIONAL_TOOLKIT.md` to distinguish tools included in the analyst workstation from optional tools that require separate installation. `labs/professional-workflows/role-to-tool-matrix.md` maps each career to typical tasks, tools and expected work products. The SOC/DFIR, network and vulnerability workflows use synthetic evidence and real Linux utilities; cloud reviews remain design/synthetic exercises until an approved cloud tenant exists.

Use `PROFESSIONAL_PORTFOLIO_GUIDE.md` to turn finished labs into sanitized work samples. Each portfolio item should show authorization/scope, reproducible method, evidence references, limitations, risk reasoning, remediation and retest—not just a tool name or screenshot.
