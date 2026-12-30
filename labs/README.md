# Practical lab catalogue

The courses use tools and systems that run on your Kali workstation or on a target/SOC VM you control. The browser is only the guide. It does not execute the lab commands.

## Lab sequence

1. [OWASP Juice Shop](juice-shop/README.md) — run a real local web application in a loopback-bound container. Test it with Burp, ZAP, ffuf, curl and browser developer tools.
2. [Disposable Linux target](linux-target/README.md) — create an isolated Linux guest, snapshot it, perform a controlled permissions/service exercise, repair it and revert.
3. [Windows / Active Directory](windows-ad/README.md) — build a private domain controller and client using licensed/evaluation Windows media you provide.
4. [Controlled wireless lab](wireless/README.md) — your own spare AP, dedicated adapter and one test client; create a duplicate SSID with hostapd and inspect client behaviour.
5. [SOC platform](soc/README.md) — collect actual Linux/Windows/network telemetry with Wazuh, Zeek and Suricata.

## Evidence rule

Do not use sample data as if it came from your activity. Capture the traffic, export the event logs and record hashes from your own lab run. When a lesson uses a prepared example, it is labelled accordingly.
