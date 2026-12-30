# CyberQuest lesson and assessment standard

Every module is written for an inexperienced learner who may not yet know the terminology. Each module has three ordered lesson sections, and every lesson must teach the concept before asking the learner to run a tool.

## Required lesson structure

1. **Learning outcomes.** Describe what the learner can explain and demonstrate.
2. **Prerequisite check.** State the environment, account, package and previous knowledge required.
3. **First-principles explanation.** Introduce each new term in plain language and connect it to the operating system, network or workflow.
4. **Technical model.** Explain the underlying protocol, data structure, trust boundary or operating-system behaviour. Define acronyms the first time they appear.
5. **Worked example.** Trace a real command or event. Break it into executable, flags, options, operands, input, output and interpretation.
6. **Command walkthrough.** Identify where the command runs (Kali host, named VM, target container, Windows guest or SOC node), which account runs it, whether elevated privileges are required, every meaningful flag, expected observations, side effects and stop conditions.
7. **Guided practical.** Provide numbered tasks with checkpoints and expected evidence.
8. **Independent task.** Change one variable or investigate a new but related condition without copying the worked solution.
9. **Controlled break/fix.** Reproduce a mistake only in the named disposable target, explain why it occurs, repair it and verify the repair.
10. **Defensive connection.** Explain how the same behaviour is prevented, logged, detected and investigated.
11. **Knowledge check.** Assess reasoning and explain why the correct answer is correct.
12. **Evidence, cleanup and reflection.** Preserve relevant evidence, record hashes where appropriate, restore changed settings and describe what the result proves and does not prove.

## Command presentation rules

A command is never shown without an execution label. Examples:

- **Kali host — normal user:** local inventory, parsing, Python scripts and authorised tool use.
- **Kali host — sudo:** only a command that genuinely requires elevated privileges, with the reason stated.
- **Linux target VM:** configuration changes and deliberately vulnerable settings belong inside the disposable guest.
- **Windows target VM — PowerShell as specified:** commands run only on the named Windows guest.
- **SOC server / endpoint:** SIEM or sensor configuration belongs on the named monitoring system.

Every code sample must distinguish the command from representative output. Never invent a result that depends on the learner's interface names, package versions, IP address, driver, target state or permissions. Use placeholders with an explanation and show how to discover the real value. Explain every flag that changes target, scope, privilege, speed, output or destructive behaviour.

## Assessment and evidence

A learner completes a module by reading all sections, doing the guided tasks, passing the checkpoint and writing an evidence note. Notes should identify environment, date/time and timezone, target identity, commands/tools, observed facts, interpretation, limitations, remediation and cleanup. The app stores progress locally; it is a learner's record, not a remotely verified execution log.

## Professional standards

- Use the OWASP Web Security Testing Guide for web-testing methodology.
- Use NIST SP 800-115 for assessment planning, execution, analysis and mitigation concepts.
- Use NIST SP 800-61 Revision 3 and CSF 2.0 for incident-response teaching.
- Use MITRE ATT&CK for behavioural classification and detection context; mapping is not proof.
- Use official tool documentation for current options and defaults.
- Teach root cause and defence as well as exploitation.
- Distinguish a controlled training weakness from a real-world incident.
