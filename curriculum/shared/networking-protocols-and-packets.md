# Networking, addressing, routing and packet analysis

**Execution boundary:** commands in the first two lessons inspect your Kali machine and loopback interface. Packet capture is restricted to your own interface or a lab VM network you control.

## Short forms you may see in this module

You do not need to know these before you begin. Use this table when a short form appears in the instructions. The [CyberQuest beginner dictionary](../../docs/BEGINNER_GLOSSARY.md) explains more terms.

| Short form | Full name and simple meaning |
|---|---|
| **CIDR** | **Classless Inter-Domain Routing** — A way to write an IP network range, such as 192.168.77.0/24. |
| **DHCP** | **Dynamic Host Configuration Protocol** — A service that can automatically give computers their network settings. |
| **DNS** | **Domain Name System** — The service that looks up computer names and finds their network addresses. |
| **HTTP** | **Hypertext Transfer Protocol** — The rules browsers and websites use to exchange requests and responses. |
| **IP** | **Internet Protocol** — The addressing system used to send data between computers and networks. |
| **PCAP** | **Packet Capture** — A saved record of network packets that can be examined later. |
| **SOC** | **Security Operations Center** — The team that monitors activity and investigates security alerts. |
| **TCP** | **Transmission Control Protocol** — A network method that establishes a connection and checks that data arrives in order. |
| **TLS** | **Transport Layer Security** — The protocol that encrypts data sent between systems and helps verify the server. |
| **UDP** | **User Datagram Protocol** — A network method that sends packets without setting up a TCP-style connection. |
| **URL** | **Uniform Resource Locator** — The address used to identify a webpage or other online resource. |
| **VM** | **Virtual Machine** — A computer created in software that runs inside another computer. |

## Learning outcomes

Explain Ethernet and ARP, calculate IPv4 subnet boundaries, understand IPv6 addresses, routing, TCP/UDP, DNS, DHCP, HTTP and TLS, use Linux networking commands and capture/interpret packets.

## Technical model

Ethernet frames carry source/destination MAC addresses within a Layer 2 segment. ARP maps an IPv4 address to a MAC address on the local link. IP provides addressing and routing between networks. TCP provides reliable ordered byte-stream delivery using connection state, acknowledgements and retransmission; UDP provides datagrams without TCP's connection/reliability guarantees.

A port identifies an application endpoint within a transport protocol. TCP port 443 and UDP port 443 are different sockets. DNS resolves names to records; it does not itself prove that a service is trustworthy. DHCP supplies network configuration such as an address, router and DNS servers. TLS provides confidentiality and integrity and authenticates the server when certificate validation succeeds.

CIDR notation expresses a network prefix. For IPv4, a /24 has 24 network bits and 8 host bits, so it contains 256 address values (normally 254 assignable host addresses in traditional subnetting). A /26 has 26 network bits and 6 host bits, so 64 address values per subnet. The network and broadcast addresses are not ordinary host addresses on conventional IPv4 subnets.

## Lesson 1 — Interfaces, addresses, routes and subnet reasoning

### Start with the cables and addresses you can see

A network interface is the part of the computer that connects it to a network. It might be a Wi-Fi card, an Ethernet port or a virtual connection created by the virtual-machine software.

Run these commands on Kali:

```bash
ip -br link
ip -br addr
ip route
ip route get 1.1.1.1
```

- `ip -br link` lists network connections in brief form. `link` is about the connection itself: its name and whether it is up.
- `ip -br addr` shows the addresses assigned to each connection.
- `ip route` lists the known network paths.
- `ip route get 1.1.1.1` asks which path Linux would use to reach that example external address. It does not contact the address.

The results may contain names such as `lo`, `wlan0`, `eth0` or `virbr77`. `lo` is loopback, meaning the computer talking to itself. The other names depend on your hardware and virtual networks. Record your actual names and addresses.

An address such as `192.168.77.20/24` contains two parts: `192.168.77.20` is the address assigned to the interface; `/24` says how much of the address identifies the network. A network range is not a list of authorised targets. Only use the named computers in your CyberQuest lab inventory.

### Subnet calculation — what the /22 means

A subnet is a smaller group of addresses treated as one network. The `/22` in `10.20.12.34/22` means 22 of the 32 address bits describe the network; the other 10 bits are available for host addresses.

To calculate the example:
1. Convert `/22` to the mask `255.255.252.0`.
2. Look at the third number, where the mask is 252.
3. Subtract 252 from 256. The block size is 4.
4. The third-number network boundaries therefore increase by 4: 0, 4, 8, 12, 16 and so on.
5. The address has a third number of 12, so its network begins at `10.20.12.0`.
6. The next network begins at `10.20.16.0`, so the previous network ends at `10.20.15.255`.

If `ipcalc` is installed, run `ipcalc 10.20.12.34/22`. It should show the network `10.20.12.0/22`, broadcast `10.20.15.255`, first conventional host `10.20.12.1`, last conventional host `10.20.15.254` and 1022 usable host addresses. Your installed ipcalc version may arrange the labels differently.

If ipcalc is not found, do not install random network tools or use a different target. You can still follow the arithmetic above or ask to work through another example.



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


### Worked subnet example — /22 from first principles

Consider the interface address 10.20.12.34/22. The /22 means the first 22 bits identify the network and 10 bits remain for host addresses.

1. The subnet mask is 255.255.252.0.
2. The interesting octet is the third octet because the mask changes there.
3. The block size is 256 - 252 = 4.
4. Network boundaries in the third octet are 0, 4, 8, 12, 16, 20 and so on.
5. The address has third octet 12, which is exactly a boundary.
6. Therefore the network address is 10.20.12.0.
7. The next network begins at 10.20.16.0, so the previous subnet's broadcast is 10.20.15.255.
8. Conventional usable host addresses run from 10.20.12.1 through 10.20.15.254.

There are 10 host bits, so the subnet contains 2^10 = 1024 total address values. Subtract the network and broadcast addresses: 1024 - 2 = 1022 conventional usable IPv4 host addresses.

Verify the calculation if ipcalc is installed:

~~~bash
ipcalc 10.20.12.34/22
~~~

Expected key values:

~~~text
Address:   10.20.12.34
Netmask:   255.255.252.0 = 22
Network:   10.20.12.0/22
Broadcast: 10.20.15.255
HostMin:   10.20.12.1
HostMax:   10.20.15.254
Hosts:     1022
~~~

The exact formatting differs by ipcalc version, but the values should match. A subnet calculation tells you which addresses are on the same logical network. It does not tell you which of those hosts you are authorised to test.

### Two more subnet examples to practise

Run these two commands one at a time on Kali:

~~~bash
ipcalc 192.168.10.70/27
ipcalc 192.168.10.70/28
~~~

For the first command, look for these values:

~~~text
Network:   192.168.10.64/27
Broadcast: 192.168.10.95
HostMin:   192.168.10.65
HostMax:   192.168.10.94
Hosts:     30
~~~

For the second command, look for:

~~~text
Network:   192.168.10.64/28
Broadcast: 192.168.10.79
HostMin:   192.168.10.65
HostMax:   192.168.10.78
Hosts:     14
~~~

Why are the answers different? A /27 leaves 5 bits for device addresses. That creates 32 total address values; after one address is reserved for the network and one for broadcast, 30 remain for ordinary devices. A /28 leaves 4 bits for device addresses. That creates 16 total address values; after the two reserved addresses, 14 remain.

Both examples use .70, so both belong to the network that begins at .64. The smaller /28 network ends at .79, while the /27 network ends at .95.

If ipcalc is not installed, check with command -v ipcalc. Do not download a random copy. You can still calculate the ranges by hand: a /27 has a block size of 32 in the last number, and a /28 has a block size of 16. The nearest lower boundary to .70 is .64 in both cases.



### Guided practical

Inspect your Kali interfaces and calculate the network/broadcast/host range for a /27 and a /28. Verify the answers with `ipcalc` if installed. Write out the prefix bits and block size rather than memorising a result.

## Lesson 2 — DNS, TCP/UDP, ports and service reachability

### How to read names, ports and connections

A computer name such as `cq-linux-target` is easier for a person to remember than a numeric address. **Domain Name System (DNS)** is the service that looks up names and returns records such as addresses. **Transmission Control Protocol (TCP)** creates a connection before data is sent. **User Datagram Protocol (UDP)** sends separate packets without the same connection setup.

Try these harmless lookups:

```bash
dig example.com A
dig example.com AAAA
getent ahosts example.com
```

- `dig` is a DNS lookup tool.
- `A` asks for an IPv4 address record; `AAAA` asks for an IPv6 address record.
- `getent ahosts` asks your computer's normal name-lookup system for available addresses.

You will usually see a question/answer section. An A answer contains an IPv4 address; an AAAA answer contains an IPv6 address. The address returned for example.com may change and is not a CyberQuest test target.

Now inspect listening services on your own computer:

```bash
ss -lntup
```

- `ss` displays network sockets, which are the connection points programs use.
- `-l` means listening, `-n` shows numbers instead of names, `-t` selects TCP, `-u` selects UDP and `-p` shows the program when permissions allow.
- A blank result means no socket matched those filters or you may need permission to see process information.

To inspect a route, use `ip route get 192.168.77.20` only after confirming that this is the address of the named CyberQuest target in your current lab. A route result names the output interface and source address that would be used; this lookup does not test the target.

### Start a small website on your own Kali computer

Before checking whether a port is open, you need a program listening on that port. In this exercise you will start a tiny practice website on Kali itself. It will only accept connections from Kali, not from other computers.

Open a Kali terminal and create a practice folder:

~~~bash
mkdir -p ~/cyberquest-practice/network-demo
cd ~/cyberquest-practice/network-demo
~~~

- mkdir means “make directory”, another name for make a folder.
- -p creates missing folders above the final folder and does not complain if the folder already exists.
- The ~ character is a shortcut for your own home folder.
- cd means “change directory”; it moves the terminal into the folder you name.

Create a small webpage:

~~~bash
printf '<h1>My local network practice page</h1>\n' > index.html
cat index.html
~~~

The cat command should display:

~~~html
<h1>My local network practice page</h1>
~~~

The > symbol sends the text into index.html. It creates the file or replaces its contents if the same file already exists in this practice folder. The printf command treats \n as “start a new line”.

Start the website:

~~~bash
python3 -m http.server 8000 --bind 127.0.0.1
~~~

- python3 starts the Python 3 program.
- -m tells Python to run a named module as a program.
- http.server is Python's small built-in website server.
- 8000 is the numbered port where the website will listen.
- --bind 127.0.0.1 tells the website to listen only on Kali's own loopback address. Loopback means the computer communicating with itself.

You should see a message similar to “Serving HTTP on 127.0.0.1 port 8000”. Leave this terminal open. The website is now running.

Open a second Kali terminal. Check whether anything is listening on port 8000:

~~~bash
ss -lntp | grep ':8000'
~~~

You should see a line containing LISTEN, 127.0.0.1:8000 and python3. This means the website is waiting for a connection. If there is no matching line, check that the first terminal still shows the server running and that it did not display an error.

Test the local connection:

~~~bash
nc -vz 127.0.0.1 8000
~~~

- nc is Netcat, a tool that can test or make network connections.
- -v asks for a detailed result.
- -z checks whether a connection can be made without sending website content.
- 127.0.0.1 means Kali itself.
- 8000 is the port used by the practice website.

A successful result normally contains the words succeeded or open. This means that a program accepted the TCP connection. It does not prove that a different computer is reachable or that the website is secure.

To see the opposite result, stop the Python website with Ctrl+C in the first terminal and repeat the nc command. You should now see Connection refused because nothing is listening on that port. Start the Python website again before continuing to the packet-capture lesson.

Do not replace 127.0.0.1 with an unfamiliar address. When finished, stop the website with Ctrl+C in the terminal where it is running.


### TCP connection sequence

TCP normally establishes a connection using a three-step handshake:
1. client sends SYN;
2. server responds SYN/ACK;
3. client responds ACK.

After the handshake, both endpoints can exchange a reliable ordered byte stream. The connection may close with FIN/ACK sequences or be reset. A packet capture can reveal these flags, but a SYN packet alone does not prove a port is open or that a service is vulnerable.

UDP sends datagrams without TCP's connection handshake. DNS commonly uses UDP port 53 for ordinary queries, but responses may use TCP when a response is truncated or a transfer is requested. Other protocols use both TCP and UDP; always record the transport protocol with the port number.

### DNS query and routing examples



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


### Command walkthrough — inspect neighbour and route decisions

~~~bash
ip neigh
ip route get 192.168.77.20
ip route get 1.1.1.1
~~~

- ip neigh displays the local neighbour table used for link-layer reachability, commonly IPv4 ARP and IPv6 neighbour discovery.
- ip route get asks the kernel which route it would select for a destination.
- A route to the private lab VM should use the isolated virtual interface; a route to an external address may use a different interface and gateway.

The neighbour table may show REACHABLE, STALE, DELAY or FAILED. These states describe neighbour-cache resolution, not whether the remote application is healthy.


For a local test service only:

```bash
nc -vz 127.0.0.1 8000
```

`-v` requests verbose output and `-z` checks for a listener without sending application data. A connection refusal means no listener accepted the TCP connection at that address/port; a timeout may indicate filtering or routing. Do not test random public ports.

## Lesson 3 — Capture and interpret real packets

### What the packet capture should show

A **packet** is a small unit of data sent across a network. A packet capture is a saved or live view of those units. The first connection packet in a normal TCP connection usually has the SYN flag; the server replies with SYN-ACK; the client finishes with ACK.

### Prepare and save one local packet recording

A packet is a small piece of information sent across a network. A packet capture is a recording of those pieces. You will record only the website you started on your own Kali computer. This exercise does not capture your Wi-Fi network or other people's traffic.

First, make sure the local website from Lesson 2 is running on 127.0.0.1 port 8000. If it is stopped, start it again in a terminal:

~~~bash
cd ~/cyberquest-practice/network-demo
python3 -m http.server 8000 --bind 127.0.0.1
~~~

Open another Kali terminal and create a folder for the recording:

~~~bash
mkdir -p ~/cyberquest-practice/packet-captures
~~~

Start the packet recording and save it to a file:

~~~bash
sudo tcpdump -ni lo -c 20 -w "$HOME/cyberquest-practice/packet-captures/loopback-8000.pcap" 'tcp port 8000'
~~~

What each part means:

- sudo runs the packet-reading program with the permission needed to capture network traffic.
- tcpdump is the program that records the packets.
- -n keeps addresses and port numbers as numbers. It avoids looking up names.
- -i lo selects the loopback interface. This is traffic to and from Kali itself.
- -c 20 tells tcpdump to stop after 20 packets. You can also stop earlier by pressing Ctrl+C.
- -w means “write the recording to a file”. The next part is the full name and location of that file.
- The filter in quotes, tcp port 8000, keeps TCP packets where either the source or destination port is 8000.

The terminal should say it is listening on lo. Leave this terminal open while you create traffic.

In a second Kali terminal, request the local practice page:

~~~bash
curl -i http://127.0.0.1:8000/
~~~

curl is a tool for making a website request. The -i option includes the website's response headers in the display. You should see a response line such as HTTP/1.0 200 OK or HTTP/1.1 200 OK, followed by the heading “My local network practice page”.

Return to the terminal running tcpdump. If it has not stopped after 20 packets, press Ctrl+C. The final summary should report how many packets were captured. Because you used -w, the packet details were written to the saved file rather than printed as a long list.

The capture file was created with administrator permission. Give the file back to your normal Kali account and make it private:

~~~bash
sudo chown "$(id -un):$(id -gn)" "$HOME/cyberquest-practice/packet-captures/loopback-8000.pcap"
chmod 600 "$HOME/cyberquest-practice/packet-captures/loopback-8000.pcap"
ls -l "$HOME/cyberquest-practice/packet-captures/loopback-8000.pcap"
~~~

- chown changes who owns the file.
- $(id -un) prints your current username.
- $(id -gn) prints the name of your main group.
- chmod 600 restricts the file so only its owner can read and write it.
- ls -l displays the file's name, size and permissions.

The final command should show loopback-8000.pcap and a file size greater than zero. The permission letters should look like -rw-------. The file size varies depending on how many packets were captured.

### Read the packet recording you saved

Run this command on Kali:

~~~bash
tshark -r "$HOME/cyberquest-practice/packet-captures/loopback-8000.pcap" -Y 'tcp.port == 8000'
~~~

- tshark is the command-line version of Wireshark, a program used to examine packet recordings.
- -r means read the saved file. The path must be the same one used in the tcpdump command.
- -Y applies a display filter, which means only show packets matching the condition.
- tcp.port == 8000 keeps packets that use TCP port 8000.

The result is a table of packets. You should see source and destination addresses, port numbers, times and short descriptions. Both addresses should be 127.0.0.1 because you captured loopback traffic. One port should be 8000; the other is usually a temporary high-numbered port chosen by Kali.

Now show only the first connection request:

~~~bash
tshark -r "$HOME/cyberquest-practice/packet-captures/loopback-8000.pcap" -Y 'tcp.flags.syn == 1 && tcp.flags.ack == 0'
~~~

You should see a packet with [SYN] in its information. SYN is the first message in the normal TCP connection handshake. It asks the server to begin a connection. If no line appears, check that the capture file exists, that it is not empty and that the filter was typed exactly.

If tshark is not installed, check whether Kali can find it:

~~~bash
command -v tshark
~~~

If no path is printed, do not download an unknown copy. You can read the saved file with tcpdump instead:

~~~bash
tcpdump -nn -r "$HOME/cyberquest-practice/packet-captures/loopback-8000.pcap"
~~~

The -r option reads the saved capture; -nn prevents name and port lookups. The output should show numeric source/destination addresses and ports.

**Safety reminder:** capture only loopback traffic or traffic on the private CyberQuest VM network you control. Do not capture your household network or other people's traffic.

### Command walkthrough — Kali loopback only

Follow the complete “Prepare and save one local packet recording” steps above. They start the practice website, save a recording, make the file private, read it with TShark or tcpdump and show how to recognise the first TCP connection request.

The important options are:

- -i lo selects only Kali's loopback connection.
- -c 20 limits the recording to 20 packets.
- -w saves packets to the named file.
- -r reads a saved packet recording.
- -Y filters which packets TShark displays.
- tcp.flags.syn == 1 && tcp.flags.ack == 0 selects initial TCP connection requests where SYN is set and ACK is not set.

A SYN packet alone does not prove that a scan occurred or that a service is vulnerable. Check the source, destination, time and packets that follow it.

### Guided practical

Capture a local TCP connection, identify the SYN/SYN-ACK/ACK sequence and follow the stream. Record what you can see and what remains encrypted under TLS.


### Independent task

On the private CyberQuest VM network, capture one connection from Kali to a service on your disposable target. Identify the route, source/destination address, transport protocol, destination port and TCP handshake. Then calculate the target subnet's network and broadcast address independently. Do not scan any address that is not explicitly listed in your lab inventory.

### Evidence and cleanup

Record the interface, route, filter, capture start/end time and timezone, packet count and interpretation. Calculate a digital fingerprint of the saved file:

~~~bash
sha256sum "$HOME/cyberquest-practice/packet-captures/loopback-8000.pcap"
~~~

sha256sum reads the file and prints a long hexadecimal value. That value is the SHA-256 digital fingerprint of the capture file. Save it in your notes so you can later check whether the file has changed. It does not prove that the capture contains every packet or that it was collected correctly.

When finished, stop tcpdump and the local Python website by pressing Ctrl+C in the terminals where they are running. Keep the packet capture while you need the evidence. After you have saved your notes and no longer need the recording, remove only this named practice file:

~~~bash
rm "$HOME/cyberquest-practice/packet-captures/loopback-8000.pcap"
~~~

rm means remove. This exact command deletes only the named practice capture file. Do not run rm against a whole evidence folder or a path you have not checked. Keep any evidence the assignment still requires.

### Defensive connection

Penetration testers use route/port knowledge to understand reachability. SOC analysts use the same protocol knowledge to distinguish a scan, failed connection, normal client retry and a successful application session.
