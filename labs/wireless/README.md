# Controlled wireless security lab — duplicate SSID / evil-twin detection

## Scope and safety

This exercise is a **defensive detection lab**. It teaches how a rogue access point can imitate an SSID, how to observe duplicate beacon advertisements, and how to validate client-side warnings. It does not capture passwords, create a credential-harvesting portal, intercept third-party sessions or target nearby networks.

Only use:
- An access point and wireless adapter you own or have written permission to administer.
- A dedicated test client you control.
- A unique lab SSID such as `CQ-LAB-ONLY`, not the name of a nearby public or business network.
- A physically controlled location. Keep transmit power low and stop immediately if unrelated clients associate.
- A second adapter capable of monitor mode if you want to observe management frames.

Do not perform this exercise in a public venue, on a neighbour's network, or against a university/company WLAN without written authorisation and an approved test window. Local radio regulations apply.

## Learning outcomes

1. Explain SSID, BSSID, channel, beacon, probe request and association.
2. Explain why an SSID alone does not authenticate an access point.
3. Inventory your own wireless interfaces and determine whether monitor mode is supported.
4. Observe two controlled APs advertising the same lab SSID.
5. Compare BSSIDs, channels and security information.
6. Explain mitigations: WPA3/strong WPA2, protected management frames where supported, certificate validation for enterprise Wi-Fi, client policy, monitoring and user reporting.

## Part A — identify your own adapter

Run on your Kali host as a normal user:

```bash
ip -br link
iw dev
rfkill list
```

Expected: interface names such as `wlan0` or `wlp2s0`, device type and radio block state. Names vary. Do not copy an interface name from this guide without checking your own output.

Check driver and chipset:

```bash
sudo lshw -C network
sudo ethtool -i wlan0
```

Replace `wlan0` with the interface you actually identified. `ethtool` may not expose useful Wi-Fi driver details for every device; use `iw dev` and `dmesg` if it does not.

## Part B — verify supported capabilities

```bash
iw list
```

Inspect the sections named **Supported interface modes** and **Band/Channels**. Monitor mode and AP mode are different capabilities. Many laptop adapters support one but not both simultaneously. Some drivers cannot run a stable AP while another virtual interface is in monitor mode.

Do not continue until you have confirmed the adapter/driver supports the intended lab role. Do not force a mode change on your daily-use interface.

## Part C — observe beacons passively

Install only the required package if it is absent:

```bash
sudo apt update
sudo apt install aircrack-ng
airmon-ng
```

Use the tool's current help and documentation to identify the monitor-mode workflow for your adapter. On many systems NetworkManager or another supplicant manages the interface; stopping a network service can disconnect the machine. Do not blindly run service-stop commands. Prefer a separate USB adapter and record how to restore networking before changing interface state.

With a monitor interface configured according to the installed Aircrack-ng documentation, passively observe only your own lab channel:

```bash
sudo airodump-ng --channel <LAB_CHANNEL> <MONITOR_INTERFACE>
```

Replace both placeholders with values confirmed from your own lab. This command listens for wireless management frames; it does not authenticate to an AP. Stop with Ctrl+C. Record only the two lab BSSIDs and their channel/security details. Do not collect unrelated client traffic.

## Part D — controlled duplicate-SSID observation

Configure your own primary AP with the unique SSID `CQ-LAB-ONLY` and WPA2-AES or WPA3. Record its BSSID, channel and security settings from the router administration interface.

For the second AP, use a spare router you own. Configure it with the **same lab-only SSID**, a different BSSID (normal for a second physical AP), a different channel if the lab requires it, and a deliberately different security configuration. Do not configure a captive portal or request a password from the test client. Keep the AP isolated from the internet and other networks.

Passively observe the two beacons with the command from Part C. The learning point is that a matching SSID does not prove that two APs are the same trusted network. Compare:
- BSSID (radio MAC address)
- Channel and band
- Advertised security suites / RSN information
- Signal strength and changes over time
- Whether the test client reports a security warning or an unexpected network

A real evil-twin campaign often adds social engineering and credential interception. Those steps are intentionally outside this lab. The professional SOC task is to detect, validate and respond to the rogue AP without harvesting credentials.

## Part E — SOC detection and response

Create a case with:
- Timestamp and timezone
- Approved test scope and lab SSID
- Primary and secondary BSSID
- Channels and security differences
- Wireless sensor/interface used
- Relevant screenshots or exported observations, redacted for privacy
- Whether a controlled client associated
- Containment action: power down the rogue lab AP
- Retest result and lessons learned

Discuss detection limitations: a BSSID can be spoofed, signal strength is not identity, and an SSID match is not cryptographic authentication. Enterprise Wi-Fi should validate server certificates and use managed supplicant policy; users should not bypass certificate warnings.

## Cleanup

1. Power off the secondary lab AP.
2. Restore the primary AP's normal configuration.
3. Return the wireless interface to managed mode using the installed tool's documented recovery procedure.
4. Restart only services that you deliberately stopped.
5. Verify connectivity with `ip -br link`, `iw dev` and a normal connection test.
6. Remove temporary configuration files and document the final state.

## Further study

- Aircrack-ng documentation: https://www.aircrack-ng.org/documentation.html
- Kali 802.11 metapackage: https://www.kali.org/docs/general-use/metapackages/
- MITRE ATT&CK: Rogue Wi-Fi / adversary-in-the-middle techniques: https://attack.mitre.org/
