# Case CQ-IR-004: repeated SSH authentication failures

**Classification:** Synthetic training evidence  
**Collection window:** 2026-12-18 08:00:00–08:30:00 UTC  
**System:** `edge-01.training.example`  
**Analyst objective:** Determine whether the supplied records support a password-guessing hypothesis, identify affected accounts and successful authentication events, and state what cannot be concluded.

## Scope

Only the files in this directory are in scope. All IP addresses use RFC 5737 documentation ranges. All identities and hostnames are fictional. No network scanning or external lookup is required or authorized by this exercise.

## Evidence inventory

- `auth.log`: synthetic OpenSSH authentication messages.
- `nginx_access.log`: synthetic web access log from the same training host.
- `host_inventory.txt`: fictional service and account context.
- `SHA256SUMS`: integrity manifest.

## Questions

1. Which source addresses generated failed SSH authentication attempts?
2. How many failures are recorded per source and per account?
3. Is there a successful SSH authentication in the supplied window? If so, identify the account and source.
4. Does the evidence establish that the successful login came from the same source as the failures?
5. What web requests appear unusual, and why is an unusual request not automatically proof of exploitation?
6. What additional evidence would you request before declaring compromise?

## Reporting standard

Separate:
- **Observed:** directly present in a supplied record.
- **Inferred:** a reasoned interpretation supported by multiple observations.
- **Unknown:** not answered by the available evidence.

Do not describe a failed login as a compromise. Do not attribute activity to a person based only on an IP address. Do not claim that a web request succeeded merely because it appears in an access log; inspect the status code, response size, application logs and server-side evidence.
