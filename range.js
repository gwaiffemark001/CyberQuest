"use strict";

window.RANGE_LABS = [
  {
    id: "port-scan",
    title: "Inside the practice network",
    category: "NETWORK RECONNAISSANCE",
    time: "25–40 min",
    level: "BEGINNER",
    symbol: "⌁",
    description: "Scope a fictional office network, discover named hosts, simulate TCP and UDP probes, then interpret what an open, closed, or filtered result really means.",
    status: "READY"
  },
  {
    id: "log-analysis",
    title: "Investigate a sign-in alert",
    category: "BLUE TEAM",
    time: "10 min",
    level: "BEGINNER",
    symbol: "▣",
    description: "Review synthetic authentication events, compare repeated signals, and explain what the evidence can and cannot prove.",
    status: "READY"
  },
  {
    id: "python-data",
    title: "Automate a safe data review",
    category: "PYTHON",
    time: "30–60 min",
    level: "BEGINNER",
    symbol: "Py",
    description: "Run local Python scripts against fictional files, generate a report, and extend the script without touching real logs.",
    status: "READY"
  }
];

window.RANGE_TARGETS = {
  "range-gw": {
    address: "192.0.2.1",
    role: "Practice gateway",
    tcp: [
      { port: 22, state: "closed", service: "ssh", response: "RST received; the host responded, but no TCP listener is shown." },
      { port: 443, state: "open", service: "https", response: "SYN/ACK received; a TCP listener accepted the simulated connection." }
    ],
    udp: [
      { port: 53, state: "open", service: "domain", response: "A synthetic DNS reply was received." },
      { port: 67, state: "closed", service: "dhcp", response: "Synthetic ICMP port-unreachable response; this supports a closed result." },
      { port: 123, state: "open|filtered", service: "ntp", response: "No response. This simulation cannot distinguish an open-but-silent UDP service from filtering." }
    ],
    inspect: {}
  },
  "range-web": {
    address: "192.0.2.10",
    role: "Practice web server",
    tcp: [
      { port: 22, state: "closed", service: "ssh", response: "RST received; no TCP listener is shown at this time." },
      { port: 80, state: "open", service: "http", response: "SYN/ACK received; the simulated host accepted the TCP connection." },
      { port: 443, state: "open", service: "https", response: "SYN/ACK received; the simulated host accepted the TCP connection." },
      { port: 8080, state: "filtered", service: "http-alt", response: "No decisive response; a filtering rule or packet loss may be involved." },
      { port: 5432, state: "closed", service: "postgresql", response: "RST received; no TCP listener is shown at this time." }
    ],
    udp: [],
    inspect: {
      80: { title: "HTTP service", detail: "A plain HTTP listener is present in the fictional inventory. Ask the service owner whether it should redirect to HTTPS; do not assume the port alone proves a weakness." },
      443: { title: "HTTPS service", detail: "The fictional service uses TLS for transport protection. A port result does not verify certificate configuration, application security, or the site's trustworthiness." },
      8080: { title: "Filtered / uncertain", detail: "The probe did not establish whether an application is listening. Filtering, packet loss, or other network behavior can produce an inconclusive result." }
    }
  },
  "range-db": {
    address: "192.0.2.20",
    role: "Practice database server",
    tcp: [
      { port: 22, state: "filtered", service: "ssh", response: "No decisive response; the simulated result is filtered or otherwise uncertain." },
      { port: 443, state: "closed", service: "https", response: "RST received; no TCP listener is shown at this time." },
      { port: 5432, state: "open", service: "postgresql", response: "SYN/ACK received; a database listener is present in the fictional inventory." }
    ],
    udp: [],
    inspect: {
      5432: { title: "Database listener", detail: "A database service is exposed in the fictional inventory. Whether that is appropriate depends on the approved architecture and access controls; the scan alone does not establish a vulnerability." }
    }
  }
};

window.RANGE_CHECKPOINTS = [
  {
    question: "The TCP scan reports 8080/tcp as filtered. What is the most accurate interpretation?",
    options: [
      "The port is definitely closed",
      "The scan did not get a decisive response; filtering or other network behavior may be involved",
      "A vulnerable web application is definitely running",
      "The host is powered off"
    ],
    answer: 1,
    explanation: "Filtered means the probe did not produce enough information to determine whether the port is open or closed. A firewall, packet loss, or other network behavior may explain it; do not turn uncertainty into a finding."
  },
  {
    question: "What is the key difference between the two TCP scan models in this lab?",
    options: [
      "The connect model completes a TCP connection; the SYN model infers state from simulated handshake responses",
      "The connect model reads files; the SYN model changes passwords",
      "They always produce identical observations on every real network",
      "Neither model sends any probe in the simulation"
    ],
    answer: 0,
    explanation: "A TCP connect-style check completes the connection. A SYN-style check reasons from handshake responses without completing the same application connection. Actual behavior and visibility vary by tool, operating system, network controls, and authorization."
  },
  {
    question: "The UDP probe to port 123 receives no response. What should you report?",
    options: [
      "Definitely open",
      "Definitely closed",
      "Inconclusive: an open but silent service and filtering can look similar",
      "The server has been compromised"
    ],
    answer: 2,
    explanation: "UDP has no TCP-style handshake. A service may ignore a probe, and filtering may also suppress replies. No response alone does not prove a port is open or closed; report the uncertainty and seek authorized corroborating evidence."
  }
];
