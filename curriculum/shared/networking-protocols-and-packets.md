# Networking, addressing, routing and packet analysis

**Execution boundary:** commands in the first two lessons inspect your Kali machine and loopback interface. Packet capture is restricted to your own interface or a lab VM network you control.

## Learning outcomes

Explain Ethernet and ARP, calculate IPv4 subnet boundaries, understand IPv6 addresses, routing, TCP/UDP, DNS, DHCP, HTTP and TLS, use Linux networking commands and capture/interpret packets.

## Technical model

Ethernet frames carry source/destination MAC addresses within a Layer 2 segment. ARP maps an IPv4 address to a MAC address on the local link. IP provides addressing and routing between networks. TCP provides reliable ordered byte-stream delivery using connection state, acknowledgements and retransmission; UDP provides datagrams without TCP's connection/reliability guarantees.

A port identifies an application endpoint within a transport protocol. TCP port 443 and UDP port 443 are different sockets. DNS resolves names to records; it does not itself prove that a service is trustworthy. DHCP supplies network configuration such as an address, router and DNS servers. TLS provides confidentiality and integrity and authenticates the server when certificate validation succeeds.

CIDR notation expresses a network prefix. For IPv4, a /24 has 24 network bits and 8 host bits, so it contains 256 address values (normally 254 assignable host addresses in traditional subnetting). A /26 has 26 network bits and 6 host bits, so 64 address values per subnet. The network and broadcast addresses are not ordinary host addresses on conventional IPv4 subnets.

## Lesson 1 — Interfaces, addresses, routes and subnet reasoning


### Command walkthrough

Run each example in the environment named by the lesson. Confirm the machine identity and target before execution. Read the options, run one command at a time, and record the actual output; do not broaden the target scope to resolve an error.

### Command walkthrough — Kali host

```bash
ip -br link
ip -br addr
ip route
ip route get 1.1.1.1
```

- `ip -br link` prints interface state in brief format.
- `ip -br addr` prints IPv4/IPv6 addresses.
- `ip route` lists the local routing table.
- `ip route get` asks the kernel which route and interface it would use to reach the supplied address. This is a lookup; it does not send a packet.

Do not assume your wireless interface is called `wlan0`, or that your lab network is `192.168.77.0/24`. Discover the interface and actual route first.

### Worked subnet example

For `192.168.10.64/26`, six host bits remain. The block size is 64 addresses. Subnet boundaries in the last octet are 0, 64, 128 and 192. Therefore the network is `192.168.10.64`, broadcast is `192.168.10.127`, and conventional usable hosts are `192.168.10.65` through `192.168.10.126`.

Do not infer a target from a subnet calculation; use the target inventory to establish which host is authorised.

### Guided practical

Inspect your Kali interfaces and calculate the network/broadcast/host range for a /27 and a /28. Verify the answers with `ipcalc` if installed. Write out the prefix bits and block size rather than memorising a result.

## Lesson 2 — DNS, TCP/UDP, ports and service reachability

### Command walkthrough

```bash
dig example.com A
dig example.com AAAA
getent ahosts example.com
ss -lntup
```

- `dig` queries DNS; `A` requests IPv4 records and `AAAA` requests IPv6 records.
- `getent ahosts` uses the system name-service configuration.
- `ss -lntup` lists listening TCP/UDP sockets; `-l` means listening, `-n` numeric output, `-t` TCP, `-u` UDP and `-p` process information.

For a local test service only:

```bash
nc -vz 127.0.0.1 8000
```

`-v` requests verbose output and `-z` checks for a listener without sending application data. A connection refusal means no listener accepted the TCP connection at that address/port; a timeout may indicate filtering or routing. Do not test random public ports.

## Lesson 3 — Capture and interpret real packets

### Command walkthrough — Kali loopback only

```bash
sudo tcpdump -ni lo -c 20 'tcp port 8000'
```

- `-n` disables name resolution so packet display is predictable.
- `-i lo` selects the loopback interface.
- `-c 20` stops after 20 packets.
- The filter selects TCP traffic for port 8000.

In another terminal, open CyberQuest at its local URL and reload a page. The capture may show local TCP conversations. If nothing appears, confirm the selected interface and port. Use Ctrl+C to stop before the packet limit if needed.

For a saved capture:

```bash
tshark -r capture.pcapng -Y 'tcp.flags.syn == 1 && tcp.flags.ack == 0'
```

`-r` reads a file; `-Y` applies a Wireshark display filter. The expression selects TCP SYN packets without ACK, often the initial connection attempt. It is not proof of a scan by itself; correlate source, destination, time, retransmission and subsequent packets.

### Guided practical

Capture a local TCP connection, identify the SYN/SYN-ACK/ACK sequence and follow the stream. Record what you can see and what remains encrypted under TLS.


### Independent task

On the private CyberQuest VM network, capture one connection from Kali to a service on your disposable target. Identify the route, source/destination address, transport protocol, destination port and TCP handshake. Then calculate the target subnet's network and broadcast address independently. Do not scan any address that is not explicitly listed in your lab inventory.

### Evidence and cleanup

Record the interface, route, filter, capture start/end time and timezone, packet count and interpretation. Hash the PCAP with `sha256sum`, store it in your private evidence directory and redact any unrelated identifiers before creating a portfolio copy. Stop tcpdump/TShark and remove temporary captures only after preserving the evidence required by the exercise.

### Defensive connection

Penetration testers use route/port knowledge to understand reachability. SOC analysts use the same protocol knowledge to distinguish a scan, failed connection, normal client retry and a successful application session.
