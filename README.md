# CyberQuest — Professional Cybersecurity Academy

CyberQuest is an offline-first cybersecurity academy built around **one shared foundation and two specialist job-role paths**:

1. **Core Operator Skills** — the common computer, operating-system, networking, web and scripting skills required by both careers.
2. **Penetration Tester** — authorized assessment, Kali tooling, network/service enumeration, web testing, credential auditing, Linux/AD/wireless assessment and professional reporting.
3. **SOC Analyst** — alert triage, Linux/Windows telemetry, SIEM, network monitoring, IDS, threat hunting, detection engineering, forensics, vulnerability management and incident response.
4. **Purple-Team Integration** — an applied capstone unlocked after both career paths.

The previous eight-career chooser is no longer loaded by the application and is not the learner's journey. The main entry point, navigation and curriculum data now use the replacement Professional Academy.

## Start here

Read [LEARNER_HANDBOOK.md](./LEARNER_HANDBOOK.md), then run CyberQuest from the extracted repository folder:

**Kali / Ubuntu**
\`\`\`bash
python3 launch_cyberquest.py
\`\`\`

**Windows**
\`\`\`powershell
py launch_cyberquest.py --web-only
\`\`\`

Open http://127.0.0.1:8000/ if the browser does not open automatically. The learning interface and curriculum are local files. On Linux, the launcher can also start the optional authenticated sidecar used by the existing lab runtime; browser-based lessons do not require it.

## New curriculum at a glance

| Stage | Modules | Focus |
|---|---:|---|
| Core Operator Skills | 8 | Security practice, Linux/Kali, SSH, Windows/AD, networking, web, Python and Bash |
| Penetration Tester | 15 | Authorized assessment through client reporting and retest |
| SOC Analyst | 11 | SOC operations through incident response and detection |
| Purple-Team Integration | 1 | Controlled exercise, telemetry, detection improvement and retest |

The academy includes **35 modules and 70 lessons**. Every lesson has a conceptual explanation, a deeper technical explanation, a step-by-step workflow, commands with option explanations and expected results, a practical task, a defensive/real-world connection and a knowledge check. Each module ends with a checkpoint and a short evidence note.

Progression is deliberate:

**Path → Module → Lesson → Run/review the command → Practical task → Lesson check → Module checkpoint → Evidence note → Next module**

A later lesson stays locked until the previous lesson has been completed. A later module stays locked until the previous module checkpoint passes. The specialist paths stay locked until Core Operator Skills is complete. Purple-Team Integration stays locked until both careers are complete.

## Authentic practice and execution boundaries

CyberQuest distinguishes the following environments:

- **Kali native terminal:** real commands run on the current Kali host under the current account's permissions. They are not automatically sandboxed. Use a normal account and a dedicated practice directory.
- **Local Web Security Lab:** an executable local Python/SQLite application with deliberately vulnerable and fixed comparison routes. It binds to loopback and contains synthetic records.
- **Office Network and Blue-team Incident ranges:** fixed local container ranges with real analyst tools. Follow the range-specific README and isolation requirements.
- **Windows / Active Directory:** real Windows Server and Windows client virtual machines provisioned from learner-supplied licensed/evaluation media on an isolated libvirt network. These are not browser emulators.
- **Professional evidence case:** prepared logs, JSONL, inventory files and packet captures. The case data is synthetic training evidence, not a live incident.

A command card states where its command executes, explains each option, shows what result to expect and records the safety boundary. The browser does not silently execute copied commands.

See [LAB_EXECUTION_GUIDE.md](./LAB_EXECUTION_GUIDE.md) and the lab-specific READMEs in labs/.

## Learning design

The replacement interface is intentionally smaller and more structured than the old career catalogue. Learners complete shared foundations once, then specialise in one or both job roles. Each lesson follows the same pattern so it is clear when to read, run commands, practise, answer the check and progress.

The curriculum covers job-ready workflows rather than only tool names. Assessment emphasises scope, technical reasoning, evidence preservation, validated findings, telemetry, detection quality, safe remediation and retesting.

## Local progress and privacy

Lesson completions, knowledge-check answers and evidence notes are stored in this browser on this device under a new Professional Academy progress key. Previous eight-career progress is not imported into the replacement journey. Use **Progress & portfolio → Export progress JSON** to keep a backup. This progress file is separate from GitHub and is not uploaded automatically.

## Development and tests

Node.js is required for repository tests, not for opening the browser learning interface. From the repository root:

\`\`\`bash
npm ci
npm run check:js
npm run check:python
npm test
\`\`\`

Browser tests:

\`\`\`bash
npm run test:browser
\`\`\`

The optional local lab requirements are described in LAB_EXECUTION_GUIDE.md. Kali is appropriate for native security tooling. Ubuntu is used by the supplied Windows AD libvirt guide; you do not need to move the entire project to Ubuntu for normal learning.

## Important boundaries

Only test systems you own or have explicit written permission to assess. Use the supplied loopback and isolated ranges. Never substitute a public/company/school target into a lab command. Do not use real credentials or customer evidence in the training datasets. Never bridge the private AD domain controller to a home, work or school network.


## Real isolated Bash terminal

On Linux, start CyberQuest with the normal launcher (do not use `--web-only` when you need the sidecar):

```bash
python3 launch_cyberquest.py
```

The launcher starts the local web app and the authenticated Linux sidecar when the host supports it. It stores the private sidecar token at:

```text
~/.config/cyberquest/sidecar-token.txt
```

In **Labs & real machines → Open a genuine Bash terminal**, enter the local sidecar address `http://127.0.0.1:8765` and the token. The app checks host capabilities before enabling Bubblewrap or analyst-container sessions. The token is held in page memory only; the app does not save it in local storage. Never send it to anyone, add it to Git or include it in a screenshot.

The Bubblewrap session is a real Bash PTY with no network and no personal host-folder mounts. Analyst-container sessions are available only for the two fixed ranges, after the selected range is running. Sessions expire after 30 minutes. Use Stop/Reset/Disconnect controls and stop/reset the range when finished. On Windows or macOS, the browser courses remain available; the Linux sidecar terminal requires a supported Linux host.


## Linux Command Gym — 122 progressive drills

The replacement academy retains the progressive Linux command challenge catalogue as a separate practice area. It starts with navigation and file-reading tasks, then moves into searching, pipelines, permissions, users, processes, services and evidence workflows. Each challenge includes an objective, a safe in-memory practice workspace, hints, a suggested solution, and option explanations where applicable. Completion is saved separately from the career module checkpoints.

The simulator does **not** run commands on your Kali host and does not access the network. It provides a fictional Linux filesystem so you can practise command syntax safely. When you are ready to repeat a suitable command in a real environment, use the genuine isolated Bash terminal in **Labs & real machines** and follow the command's stated boundary.
