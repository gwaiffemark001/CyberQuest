# Controlled Wi-Fi assessment: owned access point and dedicated test client

This is a real hardware exercise. You need a spare AP/router that you own, a separate Wi-Fi adapter capable of AP mode, and one phone/laptop that you control as the test client. Use a unique lab SSID, disconnect the AP's internet uplink and physically control the test area.

**Scope:** never perform this exercise against a neighbour's, school, employer's, café or public network. The captive-portal simulation accepts one fixed, published dummy account only. Never submit a real password, token or personal information. The server does not log, store, hash, echo or forward submitted values.

## What this lab demonstrates

- SSID and BSSID are different identifiers.
- Two radios can advertise the same SSID.
- A client may choose an AP based on saved profile, security compatibility, signal and roaming behaviour.
- A duplicate open SSID can direct a client to a local web page.
- A copied SSID alone does not impersonate a secured WPA2/WPA3 network.
- Enterprise EAP security depends on correct server-certificate validation.
- A browser form submits a request body that can be inspected in the local developer tools or an explicitly scoped proxy.
- The training endpoint compares the submitted values to a fixed dummy account and immediately discards them; it is not a password database or authentication service.
- Detection should compare BSSID, security mode, PMF, DHCP/DNS route and controller/RADIUS evidence.

## Hardware preflight

On Kali, run:

~~~bash
iw dev
iw list
rfkill list
nmcli device status
ip -br link
~~~

Identify the adapter used for monitoring, the dedicated adapter used to host the duplicate AP, the test client's MAC address from its own settings, and the primary AP's SSID, BSSID, channel and security mode.

Do not assume wlan0 or wlan1 exists. iw list must show AP mode for the hostapd adapter. Monitor support and AP support are separate capabilities. If your adapter/driver does not support AP mode, stop; do not improvise using your normal Wi-Fi interface.

## Lab addressing

The example private subnet is 192.168.78.0/24:
- hostapd/dnsmasq/portal address: 192.168.78.1;
- DHCP clients: 192.168.78.20 through 192.168.78.80;
- training DNS name: training.cyberquest;
- portal TCP port: 8081 (kept separate from the common Burp proxy listener port 8080).

Check that this subnet does not overlap any existing local, VPN or VM route. If it overlaps, edit both the instructions and configs to a different private subnet.

## Step 1 — Configure your owned primary AP

1. Use the router's owner/admin console.
2. Create a unique SSID such as CQ-OWNED-LAB.
3. For the introductory duplicate-name test, set a temporary open lab network (no password) on the spare AP only.
4. Disconnect its WAN/internet uplink.
5. Record the BSSID and channel from the owner console.
6. Keep all unrelated devices off it.

This open-network exercise demonstrates SSID collision and client selection. It does not demonstrate WPA2 key recovery or enterprise credential exposure. Later lessons compare secured modes and certificate validation through lab supplicant configuration.

## Step 2 — Configure the duplicate AP

Edit configs/hostapd-rogue.conf and replace the interface name, SSID and channel with values for your own lab. Read every line first. The AP is deliberately not bridged to another network.

Bring up the dedicated AP adapter and assign the isolated address:

~~~bash
sudo ip link set <AP_INTERFACE> up
sudo ip addr add 192.168.78.1/24 dev <AP_INTERFACE>
ip -br addr show <AP_INTERFACE>
~~~

Replace the placeholder with the verified AP-mode interface. If the address conflicts with a network already on your machine, stop and choose a new isolated private subnet. Do not add a default route or internet forwarding.

Start hostapd in one terminal:

~~~bash
sudo hostapd labs/wireless/configs/hostapd-rogue.conf
~~~

Expected observation: hostapd should report that the AP interface is enabled and beaconing. Exact output depends on the driver. If it fails, inspect the interface, regulatory domain, channel support and whether NetworkManager is controlling the same adapter. Do not stop NetworkManager globally without understanding what it will disconnect.

## Step 3 — DHCP/DNS and controlled training portal

In a second terminal, start the lab DHCP/DNS service:

~~~bash
sudo dnsmasq --no-daemon --conf-file=labs/wireless/configs/dnsmasq-rogue.conf
~~~

The configuration is bound to the dedicated AP interface and hands out only the 192.168.78.0/24 lab lease. It has no upstream resolver or internet forwarding.

In a third terminal, start the portal:

~~~bash
python3 labs/wireless/portal.py --bind 192.168.78.1 --port 8081
~~~

The page contains a visible training warning and one fixed synthetic account:
- username: cq-demo-user
- password: CQ-ONLY-TEST-PASS-2026

Those values are public training fixtures, not secrets. Do not replace them with a real account. The endpoint accepts only this exact pair, creates no session and does not retain the submitted username or password. Failed submissions are not logged or persisted. The endpoint binds only to loopback or the documented isolated lab gateway and has a 1 KiB request-body limit.

Open http://training.cyberquest:8081/ from the dedicated test client. Submit only the published dummy account. The expected success message states that the synthetic account matched and that no submitted values were retained. A wrong value should return HTTP 401 without echoing the input.

### Inspect the local POST request

On a laptop test client, use browser Developer Tools → Network, submit the dummy account, select the POST /login request and inspect its method, content type, field names, response status and response body. Do not copy the dummy password into a report. Redact the form values if using a proxy screenshot.

If you use Burp or ZAP, configure the browser to use your proxy and scope it to the exact private lab portal origin only. Keep the proxy listener and portal on different ports. Do not configure a wildcard target scope or intercept traffic from unrelated devices.

The important observation is that a browser form sends a request body to the portal. CyberQuest deliberately does not store that body: it compares the fixed test pair in process memory, discards the values and returns only a match/no-match result. This demonstrates the HTTP mechanism without creating a reusable credential harvester.

## Step 4 — Connect only your test client

1. Check that the primary owned AP and duplicate AP both advertise the unique lab SSID.
2. Connect only your test phone/laptop to the lab SSID.
3. Inspect its assigned IP address, gateway and DNS server.
4. Compare the BSSID it selected with the two BSSIDs recorded from your AP owner console and Kali.
5. Open http://training.cyberquest:8081/ and confirm the training page appears.
6. Submit the synthetic dummy account only if testing the form.
7. Turn off the primary AP using its owner controls and observe whether the client roams to the duplicate.
8. Restore the primary AP and observe client selection again.

Do not begin with forced deauthentication. Natural roaming is enough to demonstrate the duplicate-SSID risk. Any later management-frame resilience lesson must be bounded to the dedicated lab AP and the single known test client, with the impact and stop condition documented first.

## Step 5 — Inspect and detect

On Kali, use the read-only discovery command:

~~~bash
nmcli -f IN-USE,SSID,BSSID,CHAN,SECURITY,SIGNAL dev wifi list
~~~

Use Kismet or Wireshark to compare BSSID, channel and advertised security capabilities. Record client selection and signal strength. Do not treat the SSID text as proof of AP identity.

A SOC investigation should correlate wireless controller/AP radio identity, BSSID and channel, client association/roaming event, DHCP lease and gateway, DNS query and response, RADIUS/EAP authentication and endpoint network state. The portal's success/no-match response contains no identity beyond the fixed training fixture.

## Advanced WPA/WPS/EAP worksheet

Complete [WPA_SECURITY_WORKSHEET.md](WPA_SECURITY_WORKSHEET.md) for the structured practical covering WPS state, WPA2/WPA3 negotiation, PMF and enterprise EAP certificate validation. It includes commands for passive WPS survey, configuration comparisons, evidence capture and retest.

## Step 6 — WPS and WPA security assessment

Treat WPS as an enrolment feature, not as a synonym for WPA. In the owner console, record whether WPS is enabled, which enrolment method is available and whether the router permits it to be disabled. Check the vendor's current firmware notes and configuration guidance. Do not run PIN-guessing or lockout tests against a production device. For the lab, compare the router's configuration before and after disabling WPS and verify that ordinary WPA2/WPA3 authentication still works.

For WPA2-Personal/WPA3-Personal, record the negotiated AKM/cipher suite, PMF capability/requirement, band and client compatibility. Copying the SSID does not copy the secret or prove authentication. For WPA-Enterprise, inspect the client supplicant profile: trusted CA, expected server name, EAP method and whether certificate validation is mandatory. A test client must reject an untrusted authentication server; do not click through an unexpected certificate warning.

## Step 7 — Cleanup and restoration

Stop the portal, dnsmasq and hostapd with Ctrl+C. Then remove the address assigned for this lab and restore normal network management:

~~~bash
sudo ip addr del 192.168.78.1/24 dev <AP_INTERFACE>
sudo systemctl restart NetworkManager
nmcli device status
ip -br addr
~~~

Replace the interface placeholder with the same interface used above. Confirm that the duplicate SSID is no longer visible, the test client has rejoined the primary AP, temporary services are stopped, the adapter has returned to the intended mode and normal connectivity is restored.

## Evidence template

Record the test date/time and timezone, AP owner/model/firmware, primary and duplicate BSSID, SSID, channel/band, adapter model/driver, AP/monitor interfaces, test-client identity, security mode, PMF/WPS state, DHCP lease, DNS result, selected BSSID, form request method/content type and HTTP status (with dummy values redacted), detections, cleanup and restoration checks. Never store any real password or token.

## Owned-adapter monitor mode and BSSID capture

The wireless curriculum includes a step-by-step dedicated-adapter practical for checking monitor-mode support, regulatory state, capturing only the named owned AP/BSSID/channel, inspecting beacon/RSN/WPS advertisement, observing client association and restoring managed mode. It does not require forced deauthentication or WPS PIN guessing.


## WPA2, WPA3 and transition-mode profiles

The secure lab AP profiles are templates, not ready-to-run credentials:
- configs/hostapd-wpa2-lab.conf.example — WPA2-Personal with CCMP.
- configs/hostapd-wpa3-lab.conf.example — SAE-only with PMF required.
- configs/hostapd-wpa2-wpa3-transition.conf.example — transition mode for comparing client negotiation.

Copy the chosen template outside the repository, replace the passphrase placeholder with a unique synthetic lab-only value, set owner-only permissions, and never commit the edited copy. The curriculum includes the bounded BSSID/channel handshake capture, offline synthetic WPA2 audit, WPA3/PMF comparison, passive WPS inspection and full cleanup procedure. No forced deauthentication or WPS PIN guessing is required.
## Optional owned-AP management-frame resilience test

The default wireless practical compares BSSID selection and natural roaming. It does not send management frames. For the separate resilience exercise, `deauth_lab_test.py` first verifies that the named interface is in monitor mode and that one exact AP BSSID/SSID/channel and one exact associated test-client MAC are visible in a short, BSSID-filtered capture.

Verification only (no frames sent):

```bash
python3 labs/wireless/deauth_lab_test.py \
  --interface wlan2mon \
  --bssid 02:11:22:33:44:55 \
  --client 02:aa:bb:cc:dd:ee \
  --ssid CQ-OWNED-LAB \
  --channel 6 \
  --packets 3 \
  --confirm-owned-ap \
  --output evidence/wireless/deauth-resilience.json
```

Only after confirming both devices are yours and that a brief disconnect is acceptable, repeat with `--execute --confirm-owned-ap --confirm-client-impact`. The frame count is capped at five and the command always names the one AP and one test client. Broadcast/wildcard-client modes and unlimited bursts are not implemented. A successful command does not prove the client disconnected: observe client connectivity, AP/controller logs and PMF negotiation, then restore managed mode and reconnect the client.

**CAUTION:** this is a deliberate, brief denial-of-service effect against the single test client. Do not run it against a shared, production, neighbouring or third-party network, or when any other client could be affected. WPA3/PMF-protected clients may reject unprotected deauthentication frames; record that as a resilience observation rather than attempting to bypass PMF.
