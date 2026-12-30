# CyberQuest wireless worksheet: WPS, WPA2/WPA3 and enterprise EAP

This worksheet complements the wireless assessment module. It uses an AP and client owned by the learner, on a physically isolated network. It does not require any real enterprise account or third-party Wi-Fi connection.

## A. Capture the baseline configuration

Before changing a setting, record the AP model, hardware revision, firmware, SSID, BSSID for each radio, regulatory region, channel/band, channel width, WPA mode, cipher, PMF state and WPS setting. Export or screenshot the owner's configuration without including any real PSK.

On Kali:

~~~bash
iw dev
iw list
nmcli device status
nmcli -f IN-USE,SSID,BSSID,CHAN,SECURITY,SIGNAL dev wifi list
~~~

The first two commands identify interface and driver capability. NetworkManager shows visible APs. Compare the BSSID with the router's own inventory. A matching SSID is not sufficient.

## B. WPS survey and controlled check

### Passive survey

Start monitor mode only on the dedicated adapter. Record the interface name produced by your adapter/driver; do not assume the name is wlan0mon.

~~~bash
wash -h
sudo wash -i <MONITOR_INTERFACE> -c <LAB_CHANNEL> -C
~~~

Wash is a WPS survey tool. Its output includes observed BSSID, channel, WPS version/lock status and SSID. This passive survey may see multiple APs on the same channel. Match only the BSSID you recorded from your own router console.

### Owner-console validation

Check both WPS enrolment methods:
- Push-button configuration (PBC): determine whether it is enabled and how the router displays the short enrolment window.
- PIN enrolment: determine whether it is enabled, whether a lockout or rate limit is documented and whether firmware updates changed the behaviour.

For an active test, use only the single lab AP BSSID. Reaver sends WPS requests and may cause lockout or expose the AP's wireless configuration; it is not a passive scanner. Do not run an unbounded test. Prefer the vendor's approved diagnostic and stop if the observed BSSID differs from the lab inventory. Do not test a production AP or any radio you do not own.

### Remediation and retest

Disable WPS when it is not needed. Re-run the passive survey and verify the AP no longer advertises an available WPS enrolment service. Reconnect the lab client with the normal WPA2/WPA3 profile to make sure disabling WPS did not disable normal Wi-Fi authentication.

## C. Compare WPA2-Personal and WPA3-Personal

Use your router's supported security modes. Do not set a production or shared AP to open mode.

For each test mode record:
- AP security configuration;
- negotiated AKM/authentication;
- negotiated cipher;
- PMF capability/requirement;
- client model/OS/driver;
- association outcome;
- whether the client selected WPA2, WPA3 or transition compatibility;
- whether the AP logged a normal authentication event.

WPA2-Personal uses a PSK-based exchange. WPA3-Personal uses SAE. A duplicate SSID does not reveal the actual secret or make a rogue AP a trusted network. Transition mode can support clients with different capabilities, so the mode actually negotiated matters more than the label shown in a marketing interface.

## D. PMF validation

Record whether PMF is disabled, capable/optional or required. With the lab client:
1. confirm association when PMF is configured as optional/capable;
2. change the owned AP to require PMF;
3. reconnect a client that supports PMF;
4. record the AP/client negotiation;
5. test an older lab client only if you own it and can restore the previous setting.

A client that cannot negotiate the required protection may fail to associate. That is an expected compatibility outcome, not automatically a router fault. Restore the strongest supported setting after the comparison.

## E. Enterprise EAP certificate validation

The following wpa_supplicant profile is a template for a private RADIUS/EAP lab, not a profile for an employer or public network:

~~~ini
network={
    ssid="CQ-EAP-LAB"
    key_mgmt=WPA-EAP
    eap=TLS
    identity="cq-test-client"
    ca_cert="/path/to/lab-ca.pem"
    client_cert="/path/to/cq-test-client.pem"
    private_key="/path/to/cq-test-client.key"
    domain_suffix_match="radius.cq-lab.test"
}
~~~

The client uses the CA certificate to validate the server and constrains the expected server name. The client certificate and private key prove the synthetic client identity. Keep private keys private and outside Git.

Test two cases in the private RADIUS lab:
1. trusted certificate with the expected name — the client should authenticate;
2. untrusted CA or mismatched name — the client should reject the connection.

Do not weaken certificate validation to make an exercise pass. Do not enter a real enterprise username/password into a test portal. The lesson is that the supplicant must authenticate the server before the client proceeds with identity authentication.

## F. Evidence template

- Test date/time/timezone:
- AP make/model/firmware:
- Primary BSSID:
- Lab duplicate BSSID:
- SSID/channel/band:
- Adapter model/driver/interface:
- Client model/OS/driver:
- WPA mode and negotiated AKM/cipher:
- PMF configuration/result:
- WPS PBC/PIN state and lockout details:
- EAP method and certificate validation result:
- DHCP/DNS/gateway result:
- Client association/roaming result:
- Detection evidence:
- Remediation:
- Retest:
- Cleanup/restoration:

## G. Cleanup

Restore the owned AP's intended secure configuration. Disable the duplicate AP, stop hostapd/dnsmasq/portal, remove temporary interface addresses, restore NetworkManager and reconnect only the test client. Confirm that the lab-only SSID and portal are unavailable.

## Documentation references

- Kali Wash/Reaver options and package notes: https://www.kali.org/tools/reaver/
- wpa_supplicant EAP-TLS and PEAP configuration examples: https://sources.debian.org/src/wpa/2%3A2.10-25/wpa_supplicant/README