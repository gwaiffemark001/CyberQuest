# Live Windows IIS constrained-delegation practical

This extension turns the earlier directory-only S4U worksheet into a real service-to-service Kerberos delegation exercise. It uses the existing CQ-WIN01 Windows 11 guest as the front end and one new Windows Server guest, CQ-AD-SVC, as the back end.

## Exact lab topology

| System | DNS / name | Private IP | Purpose |
|---|---|---:|---|
| CQ-DC01 | cq-lab.test | 192.168.77.30 | AD DS, DNS, KDC |
| CQ-WIN01 | cq-front.cq-lab.test | 192.168.77.40 | IIS front-end, app pool svc.frontend |
| CQ-AD-SVC | cq-api.cq-lab.test | 192.168.77.41 | IIS API, app pool svc.backend |

All guests have one NIC on `cyberquest-isolated`, forward mode none. No default route is configured on either service endpoint. The two service names resolve to explicit private addresses and their HTTP SPNs belong to their matching domain service accounts.

The delegation path is:

1. `CQ-LAB\maya.chen` authenticates to `HTTP/cq-front.cq-lab.test`.
2. IIS runs the front-end application pool as `CQ-LAB\svc.frontend`.
3. ASP.NET impersonates the authenticated lab user and performs a Windows-authenticated HTTP request to `HTTP/cq-api.cq-lab.test`.
4. AD allows `svc.frontend` protocol transition and constrained delegation to that one backend SPN.
5. The backend receives the caller identity as `CQ-LAB\maya.chen`, while its own worker process runs as `CQ-LAB\svc.backend`.

This is a real IIS/Windows Integrated Authentication flow using Kerberos S4U2Self and S4U2Proxy. It is not simulated by directory flags alone.

## 1. Create the back-end service VM

On the Kali hypervisor host, create the dedicated third Windows guest:

```bash
sudo bash labs/windows-ad/create-vms.sh create-svc "$HOME/Downloads/Windows_Server.iso"
```

Install Windows Server in virt-manager, rename it to `CQ-AD-SVC`, complete setup and shut it down. The VM has 6 GiB RAM, an 80 GiB qcow2 disk, one private NIC, UEFI, loopback-only console and no internet uplink.

## 2. Snapshot all three Windows guests

The DC, current Windows client and new service host must all exist. Shut down all three and create one matching snapshot:

```bash
python3 labs/windows-ad/vmctl.py shutdown --domain all
python3 labs/windows-ad/vmctl.py status
python3 labs/windows-ad/vmctl.py snapshot --domain all --name before-live-s4u
```

Do not continue unless all three guests are shut off and the snapshot exists on each one.

## 3. Join the back-end service host

Copy `Join-S4UServiceHost.ps1` to CQ-AD-SVC. In elevated PowerShell, inspect the adapter name first:

```powershell
Get-NetAdapter
Get-NetIPConfiguration
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass -Force
.\Join-S4UServiceHost.ps1
```

The script requires the host name `CQ-AD-SVC`, exactly one active NIC, assigns 192.168.77.41/24, removes the default route on that NIC, uses the DC for DNS and joins only `cq-lab.test`. Windows restarts to finish joining.

## 4. Seed AD and register the live service SPNs

On CQ-DC01, run the original scenario seed first. It creates the synthetic service identities and the constrained-delegation setting:

```powershell
.\Seed-ADSecurityScenarios.ps1 -ConfirmCyberQuestLab -SnapshotVerified
```

Use unique synthetic passwords. Never reuse personal or workplace passwords. Then run:

```powershell
.\Register-S4UDns.ps1 -ConfirmCyberQuestLab -SnapshotVerified
```

This creates only these DNS A records:
- `cq-front.cq-lab.test -> 192.168.77.40`
- `cq-api.cq-lab.test -> 192.168.77.41`

It verifies that the SPNs are uniquely owned by `svc.frontend` and `svc.backend`, enables protocol transition for `svc.frontend`, and restricts its allowed-to-delegate-to list to `HTTP/cq-api.cq-lab.test`. It refuses an existing DNS or SPN collision.

Verify on CQ-DC01:

```powershell
Get-ADUser svc.frontend -Properties ServicePrincipalNames,TrustedToAuthForDelegation,msDS-AllowedToDelegateTo |
  Format-List SamAccountName,ServicePrincipalNames,TrustedToAuthForDelegation,msDS-AllowedToDelegateTo
Get-ADUser svc.backend -Properties ServicePrincipalNames |
  Format-List SamAccountName,ServicePrincipalNames
Resolve-DnsName cq-front.cq-lab.test
Resolve-DnsName cq-api.cq-lab.test
setspn -Q HTTP/cq-front.cq-lab.test
setspn -Q HTTP/cq-api.cq-lab.test
```

Expected:
- the front SPN is owned by svc.frontend;
- the backend SPN is owned by svc.backend;
- `TrustedToAuthForDelegation` is True on svc.frontend;
- the allowed target is exactly `HTTP/cq-api.cq-lab.test`;
- DNS returns the expected private addresses.

## 5. Configure the back-end IIS service

Copy `Configure-S4UBackend.ps1` to CQ-AD-SVC and run elevated PowerShell:

```powershell
Get-NetIPConfiguration
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass -Force
.\Configure-S4UBackend.ps1
```

The script installs IIS and Windows Authentication, creates the `CQ-API` site on the HTTP host header `cq-api.cq-lab.test`, disables anonymous access and configures its app pool to run as the synthetic `svc.backend` identity. It prompts for the password and does not place it in the repository or command line.

From CQ-WIN01, verify DNS and the backend's Windows authentication before configuring the front end:

```powershell
Resolve-DnsName cq-api.cq-lab.test
Invoke-WebRequest http://cq-api.cq-lab.test/whoami.aspx -UseDefaultCredentials
```

The authenticated identity should show the account you used for this first direct test. The backend worker process identity should be `CQ-LAB\svc.backend`.

## 6. Configure the front-end IIS service

On CQ-WIN01, copy `Configure-S4UFrontend.ps1` and run elevated PowerShell:

```powershell
Get-NetAdapter
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass -Force
.\Configure-S4UFrontend.ps1
```

This sets the client to 192.168.77.40/24 without a default route, removes the default wildcard-bound IIS site on this disposable front-end VM to avoid a port-80 binding collision, enables IIS Windows Authentication and ASP.NET, and creates the `CQ-FRONT` site with app pool identity `svc.frontend`. The ASP.NET page impersonates the inbound Windows user and requests the API using default Windows credentials.

Use the **Ubuntu/Kali hypervisor host** as the client for this request, not a browser running inside CQ-WIN01 itself. This avoids confusing the practical with Windows loopback-authentication restrictions.

First confirm that the hypervisor can route to the private DC and front-end guest:

```bash
ip route get 192.168.77.30
ip route get 192.168.77.40
```

Install the Kerberos client utilities if needed:

```bash
sudo apt install krb5-user curl
command -v kinit kvno klist
curl --version | grep -i GSS
```

Create a dedicated, local Kerberos configuration for the synthetic realm. It contains no password:

```bash
mkdir -m 700 -p evidence/s4u-client
cat > evidence/s4u-client/krb5.conf <<'EOF'
[libdefaults]
    default_realm = CQ-LAB.TEST
    dns_lookup_kdc = false
    rdns = false

[realms]
    CQ-LAB.TEST = {
        kdc = 192.168.77.30
        admin_server = 192.168.77.30
    }

[domain_realm]
    .cq-lab.test = CQ-LAB.TEST
    cq-lab.test = CQ-LAB.TEST
EOF
chmod 600 evidence/s4u-client/krb5.conf
export KRB5_CONFIG="$PWD/evidence/s4u-client/krb5.conf"
export KRB5CCNAME="FILE:$PWD/evidence/s4u-client/ccache"
kinit maya.chen@CQ-LAB.TEST
kvno HTTP/cq-front.cq-lab.test
klist
```

Enter only the synthetic password for maya.chen when kinit prompts. The kvno command must obtain a service ticket for the exact HTTP front-end SPN. If it fails, check the DC DNS record, SPN uniqueness, realm name, clock and route before proceeding.

Send one authenticated request using the Kerberos ticket cache:

```bash
curl --negotiate -u : --resolve cq-front.cq-lab.test:80:192.168.77.40 \
  -i http://cq-front.cq-lab.test/
```

A successful page should report the caller as `CQ-LAB\\maya.chen`, the front-end worker as `CQ-LAB\\svc.frontend`, and the back-end caller as `CQ-LAB\\maya.chen`. If curl reports that GSSAPI/Negotiate is unavailable, use a dedicated browser profile configured to trust only `cq-front.cq-lab.test` for Windows/Kerberos integrated authentication, and add the temporary host mapping for `192.168.77.40 cq-front.cq-lab.test` to the client hosts file. Do not enable automatic authentication for arbitrary sites.

The client's klist shows the front-end ticket. The delegated back-end ticket is obtained by the front-end service; verify that request from CQ-DC01 Security Event 4769 and from the backend page's reported authenticated principal. Do not expect the client's own ticket cache to contain the service-to-service S4U2Proxy ticket.

After the request, keep the evidence folder private. It contains a Kerberos ticket cache until you destroy it; clear the cache and remove the temporary config after the exercise:

```bash
kdestroy
unset KRB5CCNAME KRB5_CONFIG
rm -rf evidence/s4u-client
```

Expected successful result:

- front-end authenticated principal: `CQ-LAB\maya.chen`;
- front-end worker process identity: `CQ-LAB\svc.frontend`;
- backend HTTP status: OK;
- backend authenticated request principal: `CQ-LAB\maya.chen`;
- backend worker process identity: `CQ-LAB\svc.backend`.

The important proof is that the backend sees maya.chen, while the service process is svc.backend. A 401 or the frontend service account appearing as the backend caller means delegation did not work.

## 7. Prove that the KDC issued the backend ticket

On CQ-DC01, inspect Windows Security **Event 4769 (Kerberos Service Ticket Operations)**. This is useful evidence of a service-ticket request, but it does not prove delegation succeeded by itself:

```powershell
$since = (Get-Date).AddMinutes(-30)
Get-WinEvent -FilterHashtable @{ LogName = "Security"; Id = 4769; StartTime = $since } |
  Select-Object TimeCreated,Id,MachineName,Message |
  Format-List
```

Correlate the service name, requesting account, client address and time with the browser request. Also inspect IIS logs on CQ-WIN01 and CQ-AD-SVC:

```powershell
Get-ChildItem C:\inetpub\logs\LogFiles -Recurse -Filter *.log |
  Sort-Object LastWriteTime -Descending |
  Select-Object -First 4 FullName,LastWriteTime
```

Do not infer success from a single 4769 event. Confirm the actual backend page returned the intended user identity and compare it with the KDC and IIS evidence.

## 8. Negative control and remediation

Create a new paired snapshot before the negative control. On CQ-DC01, remove only the service's constrained delegation target:

```powershell
Set-ADUser svc.frontend -Clear msDS-AllowedToDelegateTo
```

Open the front page again as maya.chen. The front-end authentication should still succeed, but the backend request should fail with an authentication/authorization error. Restore the approved delegation setting:

```powershell
Set-ADUser svc.frontend -Add @{ msDS-AllowedToDelegateTo = "HTTP/cq-api.cq-lab.test" }
```

Verify the SPN ownership and that no other target is present. This negative control distinguishes front-end authentication from the separate delegation step.

## 9. Cleanup

Export the report, IIS logs and DC Security events to a private evidence folder. On each web host run:

```powershell
.\Remove-S4UWebSites.ps1
```

Use `-RestoreDhcp` on CQ-WIN01 only if you want to return its original client configuration. On CQ-DC01, run the existing `Reset-ADSecurityScenarios.ps1` after preserving evidence; then remove the two lab DNS A records if you are keeping the base domain rather than reverting the snapshot. For a complete reset, shut down all three VMs and restore the paired `before-live-s4u` snapshot.

Never enable delegation on an enterprise/production service account as part of this practical. The exercise is limited to the synthetic cq-lab.test service identities and the isolated CyberQuest guests.
