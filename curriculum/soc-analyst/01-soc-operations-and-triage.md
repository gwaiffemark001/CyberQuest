# SOC Analyst — Module 1: SOC operations and alert triage

A SOC analyst validates telemetry, determines whether activity is expected, reconstructs events, assesses impact, preserves evidence, escalates appropriately and documents reasoning. An alert is not automatically an incident. A log line is not automatically proof of compromise.

**Environment:** Kali analyst workstation and CyberQuest synthetic evidence. Do not investigate real organisational logs without authorisation.

## Learning outcomes
- Distinguish event, alert, incident, indicator and evidence.
- Triage using asset, identity, time, source and corroborating telemetry.
- Build a timeline and separate facts from hypotheses.
- Document reproducible case notes and next actions.
- Explain why one failed login does not prove compromise.

## 1. Establish a case workspace

    mkdir -p ~/soc-cases/CASE-001/{originals,working,notes,exports}
    cd ~/soc-cases/CASE-001

Keep original evidence separate from working copies. Record the case identifier and timezone.

## 2. Preserve and hash evidence

Replace the example repository path with the actual checkout path:

    cp /path/to/CyberQuest/labs/professional-evidence/IR-2026-014/logs/auth.log originals/
    chmod 440 originals/auth.log
    sha256sum originals/auth.log | tee originals/SHA256SUMS
    cp originals/auth.log working/

chmod 440 makes the file readable by owner and group but not writable through ordinary permission bits. This is not a forensic write blocker; root can still alter it. A hash supports later byte-integrity verification but does not establish acquisition authenticity on its own.

## 3. First-pass triage

    wc -l originals/auth.log
    head -n 5 originals/auth.log
    grep -nE 'failed|invalid|accepted|success' working/auth.log

Record timestamp and timezone, account, source, destination, service, result, account privilege, asset owner and maintenance-window context. Documentation IP ranges in the synthetic case do not identify real attackers.

## 4. Build a timeline

    sort working/auth.log > working/auth-sorted.txt
    nl -ba working/auth-sorted.txt

Lexical sorting is suitable only when timestamps use a consistent sortable format such as ISO 8601. Real logs may mix formats, time zones or clock drift. Normalise timestamps before cross-host correlation.

## 5. Test hypotheses

Repeated failures against one account may indicate password guessing. Corroboration might include a burst of failures, multiple accounts, and a subsequent successful login from the same source. Benign explanations include a scanner, identity-provider retry, stale service credential or user error.

Seek identity-provider, endpoint, VPN, firewall, DNS and proxy telemetry. Matching source IP alone does not prove the same person or device: NAT, proxies and shared infrastructure exist.

## 6. Write professional case notes

    Case: CASE-001
    Analyst:
    Opened (ISO 8601 with timezone):
    Alert source and rule:
    Affected asset/account:
    Observed facts:
    Hypotheses:
    Corroborating evidence:
    Evidence gaps:
    Severity rationale:
    Actions taken:
    Escalation decision:
    Next review time:
    Closure criteria:

Do not place passwords, tokens or unnecessary personal data in notes.

## Practice
1. Hash the original and verify the copy.
2. Group failures by account and source.
3. Identify any subsequent successful login and assess correlation.
4. List three benign and three malicious explanations.
5. Identify telemetry needed before declaring compromise.
6. Write a case note with confidence and explicit unknowns.

## Independent challenge
Join authentication and web access evidence into a timeline. Explain timezone assumptions, correlation keys and limitations.

## Assessment
- Does one failed login prove compromise? No; it is an observation requiring context.
- Does a matching IP prove a common actor? No; NAT and proxies can aggregate many clients.
- What comes before analysis? Preserve originals, record provenance and compute integrity hashes.

## References
- https://csrc.nist.gov/pubs/sp/800/61/r3/final
- https://documentation.wazuh.com/current/
- https://attack.mitre.org/
