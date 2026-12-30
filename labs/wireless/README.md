# Controlled Wi-Fi assessment: owned access point and dedicated test client

This is a real hardware exercise. You need a spare AP/router that you own, a separate Wi-Fi adapter capable of AP mode, and one phone/laptop that you control as the test client. Use a unique lab SSID, disconnect the AP's internet uplink and physically control the test area.

**Never perform this exercise against a neighbour's, school, employer's, café or public network. Do not collect credentials.** The local portal is a training notice only: it has no username/password form and does not store submitted values.

## What this lab demonstrates

- SSID and BSSID are different identifiers.
- Two radios can advertise the same SSID.
- A client may choose an AP based on saved profile, security compatibility, signal and roaming behaviour.
- A duplicate open SSID can direct a client to an untrusted local web page.
- A copied SSID alone does not impersonate a secured WPA2/WPA3 network.
- Enterprise EAP security depends on correct server-certificate validation.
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
- training DNS name: training.cyberquest.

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

## Step 3 — DHCP/DNS and training notice

In a second terminal, start the lab DHCP/DNS service:

~~~bash
sudo dnsmasq --no-daemon --conf-file=labs/wireless/configs/dnsmasq-rogue.conf
~~~

The configuration is bound to the dedicated AP interface and hands out only the 192.168.78.0/24 lab lease. It has no upstream resolver or internet forwarding.

In a third terminal, start the local training notice:

~~~bash
python3 labs/wireless/portal.py --bind 192.168.78.1 --port 8080
~~~

The page is a visible CyberQuest training notice with no authentication form. It does not log request bodies, accept credentials or proxy traffic to the internet.

## Step 4 — Connect only your test client

1. Check that the primary owned AP and duplicate AP both advertise the unique lab SSID.
2. Connect only your test phone/laptop to the lab SSID.
3. Inspect its assigned IP address, gateway and DNS server.
4. Compare the BSSID it selected with the two BSSIDs recorded from your AP owner console and Kali.
5. Open http://training.cyberquest:8080/ and confirm the training notice appears.
6. Turn off the primary AP using its owner controls and observe whether the client roams to the duplicate.
7. Restore the primary AP and observe client selection again.

Do not begin with forced deauthentication. Natural roaming is enough to demonstrate the duplicate-SSID risk. If a separate authorised lab task later tests protected management frames, it must target only the single test client and must be bounded, documented and stopped immediately if any other device is affected.

## Step 5 — Inspect and detect

On Kali, use the read-only discovery command:

~~~bash
nmcli -f IN-USE,SSID,BSSID,CHAN,SECURITY,SIGNAL dev wifi list
~~~

Use Kismet or Wireshark to compare BSSID, channel and advertised security capabilities. Record client selection and signal strength. Do not treat the SSID text as proof of AP identity.

A SOC investigation should correlate wireless controller/AP radio identity, BSSID and channel, client association/roaming event, DHCP lease and gateway, DNS query and response, RADIUS/EAP authentication and endpoint network state.

For enterprise networks, test that the supplicant validates the correct server certificate and trusted CA. A user should not be instructed to click through an unexpected certificate warning.

## Step 6 — Cleanup and restoration

Stop the portal, dnsmasq and hostapd with Ctrl+C. Then remove the address assigned for this lab and restore normal network management:

~~~bash
sudo ip addr del 192.168.78.1/24 dev <AP_INTERFACE>
sudo systemctl restart NetworkManager
nmcli device status
ip -br addr
~~~

Replace the interface placeholder with the same interface used above. Confirm that the duplicate SSID is no longer visible, the test client has rejoined the primary AP, temporary services are stopped, the adapter has returned to the intended mode and normal connectivity is restored.

## Evidence template

Record the test date/time and timezone, AP owner/model/firmware, primary and duplicate BSSID, SSID, channel/band, adapter model/driver, AP/monitor interfaces, test-client identity, security mode, PMF state, DHCP lease, DNS result, selected BSSID, client behaviour, detections, cleanup and restoration checks.
