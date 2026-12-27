"use strict";
const IS_DESKTOP_SHELL = document.querySelector('meta[name="cyberquest-runtime"]')?.content === "desktop";
const MAX_ISOLATED_TERMINAL_BUFFER = 256 * 1024;

const TRACKS = [
  { id: "foundations", name: "Foundations", symbol: "⌘", description: "Get comfortable with the systems underneath everything.", color: "green" },
  { id: "blue-team", name: "Blue team", symbol: "◉", description: "Spot suspicious signals and make calm response decisions.", color: "blue" },
  { id: "appsec", name: "Web & app security", symbol: "◇", description: "Understand common web risks and how to prevent them.", color: "amber" },
  { id: "forensics", name: "Digital forensics", symbol: "⌕", description: "Preserve evidence, check integrity, and reason from facts.", color: "purple" }
];

const MISSIONS = [
  {
    id: "linux-paths", track: "foundations", title: "Find your way around", level: "STARTER", time: "5 MIN", xp: 100, symbol: "⌘",
    summary: "Build a mental map of the command line before you start exploring.",
    intro: "You have opened a practice terminal on a fictional training machine. Before reading a file, a teammate asks where you are in the directory tree.",
    objective: "Know what the current-directory command tells you.",
    question: "Which command prints the path of your current working directory?",
    options: ["pwd", "ls", "whoami", "cd"],
    answer: 0,
    explanation: "pwd means “print working directory.” It prints your current location. ls lists directory contents, whoami prints the current user, and cd changes directories."
  },
  {
    id: "linux-permissions", track: "foundations", title: "Read a permission string", level: "STARTER", time: "6 MIN", xp: 100, symbol: "▤",
    summary: "Learn how Unix permissions describe who can read, write, or execute.",
    intro: "A teammate shares a fictional file listing: `-rw-r----- analyst security 2048 notes.txt`. You need to reason about access before handling the file.",
    objective: "Separate owner, group, and other permissions; recognize least privilege.",
    question: "Who can write to notes.txt?",
    options: ["Everyone on the system", "Only the owner (analyst)", "The owner and the security group", "Nobody"],
    answer: 1,
    explanation: "The permission bits are rw- for the owner, r-- for the group, and --- for others. Only the owner has write permission. Limiting access to the people and processes that need it is the principle of least privilege."
  },
  {
    id: "network-basics", track: "foundations", title: "A packet's first steps", level: "STARTER", time: "7 MIN", xp: 120, symbol: "⌁",
    summary: "Connect IP addresses, DNS, and ports to the job they each do.",
    intro: "A browser needs to open `learn.example.test`. Its DNS resolver looks up an address before a connection can be made.",
    objective: "Explain the relationship between a domain name and an IP address.",
    question: "What is DNS mainly doing in this situation?",
    options: ["Encrypting the web page", "Translating a domain name to an IP address", "Assigning a user account", "Choosing the browser's password"],
    answer: 1,
    explanation: "DNS (Domain Name System) helps resolve human-readable names to IP addresses. DNS lookup is not the same as encrypting traffic; HTTPS/TLS provides transport encryption for a web connection."
  },
  {
    id: "phishing-triage", track: "blue-team", title: "Pause before you click", level: "STARTER", time: "5 MIN", xp: 100, symbol: "✉",
    summary: "Practice spotting suspicious details in a fictional inbox report.",
    intro: "A colleague forwards a message claiming their mailbox will be closed in 10 minutes. It has an unexpected attachment and a sender address with a misspelled company name.",
    objective: "Identify useful warning signs and choose a safe first action.",
    question: "What is the best first response?",
    options: ["Open the attachment to see what it does", "Reply asking the sender to prove who they are", "Do not interact; report it through your organization's approved channel", "Forward it to your whole team as a warning"],
    answer: 2,
    explanation: "Urgency, an unexpected attachment, and a lookalike sender are warning signs. Avoid opening links or files; report the message using the approved process so responders can investigate safely. Do not spread the attachment."
  },
  {
    id: "log-review", track: "blue-team", title: "Read the signal in the noise", level: "STARTER", time: "8 MIN", xp: 150, symbol: "▣", terminal: true,
    summary: "Use a tiny, safe terminal simulator to review a fictional authentication log.",
    intro: "The practice machine has a made-up authentication log. Run the provided search in this simulator, then identify the address that appears most often. These documentation-only addresses do not identify real hosts.",
    objective: "Use a simple text search to find repeated failed sign-in events.",
    question: "Which source address appears most often in the failed sign-in lines?",
    options: ["192.0.2.44", "198.51.100.27", "203.0.113.8", "All appear equally often"],
    answer: 1,
    explanation: "198.51.100.27 appears twice; the others appear once. The addresses belong to documentation-only ranges reserved for examples. In real incident triage, a repeated failure is a signal to investigate in context—not proof by itself that an account was compromised.",
    terminalHelp: "Try only: help, pwd, ls, cat auth.log, or grep \"Failed password\" auth.log.",
    terminalHint: "Try: grep \"Failed password\" auth.log",
    terminalExpected: "grep \"Failed password\" auth.log",
    files: {
      "auth.log": "2026-04-04T10:01:14Z Failed password for demo from 192.0.2.44 port 5012\n2026-04-04T10:02:09Z Failed password for demo from 198.51.100.27 port 5140\n2026-04-04T10:02:31Z Failed password for demo from 198.51.100.27 port 5142\n2026-04-04T10:03:00Z Failed password for guest from 203.0.113.8 port 5201\n",
      "readme.txt": "FIELDNOTES PRACTICE IMAGE\nFictional data only. This environment is simulated."
    }
  },
  {
    id: "incident-response", track: "blue-team", title: "Contain, then investigate", level: "STARTER", time: "6 MIN", xp: 120, symbol: "◉",
    summary: "Choose a measured response when an alert needs investigation.",
    intro: "An endpoint alert says an employee's practice laptop may have run an unknown file. You are the first analyst to see the alert.",
    objective: "Prioritize containment, evidence preservation, and the response plan.",
    question: "What is the most responsible next step?",
    options: ["Delete every suspicious file and close the alert", "Follow the incident plan: notify the response team, preserve evidence, and contain as authorized", "Post the user's details in a public chat", "Ignore it until a second alert appears"],
    answer: 1,
    explanation: "Follow your organization's incident-response playbook: escalate, preserve relevant evidence, and contain systems only through authorized procedures. Hasty cleanup can destroy evidence; public disclosure can expose sensitive information."
  },
  {
    id: "https-basics", track: "appsec", title: "What the lock really means", level: "STARTER", time: "6 MIN", xp: 100, symbol: "⌑",
    summary: "Understand what HTTPS protects—and what it does not promise.",
    intro: "A student sees HTTPS in the address bar and assumes the website must be trustworthy.",
    objective: "Distinguish a protected connection from a trustworthy website.",
    question: "Which statement about HTTPS is most accurate?",
    options: ["It proves a site is honest and safe to use", "It encrypts data in transit to the site, but does not guarantee the site itself is trustworthy", "It prevents every kind of malware", "It hides the site name from the network in all cases"],
    answer: 1,
    explanation: "HTTPS uses TLS to protect the connection against eavesdropping and tampering in transit and helps authenticate the site for that domain. A malicious or misleading site can still use HTTPS, so check the domain and use good judgment."
  },
  {
    id: "input-validation", track: "appsec", title: "Treat input as untrusted", level: "STARTER", time: "7 MIN", xp: 120, symbol: "◇",
    summary: "Learn why secure apps validate input and separate data from instructions.",
    intro: "A fictional library search form accepts a search term. A developer proposes concatenating the text directly into a database query.",
    objective: "Recognize safe patterns that prevent untrusted input changing query meaning.",
    question: "What is the best defensive approach for database queries?",
    options: ["Trust the browser to send harmless input", "Use parameterized queries and validate input according to the expected format", "Hide the search box from users", "Remove punctuation from every string and concatenate anyway"],
    answer: 1,
    explanation: "Parameterized queries keep the query structure separate from user-supplied values. Server-side validation enforces the application's rules. Client-side checks are useful for usability but can be bypassed, so they are not a security boundary."
  },
  {
    id: "output-encoding", track: "appsec", title: "Make untrusted text inert", level: "STARTER", time: "7 MIN", xp: 120, symbol: "⌑",
    summary: "See how context-aware output encoding helps protect web pages.",
    intro: "A profile page displays a user's chosen display name. The page inserts that value into HTML without treating it as untrusted text.",
    objective: "Choose the right defense for user-controlled text shown in a browser.",
    question: "What helps prevent untrusted text from being interpreted as page code?",
    options: ["Context-appropriate output encoding and safe templating", "Making every account name public", "Only checking the text in the browser", "Turning off browser updates"],
    answer: 0,
    explanation: "Context-aware output encoding and safe templating make user input display as text instead of being interpreted as markup or script. Validate input too, and use additional controls such as Content Security Policy as defense in depth."
  },
  {
    id: "hash-integrity", track: "forensics", title: "A fingerprint for a file", level: "STARTER", time: "6 MIN", xp: 100, symbol: "⌗",
    summary: "Understand what a cryptographic hash can tell an investigator.",
    intro: "A responder records a SHA-256 digest when collecting a practice evidence file, then computes a digest again before analysis.",
    objective: "Use hashes to check data integrity without overstating what they prove.",
    question: "If both digest values match, what can you reasonably conclude?",
    options: ["The file is definitely harmless", "The file's contents are very likely unchanged between those checks", "The file was written by a known person", "The original computer was never compromised"],
    answer: 1,
    explanation: "A matching cryptographic hash is strong evidence that the file contents are unchanged between the two checks. A hash does not establish who created a file, whether it is safe, or whether the system was compromised."
  },
  {
    id: "evidence-handling", track: "forensics", title: "Keep evidence trustworthy", level: "STARTER", time: "6 MIN", xp: 120, symbol: "⌕",
    summary: "Practice the basics of evidence handling and chain of custody.",
    intro: "You are asked to collect a device from a fictional training lab after an incident. Another teammate wants to browse its files before documenting anything.",
    objective: "Protect evidence integrity and make actions repeatable.",
    question: "What should happen first under an approved evidence procedure?",
    options: ["Explore files casually to find something interesting", "Document the collection, preserve the original, record access, and follow the approved procedure", "Rename files to make them easier to find", "Send the device to a personal email account"],
    answer: 1,
    explanation: "Follow the organization's legal and technical procedures: document collection and handling, protect originals, limit access, and maintain a chain of custody. Forensic methods vary by situation and jurisdiction, so do not improvise outside your authority."
  },
  {
    id: "data-classification", track: "forensics", title: "Handle information with care", level: "STARTER", time: "5 MIN", xp: 100, symbol: "▧",
    summary: "Match information sensitivity to appropriate handling.",
    intro: "A project folder contains a fictional export with names, email addresses, and account details. A classmate suggests uploading it to a public file-sharing service for convenience.",
    objective: "Apply data minimization and approved storage practices.",
    question: "What is the safest choice?",
    options: ["Upload it if the file name is vague", "Use only an approved, access-controlled location and share the minimum necessary", "Post it temporarily and remove it later", "Send it to a personal account for backup"],
    answer: 1,
    explanation: "Use approved storage and access controls, share only what is needed, and follow your organization's retention and privacy rules. Even fictional examples are a good place to practice data minimization."
  }
];

const CAREERS = window.CYBERQUEST_CAREERS || [];
const FOUNDATION_PATHS = window.CYBERQUEST_FOUNDATIONS || [];
const FOUNDATION_IDS = new Set(FOUNDATION_PATHS.map((item) => item.id));
const STUDY_SEQUENCE = window.CyberQuestStudySequence;

const GLOSSARY = [
  ["IP address", "A numeric address used to identify an endpoint on an IP network. Documentation ranges in the simulator are reserved for examples."],
  ["Port", "A number used by transport protocols to direct traffic to an application or service on a host."],
  ["DNS", "The distributed naming system that helps resolve domain names to records such as IP addresses."],
  ["Least privilege", "Give a user, application, or process only the access it needs—and no more."],
  ["MFA", "Multi-factor authentication combines different factor types, such as something you know and something you have."],
  ["Hash", "A fixed-length digest produced by a hash function. A secure hash helps check integrity; it is not encryption."],
  ["Phishing", "A deceptive message intended to trick someone into revealing information, transferring money, or taking another unsafe action."],
  ["Incident response", "A coordinated process to prepare for, detect, contain, investigate, recover from, and learn from security incidents."],
  ["Parameterization", "A way to pass data separately from a query's instructions, helping prevent input from changing the query structure."],
  ["Chain of custody", "A documented record of who collected, accessed, transferred, or stored evidence, and when."],
  ["TLS", "A protocol that protects data in transit and authenticates a server's domain for a connection when properly configured."],
  ["Scope & authorization", "Written permission and clear boundaries that define which systems, methods, and dates a security test may cover."]
];

const STORAGE_KEY = "fieldnotes.cyber-range.progress.v1";
const SETUP_WIZARD_DISMISSED_KEY = "cyberquest.setup-wizard-dismissed.v1";
const STORAGE_VERSION = 4;
const INITIAL_STATE = { version: STORAGE_VERSION, completed: [], completedLabs: [], courseUnits: [], completedLessons: [], completedPractice: [], completedExpertLessons: [], xp: 0, notes: "", lastVisit: "", visitDays: [], selectedCareerId: null };
let setupWizardStorageError = "";
function initialView() {
  try {
    return localStorage.getItem(SETUP_WIZARD_DISMISSED_KEY) === "true" ? "home" : "sequence";
  } catch (error) {
    setupWizardStorageError = error.message || "Browser storage is unavailable.";
    return "sequence";
  }
}
let state = readState();
let activeView = initialView();
let activeTrackFilter = "all";
let activeCourseModuleId = (COURSE_MODULES.find((module) => !state.courseUnits.includes(module.id)) || COURSE_MODULES[0]).id;
let activeCourseLessonIndex = 0;
let activeRangeLabId = null;
let rangeSession = newRangeSession();
let activeExpertModuleId = "";
let activeExpertCareerId = "all";
let expertFeedback = "";
let localRange = { baseUrl: "http://127.0.0.1:8765", token: "", catalog: null, busy: false, message: "Not connected to the local lab manager." };
let desktopSidecar = { address: "http://127.0.0.1:8765", token: "", error: "", ready: false };
window.CYBERQUEST_DESKTOP_RUNTIME = { enabled: IS_DESKTOP_SHELL, ready: false, error: "Starting the local sidecar…" };
let setupReadiness = { step: 0, browserBusy: false, browserVerification: null, diagnostics: null, busy: false, error: "" };
let missionSearch = "";
let toastTimer;
let terminalRanFor = "";
let activeExplanationLevel = "simple";
let courseSearch = "";
let glossarySearch = "";
let documentLibrary = {
  entries: null,
  query: "",
  selectedPath: "./LEARNER_HANDBOOK.md",
  content: new Map(),
  loadingIndex: false,
  loadingPath: "",
  error: "",
  requestId: 0
};
let pythonSandbox = { baseUrl: "http://127.0.0.1:8765", token: "", sessionId: "", capabilities: null };
let pyodideRunner = {
  worker: null,
  ready: false,
  running: false,
  pendingRun: null,
  runId: 0,
  timeoutId: 0,
  loadTimeoutId: 0,
  status: "Bundled Pyodide 0.29.3 is ready to start locally.",
  output: "No code has run yet."
};
let isolatedTerminal = {
  baseUrl: "http://127.0.0.1:8765",
  token: "",
  sessionId: "",
  provider: "bubblewrap",
  rangeId: "",
  cursor: 0,
  state: "",
  polling: false,
  terminal: null,
  fitAddon: null,
  resizeObserver: null,
  outputHistory: "",
  inputQueue: "",
  inputSending: false,
  inputPromise: null,
  pollPromise: null,
  generation: 0,
  actionPending: false,
  resizeTimer: 0
};

function emptyState() {
  return { ...INITIAL_STATE, completed: [], completedLabs: [], courseUnits: [], completedLessons: [], completedPractice: [], completedExpertLessons: [], visitDays: [] };
}

function newRangeSession() {
  return { scopeRead: false, hostsEnumerated: false, scans: [], inspectedHttps: false, checkpoints: [], currentCheckpoint: 0, finished: false };
}

function readState() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
    if (!saved || typeof saved !== "object") return emptyState();
    const savedVersion = Number(saved.version || 1);
    if (savedVersion > STORAGE_VERSION) {
      console.warn("CyberQuest found a newer local progress format and kept the safe legacy fields.");
    }
    const completed = Array.isArray(saved.completed) ? saved.completed.filter((id) => MISSIONS.some((mission) => mission.id === id)) : [];
    const completedLabs = Array.isArray(saved.completedLabs) ? saved.completedLabs.filter((id) => RANGE_LABS.some((lab) => lab.id === id)) : [];
    const courseUnits = Array.isArray(saved.courseUnits) ? saved.courseUnits.filter((id) => COURSE_MODULES.some((module) => module.id === id)) : [];
    const completedLessons = Array.isArray(saved.completedLessons) ? saved.completedLessons.filter((key) => {
      if (typeof key !== "string") return false;
      const [moduleId, lessonIndex] = key.split(":");
      const module = COURSE_MODULES.find((item) => item.id === moduleId);
      return Boolean(module && Number.isInteger(Number(lessonIndex)) && Number(lessonIndex) >= 0 && Number(lessonIndex) < module.lessons.length);
    }) : [];
    const completedPractice = Array.isArray(saved.completedPractice)
      ? saved.completedPractice.filter((id) => COURSE_MODULES.some((module) => module.id === id))
      : [];
    const expertModules = window.CYBERQUEST_EXPERT_TRACK?.modules || [];
    const completedExpertLessons = Array.isArray(saved.completedExpertLessons)
      ? saved.completedExpertLessons.filter((id) => expertModules.some((item) => item.id === id)) : [];
    const xp = Number.isFinite(saved.xp) && saved.xp >= 0 ? saved.xp : 0;
    return {
      ...INITIAL_STATE,
      version: STORAGE_VERSION,
      completed: [...new Set(completed)],
      completedLabs: [...new Set(completedLabs)],
      courseUnits: [...new Set(courseUnits)],
      completedLessons: [...new Set(completedLessons)],
      // Previously passed modules are treated as practice-complete so this update never resets learner progress.
      completedPractice: [...new Set([...completedPractice, ...courseUnits])],
      completedExpertLessons: [...new Set(completedExpertLessons)],
      xp,
      notes: typeof saved.notes === "string" ? saved.notes : "",
      lastVisit: typeof saved.lastVisit === "string" ? saved.lastVisit : "",
      visitDays: Array.isArray(saved.visitDays) ? saved.visitDays.filter((day) => typeof day === "string").slice(-30) : [],
      selectedCareerId: CAREERS.some((career) => career.id === saved.selectedCareerId) ? saved.selectedCareerId : null
    };
  } catch (error) {
    console.error("Could not load saved CyberQuest progress.", error);
    return emptyState();
  }
}

function saveState(message) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...state, version: STORAGE_VERSION }));
    if (message) showToast(message);
    return true;
  } catch (error) {
    console.error("Could not save CyberQuest progress.", error);
    showToast("Couldn't save to this browser. Check storage settings; your current page is still usable.");
    return false;
  }
}

function todayKey() {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function registerVisit() {
  const today = todayKey();
  if (state.lastVisit !== today) {
    state.lastVisit = today;
    state.visitDays = [...new Set([...state.visitDays, today])].slice(-30);
    saveState();
  }
}

function safeText(value) {
  return String(value).replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);
}

function completedCount(trackId) {
  return MISSIONS.filter((mission) => state.completed.includes(mission.id) && (!trackId || mission.track === trackId)).length;
}

function trackProgress(trackId) {
  const total = MISSIONS.filter((mission) => mission.track === trackId).length;
  return `${completedCount(trackId)}/${total}`;
}

function progressPercent() {
  return Math.round((state.completed.length / MISSIONS.length) * 100);
}

function updateSidebar() {
  const count = state.completed.length;
  document.getElementById("side-completed").textContent = count;
  document.getElementById("side-percent").textContent = `${progressPercent()}%`;
  document.getElementById("side-progress-bar").style.width = `${progressPercent()}%`;
  const courseCount = document.getElementById("nav-course-count");
  if (courseCount) courseCount.textContent = `${FOUNDATION_PATHS.filter((item) => state.courseUnits.includes(item.id)).length}/${FOUNDATION_PATHS.length}`;
  document.getElementById("profile-avatar").textContent = state.xp ? String(Math.min(9, Math.floor(state.xp / 300) + 1)) : "A";
}

function courseSequenceForScope(scope = "all") {
  const foundationIds = FOUNDATION_PATHS.map((item) => item.id);
  const career = CAREERS.find((item) => item.id === state.selectedCareerId);
  const routeIds = (scope === "career" || scope === "all") && career
    ? [...foundationIds, ...career.moduleIds]
    : foundationIds;
  return STUDY_SEQUENCE.buildDependencySequence(routeIds, COURSE_MODULES);
}

function activeCourseScope() {
  if (activeView === "foundations") return "foundations";
  if (activeView === "career") return "career";
  return "all";
}

function foundationsComplete() {
  return FOUNDATION_PATHS.every((item) => state.courseUnits.includes(item.id));
}

function careerCourseComplete(careerId = state.selectedCareerId) {
  if (!careerId) return false;
  const career = CAREERS.find((item) => item.id === careerId);
  if (!career) return false;
  const sequence = STUDY_SEQUENCE.buildDependencySequence(
    [...FOUNDATION_PATHS.map((item) => item.id), ...career.moduleIds],
    COURSE_MODULES
  );
  return sequence.every((id) => state.courseUnits.includes(id));
}

function canOpenCourseModule(moduleId, scope = activeCourseScope()) {
  return STUDY_SEQUENCE.canOpen(courseSequenceForScope(scope), moduleId, state.courseUnits, COURSE_MODULES);
}

function nextCourseModule(scope = activeCourseScope()) {
  const id = STUDY_SEQUENCE.firstIncomplete(courseSequenceForScope(scope), state.courseUnits);
  return COURSE_MODULES.find((module) => module.id === id) || null;
}

function canOpenCourseLesson(moduleId, lessonIndex) {
  const module = COURSE_MODULES.find((item) => item.id === moduleId);
  if (!module || !Number.isInteger(lessonIndex) || lessonIndex < 0 || lessonIndex >= module.lessons.length) return false;
  if (state.courseUnits.includes(moduleId)) return true;
  const key = `${moduleId}:${lessonIndex}`;
  if (state.completedLessons.includes(key)) return true;
  return module.lessons.slice(0, lessonIndex)
    .every((lesson, index) => state.completedLessons.includes(`${moduleId}:${index}`));
}

function firstIncompleteCourseLesson(module) {
  if (state.courseUnits.includes(module.id)) return -1;
  return module.lessons.findIndex((lesson, index) => !state.completedLessons.includes(`${module.id}:${index}`));
}

const MODULE_LAB_GUIDANCE = Object.freeze({
  "path-linux": {
    view: "commandlab", button: "Open Command Laboratory",
    title: "Genuine Linux Bash practice",
    description: "Use the isolated Bash terminal after you understand navigation, files, permissions and basic shell syntax. The browser Command Gym remains available for command recall.",
    environment: "A supported Linux host with the CyberQuest sidecar and Bubblewrap. The analyst workstation additionally needs a running local range and Docker or rootless Podman."
  },
  "networking": {
    view: "range", button: "Open offline network range",
    title: "Offline network fundamentals lab",
    description: "Practise identifying fictional hosts, services and protocol behaviour. The browser range is simulated and cannot contact a real network.",
    environment: "Browser only. No container engine, VM or internet connection is needed."
  },
  "path-networking": {
    view: "range", button: "Open network analysis range",
    title: "Guided network analysis range",
    description: "Apply addressing, routing and packet-analysis knowledge to the supplied fictional range. Record observations and uncertainty rather than guessing from a port number.",
    environment: "Browser simulator for the introductory range; the analyst workstation requires a supported local Docker or rootless Podman setup."
  },
  "path-authorized-assessment": {
    view: "range", button: "Open scope-controlled range",
    title: "Scope-controlled assessment practice",
    description: "Use the supplied fictional range to practise written scope, proportionate observation, verification and reporting. Do not substitute a public IP or real target.",
    environment: "Browser-only simulated range. No real network scanning is performed."
  },
  "path-web-security": {
    view: "labs", button: "Open guided web security labs",
    title: "Local web security workshop",
    description: "Compare intentionally vulnerable and corrected examples using fictional records. Follow the exercise scope and focus on explaining the cause and remediation.",
    environment: "The browser explanations are available offline. The local multi-service workshop requires the optional local container runtime."
  },
  "path-blue-team": {
    view: "labs", button: "Open blue-team practice",
    title: "Blue-team incident range",
    description: "Investigate the synthetic events, correlate evidence, record confidence and prepare a handoff. Alerts are leads to investigate, not verdicts.",
    environment: "Browser exercises are available first. The live analyst workstation requires a supported local Docker or rootless Podman range."
  },
  "path-forensics": {
    view: "labs", button: "Open evidence analysis labs",
    title: "Digital forensics evidence lab",
    description: "Practise evidence inventory, hashing, timeline reasoning and report writing with the supplied fictional case. Preserve originals and work on derived copies.",
    environment: "The supplied evidence and browser lessons work offline. Real Bash/TShark practice requires the optional isolated analyst workstation."
  },
  "path-active-directory": {
    documentPath: "./labs/windows-ad/README.md",
    title: "Windows and Active Directory practice",
    description: "Build the private Windows domain lab only after reviewing its network boundary, guest requirements and exercise instructions.",
    environment: "Ubuntu KVM/libvirt, supported firmware/TPM components, and learner-supplied appropriately licensed Windows Server and Windows client media."
  }
});

function renderModuleLabGuidance(moduleId, checkpointPassed) {
  const guidance = MODULE_LAB_GUIDANCE[moduleId];
  if (!guidance) return "";
  const action = guidance.documentPath
    ? `<button class="button button-secondary button-small" data-document-path="${safeText(guidance.documentPath)}" ${checkpointPassed ? "" : "disabled"}>Read lab setup →</button>`
    : `<button class="button button-secondary button-small" data-view="${safeText(guidance.view)}" ${checkpointPassed ? "" : "disabled"}>${safeText(guidance.button)} →</button>`;
  return `<section class="module-lab-readiness ${checkpointPassed ? "ready" : "locked"}" aria-label="Lab readiness">
    <div class="module-lab-readiness-copy">
      <span class="eyebrow">${checkpointPassed ? "NEXT STEP · LAB PREREQUISITE MET" : "LAB STEP · COMPLETE THIS TOPIC FIRST"}</span>
      <h3>${safeText(guidance.title)}</h3>
      <p>${safeText(guidance.description)}</p>
      <p><strong>Environment:</strong> ${safeText(guidance.environment)}</p>
      <ol>
        <li>Finish every lesson and the topic practice.</li>
        <li>Pass this module checkpoint.</li>
        <li>Read the lab scope and confirm the required environment before starting.</li>
      </ol>
    </div>
    <div class="module-lab-readiness-action">
      <span class="tag ${checkpointPassed ? "tag-green" : ""}">${checkpointPassed ? "READY TO PREPARE" : "LOCKED"}</span>
      ${action}
    </div>
  </section>`;
}

function selectedExpertRoute() {
  return window.CYBERQUEST_EXPERT_TRACK?.careerRoutes?.[state.selectedCareerId] || [];
}

function canOpenExpertModule(moduleId) {
  const route = selectedExpertRoute();
  if (!route.includes(moduleId)) return false;
  if (state.completedExpertLessons.includes(moduleId)) return true;
  if (!careerCourseComplete()) return false;
  return STUDY_SEQUENCE.canOpen(route, moduleId, state.completedExpertLessons);
}

function expertAccessMessage() {
  if (!foundationsComplete()) {
    const next = nextCourseModule("foundations");
    return `Complete the ${FOUNDATION_PATHS.length} shared foundation checkpoints first.${next ? ` Continue with “${next.title}”.` : ""}`;
  }
  if (!state.selectedCareerId) return "Choose a specialist career after completing the shared foundations.";
  if (!careerCourseComplete()) {
    const next = nextCourseModule("career");
    return `Finish your selected career's ordered course checkpoints first.${next ? ` Continue with “${next.title}”.` : ""}`;
  }
  return "";
}

function setView(view) {
  let blockedMessage = "";
  if (view === "career" && !foundationsComplete()) {
    activeCourseModuleId = nextCourseModule("foundations")?.id || FOUNDATION_PATHS[0]?.id || "";
    view = "foundations";
    blockedMessage = "Complete the shared foundations before starting a specialist course.";
  } else if (view === "career" && !state.selectedCareerId) {
    view = "careerhub";
    blockedMessage = "Choose a career before opening a specialist workspace.";
  }
  activeView = view;
  if (view === "expert" && activeExpertCareerId === "all" && state.selectedCareerId) activeExpertCareerId = state.selectedCareerId;
  const labels = { expert: "EXPERT TRACK", home: "OVERVIEW", sequence: "STUDY SEQUENCE", foundations: "COMMON FOUNDATIONS", learn: "MY ORDERED COURSE", careerhub: "CHOOSE A CAREER", career: "MY CAREER WORKSPACE", setup: "SETUP & READINESS", resources: "CAREER RESOURCES", labs: "LABS & PRACTICE", documents: "GUIDES & DOCUMENTS", range: "CYBER RANGE", commandlab: "COMMAND LABORATORY", missions: "MISSION BOARD", paths: "CHOOSE A CAREER", notebook: "FIELD GUIDE", progress: "YOUR PROGRESS" };
  document.getElementById("breadcrumb-current").textContent = labels[view] || "OVERVIEW";
  const navView = ({ expert: "expert", paths: "careerhub", learn: "foundations", range: "labs", missions: "labs" })[view] || view;
  document.querySelectorAll(".main-nav [data-nav]").forEach((item) => item.classList.toggle("active", item.dataset.nav === navView));
  document.getElementById("sidebar").classList.remove("open");
  renderView();
  if (blockedMessage) showToast(blockedMessage);
}

function showToast(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.add("show");
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove("show"), 2600);
}

function trackCard(track) {
  return `<article class="track-card">
    <div class="track-card-top"><span class="track-symbol">${track.symbol}</span><span class="tag">${trackProgress(track.id)} DONE</span></div>
    <h3>${safeText(track.name)}</h3><p>${safeText(track.description)}</p>
    <div class="track-meta"><span>${MISSIONS.filter((mission) => mission.track === track.id).length} missions</span><button type="button" data-track-open="${track.id}" aria-label="Explore ${safeText(track.name)} missions">Explore →</button></div>
  </article>`;
}

function missionCard(mission) {
  const done = state.completed.includes(mission.id);
  const track = TRACKS.find((item) => item.id === mission.track);
  return `<article class="mission-card ${done ? "completed" : ""}">
    <span class="mission-icon">${mission.symbol}</span>
    <span><h3>${safeText(mission.title)}</h3><p>${safeText(mission.summary)}</p></span>
    <span class="mission-card-meta"><span class="tag">${safeText(track.name)}</span><span>${mission.time}</span><span class="status-check">${done ? "✓" : "·"}</span></span>
    <button class="mission-card-open" type="button" data-mission="${mission.id}" aria-label="Open mission: ${safeText(mission.title)}">Open mission →</button>
  </article>`;
}

function renderHome() {
  const next = MISSIONS.find((mission) => !state.completed.includes(mission.id)) || MISSIONS[0];
  const nextModule = nextCourseModule(state.selectedCareerId ? "career" : "foundations");
  const today = todayKey();
  const checkedIn = state.visitDays.includes(today);
  const currentCareer = CAREERS.find((career) => career.id === state.selectedCareerId) || null;
  const foundationComplete = foundationsComplete();
  const startView = !foundationComplete ? "foundations" : !currentCareer ? "careerhub" : "career";
  const startLabel = !foundationComplete ? "Start here: shared foundations" : !currentCareer ? "Next: choose a career" : "Continue my career course";
  const coursePromoTitle = nextModule?.title || (foundationComplete && !currentCareer ? "Your foundations are complete — choose a career" : "Your selected course route is complete");
  const coursePromoText = nextModule?.overview || (foundationComplete && !currentCareer
    ? "The shared foundations are complete. Compare the career options, choose one route, then continue through its specialist lessons in order."
    : "Your selected route is complete. Review lessons, continue to the Expert Track, or practise with the clearly labelled labs.");
  return `<div class="welcome-row">
    <div class="welcome-copy"><div class="eyebrow">YOUR CYBERSECURITY JOURNEY</div><h1>Learn the shared basics. Then specialize.</h1><p class="subhead">CyberQuest is now organized as a common foundation, a career choice, then a focused specialist workspace with its own resources and practice.</p></div>
    <button class="button button-primary" data-view="${startView}">${startLabel} <span>→</span></button>
  </div>
  <div class="journey-stage-grid"><article><span>STAGE 1</span><h2>Common foundations</h2><p>Understand computers, systems, networks, programming and security basics.</p><button class="text-link" data-view="foundations">Open foundation sequence →</button></article><article><span>STAGE 2</span><h2>Choose a career</h2><p>Compare real work roles and select an area that interests you.</p><button class="text-link" data-view="careerhub">Explore career options →</button></article><article><span>STAGE 3</span><h2>Your specialist workspace</h2><p>${currentCareer ? `Currently selected: ${safeText(currentCareer.name)}.` : "Your chosen specialist courses, tools, projects and resources will appear here."}</p><button class="text-link" data-view="career">${currentCareer ? "Continue career workspace →" : "Choose a career first →"}</button></article></div>
  <div class="feature-callout command-feature"><div><div class="eyebrow">PRACTICE HUB</div><h2>Linux command practice is ready when you are.</h2><p>Build command fluency through 122 short, ordered challenges. The in-browser practice starts immediately; genuine isolated Bash is optional.</p></div><button class="button button-primary" data-view="commandlab">Start Linux command challenges →</button></div>
  <div class="stats-grid">
    <div class="stat-card"><span class="stat-icon">◈</span><div class="stat-label">MISSIONS COMPLETE</div><div class="stat-value">${state.completed.length}<small>/ ${MISSIONS.length}</small></div></div>
    <div class="stat-card"><span class="stat-icon">✳</span><div class="stat-label">FIELD XP</div><div class="stat-value">${state.xp}<small>points earned</small></div></div>
    <div class="stat-card"><span class="stat-icon">▰</span><div class="stat-label">COURSE UNITS</div><div class="stat-value">${state.courseUnits.length}<small>/ ${COURSE_MODULES.length}</small></div></div>
    <div class="stat-card"><span class="stat-icon">⌂</span><div class="stat-label">YOUR STUDY DAYS</div><div class="stat-value">${state.visitDays.length}<small>days logged</small></div></div>
  </div>
  <section class="course-promo"><div><span class="tag tag-green">GUIDED · BEGINNER FRIENDLY</span><h2>${safeText(coursePromoTitle)}</h2><p>${safeText(coursePromoText)}</p><div class="course-promo-meta">${state.courseUnits.length} of ${COURSE_MODULES.length} course checkpoints passed <span>·</span> Python labs included</div></div><div class="course-promo-actions"><button class="button button-secondary button-small" data-view="range">Enter simulated range →</button><button class="button button-primary button-small" data-view="sequence">Open study sequence →</button></div></section>
  <div class="dashboard-grid">
    <article class="feature-card"><div class="feature-top"><span class="tag tag-green">✦ NEXT UP FOR YOU</span><span class="mission-number">${String(MISSIONS.indexOf(next) + 1).padStart(2, "0")} / ${String(MISSIONS.length).padStart(2, "0")}</span></div>
      <h2>${safeText(next.title)}</h2><p>${safeText(next.summary)} A short, focused challenge with an explanation after every answer.</p>
      <div class="feature-bottom"><span class="tag">${next.time} <span>·</span> +${next.xp} XP</span><button class="button button-primary button-small" data-mission="${next.id}">${state.completed.includes(next.id) ? "Replay mission" : "Begin mission"} <span>→</span></button></div>
    </article>
    <article class="streak-card"><div class="section-title-row"><h2>Your rhythm</h2><span class="tag">${checkedIn ? "TODAY LOGGED" : "NO PRESSURE"}</span></div>
      <div class="streak-graphic"><span class="streak-number">${state.visitDays.length}</span><span class="streak-copy">study days<br>on your own terms</span></div>
      <div class="week-row">${["M", "T", "W", "T", "F", "S", "S"].map((day, index) => {
        const date = new Date(); const mondayOffset = (date.getDay() + 6) % 7; date.setDate(date.getDate() - mondayOffset + index);
        const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
        return `<span class="week-day ${key === today ? "today" : ""} ${state.visitDays.includes(key) ? "done" : ""}"><span>${day}</span><i></i></span>`;
      }).join("")}</div>
      <div class="streak-foot">No streaks to lose, no rush. Come back when it works for you.</div>
    </article>
  </div>
  <section class="section-block"><div class="section-heading"><div><h2>Choose a learning track</h2><p>Start with fundamentals, or follow the curiosity that brought you here.</p></div><button class="text-link" data-view="missions">All missions →</button></div>
    <div class="track-grid">${TRACKS.map(trackCard).join("")}</div>
  </section>
  <div class="callout"><strong>Practice responsibly.</strong> Everything here is fictional and simulated. Security testing outside a lab requires explicit permission and a clearly agreed scope.</div>`;
}

function linkGlossaryTerms(escapedText) {
  const combined = [...GLOSSARY, ...(window.ACADEMY_GLOSSARY || [])];
  const unique = [...new Map(combined.map(([term, definition]) => [term.toLowerCase(), [term, definition]])).values()];
  const entries = unique.filter(([term]) => term.trim().length >= 3).sort((a, b) => b[0].length - a[0].length);
  if (!entries.length) return escapedText;
  const alternatives = entries.map(([term]) => safeText(term).replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  const matcher = new RegExp(`(^|[^A-Za-z0-9])(${alternatives.join("|")})(?=$|[^A-Za-z0-9])`, "gi");
  const canonical = new Map(entries.map(([term, definition]) => [safeText(term).toLowerCase(), term]));
  const used = new Set();
  return escapedText.split(/(&lt;code&gt;[\s\S]*?&lt;\/code&gt;)/gi).map((segment) => {
    if (/^&lt;code&gt;/i.test(segment)) return segment;
    return segment.replace(matcher, (whole, prefix, match) => {
      const key = match.toLowerCase();
      const term = canonical.get(key);
      if (!term || used.has(key)) return whole;
      used.add(key);
      return `${prefix}<button type="button" class="glossary-term-link" data-glossary-term="${safeText(term)}" aria-label="Explain ${safeText(term)}">${match}</button>`;
    });
  }).join("");
}

function courseMarkup(text) {
  const markup = linkGlossaryTerms(safeText(text))
    .replace(/&lt;code&gt;/g, "<code>")
    .replace(/&lt;\/code&gt;/g, "</code>")
    .replace(new RegExp(String.fromCharCode(96) + "([^" + String.fromCharCode(96) + "]+)" + String.fromCharCode(96), "g"), "<code>$1</code>")
    .replace(/&lt;br\s*\/?&gt;/gi, "<br>");
  return markup.replace(new RegExp("<code>([^<]+)</code>", "g"), (codeMarkup, commandText) => {
    const notes = window.CYBERQUEST_COMMAND_REFERENCE?.explain(commandText) || [];
    if (!notes.length) return codeMarkup;
    const explanations = notes.map((item) =>
      "<span><code>" + safeText(item.command + " " + item.flag + (item.value ? " " + item.value : "")) + "</code> " + safeText(item.description) + "</span>"
    ).join("");
    return codeMarkup + "<span class=\"inline-command-flag-help\" aria-label=\"Command option explanations\">" + explanations + "</span>";
  });
}

function renderLessonExample(example) {
  if (typeof example === "string") {
    return `<div class="lesson-example"><strong>Worked example</strong><p>${courseMarkup(example).replace(/\n/g, "<br>")}</p></div>`;
  }
  if (!example || typeof example !== "object") return "";
  const files = Array.isArray(example.files) ? example.files : [];
  const artifacts = Array.isArray(example.artifacts) ? example.artifacts : [];
  const optionSource = [
    example.script?.language === "bash" ? example.script.content : "",
    example.command || ""
  ].filter(Boolean).join("\n");
  return `<div class="lesson-example lesson-example-worked"><strong>Worked example</strong>
    ${example.context ? `<p class="lesson-example-context">${courseMarkup(example.context)}</p>` : ""}
    ${files.map((file) => `<div class="lesson-example-file"><span>${safeText(file.label || "File")} · <code>${safeText(file.path)}</code></span><pre><code>${safeText(file.content)}</code></pre></div>`).join("")}
    ${example.script ? `<div class="lesson-example-file"><span>Save as · <code>${safeText(example.script.path)}</code></span><pre><code class="language-${safeText(example.script.language || "python")}">${safeText(example.script.content)}</code></pre></div>` : ""}
    ${optionSource ? (window.CYBERQUEST_COMMAND_REFERENCE?.renderNotes(optionSource) || "") : ""}
    ${example.command ? `<p class="lesson-example-instruction"><strong>Run in the practice folder:</strong> <code>${safeText(example.command)}</code></p>` : ""}
    ${example.output ? `<div class="lesson-example-file"><span>Expected result</span><pre><code>${safeText(example.output)}</code></pre></div>` : ""}
    ${artifacts.map((file) => `<div class="lesson-example-file"><span>Created file · <code>${safeText(file.path)}</code></span><pre><code>${safeText(file.content)}</code></pre></div>`).join("")}
    ${example.explanation ? `<p class="lesson-example-context">${courseMarkup(example.explanation)}</p>` : ""}
  </div>`;
}

function renderPythonLab() {function renderPythonLab() {
  return `<section class="python-lab-pack"><div class="lab-pack-head"><span class="career-symbol">Py</span><div><h3>Offline Python practice pack</h3><p>Real Python 3 scripts that read fictional sample files and write reports locally. Standard library only—no packages or internet.</p></div></div>
    <section class="python-sandbox" aria-labelledby="python-sandbox-title">
      <div class="section-title-row"><h3 id="python-sandbox-title">Isolated Python workspace</h3><span class="tag">${pythonSandbox.sessionId ? "CONNECTED" : "LOCAL SIDECAR REQUIRED"}</span></div>
      <p>On supported Linux systems, Python runs in a disposable Bubblewrap sandbox with no network, a private workspace and resource limits. Each run has a learner-selected one-, two- or five-second maximum. It does not run in this browser tab or directly on the host. This mode is unavailable on Windows until a tested VM/container provider is configured.</p>
      ${IS_DESKTOP_SHELL
        ? `<p class="section-intro">The desktop app manages its authenticated Linux sidecar locally. ${safeText(desktopSidecar.error || (desktopSidecar.ready ? "Sidecar is running; connect to create a temporary isolated session." : "Starting the local sidecar…"))}</p><button class="button button-secondary button-small" data-python-action="connect" ${desktopSidecar.ready ? "" : "disabled"}>Connect &amp; create isolated Python session</button>`
        : `<div class="python-connect-row"><label>Sidecar address<input id="python-sidecar-url" type="url" value="${safeText(pythonSandbox.baseUrl)}" autocomplete="url" aria-label="Local sidecar address"></label><label>Private launch token<input id="python-sidecar-token" type="password" value="" autocomplete="off" spellcheck="false" aria-label="Private sidecar token"></label><button class="button button-secondary button-small" data-python-action="connect">Connect &amp; create session</button></div>`}
      <label class="python-editor-label" for="python-code">Python code to run</label>
      <textarea id="python-code" class="python-code-editor" spellcheck="false" autocapitalize="off" autocomplete="off" aria-label="Python code editor">from pathlib import Path

case_name = input("Name this practice case: ")
report = Path("case-report.txt")
report.write_text(f"Case: {case_name}\\n", encoding="utf-8")
print(report.read_text(encoding="utf-8"))</textarea>
      <label class="python-editor-label" for="python-stdin">Standard input for input() prompts</label>
      <textarea id="python-stdin" class="python-stdin" aria-label="Python standard input">fictional authentication log review</textarea>
      <div class="python-action-row"><label class="python-timeout-label" for="python-timeout">Time limit</label><select id="python-timeout" aria-label="Python execution time limit"><option value="1000">1 second</option><option value="2000" selected>2 seconds</option><option value="5000">5 seconds</option></select><button class="button button-primary button-small" data-python-action="run" ${pythonSandbox.sessionId ? "" : "disabled"}>Run in isolated Linux sandbox</button><button class="button button-secondary button-small" data-python-action="stop" ${pythonSandbox.sessionId ? "" : "disabled"}>Stop</button><button class="button button-secondary button-small" data-python-action="reset" ${pythonSandbox.sessionId ? "" : "disabled"}>Reset workspace</button><button class="button button-secondary button-small" data-python-action="destroy" ${pythonSandbox.sessionId ? "" : "disabled"}>Destroy session</button></div>
      <div id="python-sandbox-status" class="saved-label" role="status" aria-live="polite">${pythonSandbox.sessionId ? "Connected. The session filesystem is private and temporary." : "Not connected. Read the sidecar setup instructions, then paste its private token here. The token stays in memory and is not saved."}</div>
      <pre id="python-sandbox-output" class="python-sandbox-output" aria-label="Python execution output" aria-live="polite">Execution output will appear here. No code runs until you connect and choose Run.</pre>
      <section class="pyodide-runner" aria-labelledby="pyodide-title">
        <div class="section-title-row"><h3 id="pyodide-title">Offline browser Python (WebAssembly)</h3><span class="tag">PYODIDE 0.29.3 · LOCAL</span></div>
        <p>Run the same editor code in Python compiled to WebAssembly inside a separate, stoppable browser worker. It uses a virtual practice folder with fictional sample files and no external package downloads or JavaScript host globals. This is not an operating-system sandbox: do not run untrusted code or enter secrets. Use the Bubblewrap mode above when OS-level isolation is required.</p>
        <div class="python-action-row"><button class="button button-primary button-small" data-pyodide-action="run">Run offline in browser</button><button class="button button-secondary button-small" data-pyodide-action="stop" disabled>Stop worker</button><button class="button button-secondary button-small" data-pyodide-action="reset" disabled>Reset browser workspace</button></div>
        <div id="pyodide-status" class="saved-label" role="status" aria-live="polite">${safeText(pyodideRunner.status)}</div>
        <pre id="pyodide-output" class="python-sandbox-output" aria-label="Offline Python execution output" aria-live="polite">${safeText(pyodideRunner.output)}</pre>
      </section>
    </section>
    <div class="lab-downloads">
      <a class="lab-download" href="./labs/python/lab01_read_write.py" download>01 · Read &amp; write text <span>↓</span></a>
      <a class="lab-download" href="./labs/python/sample_auth.log" download>Sample authentication log <span>↓</span></a>
      <a class="lab-download" href="./labs/python/lab02_csv_summary.py" download>02 · Summarize CSV <span>↓</span></a>
      <a class="lab-download" href="./labs/python/training_events.csv" download>Sample CSV <span>↓</span></a>
      <a class="lab-download" href="./labs/python/lab03_json_inventory.py" download>03 · Summarize JSON <span>↓</span></a>
      <a class="lab-download" href="./labs/python/practice_assets.json" download>Sample JSON <span>↓</span></a>
      <a class="lab-download" href="./labs/python/lab04_auth_triage.py" download>04 · Authentication triage <span>↓</span></a>
      <a class="lab-download" href="./labs/python/lab05_ioc_frequency.py" download>05 · IOC frequency <span>↓</span></a>
      <a class="lab-download" href="./labs/python/sample_iocs.txt" download>Sample indicators <span>↓</span></a>
      <a class="lab-download" href="./labs/python/lab06_evidence_hash.py" download>06 · SHA-256 evidence hash <span>↓</span></a>
      <a class="lab-download" href="./labs/python/sample_evidence.txt" download>Sample evidence file <span>↓</span></a>
    </div>
    <div class="lab-run-guide"><strong>Run these real Python exercises on your computer:</strong><ol><li>Download the scripts and their sample files into the same folder. Keep the filenames unchanged.</li><li>Install Python 3 if it is not already installed. Check with <code>py --version</code> on Windows or <code>python3 --version</code> on Linux.</li><li>Open a terminal in the folder containing the downloaded files. On Windows, open that folder in File Explorer, click the address bar, type <code>powershell</code>, and press Enter. On Linux, use the file manager's “Open in Terminal” option if available.</li><li>Run <code>py lab01_read_write.py</code> on Windows or <code>python3 lab01_read_write.py</code> on Linux. Use the same pattern for the other numbered scripts.</li></ol>Reports are written into a <code>lab_output</code> folder. These scripts are real local Python programs. The browser Pyodide runner works offline without a sidecar; the separate native runner uses the authenticated sidecar and is available only when Bubblewrap isolation passes detection.</div>
    <a class="text-link" href="./labs/python/README.md" target="_blank" rel="noopener">Step-by-step lab setup and expected results →</a> · <a class="text-link" href="./labs/python/EXPLANATIONS.md" target="_blank" rel="noopener">Beginner explanations of every Python lab →</a>
    <details class="solutions-details"><summary>Open reference solutions after attempting the exercises</summary><p><a href="./labs/python/solutions/lab02_csv_summary_solution.py" target="_blank" rel="noopener">CSV</a> · <a href="./labs/python/solutions/lab03_json_inventory_solution.py" target="_blank" rel="noopener">JSON</a> · <a href="./labs/python/solutions/lab04_auth_triage_solution.py" target="_blank" rel="noopener">Authentication triage</a> · <a href="./labs/python/solutions/lab05_ioc_frequency_solution.py" target="_blank" rel="noopener">IOC frequency</a> · <a href="./labs/python/solutions/lab06_evidence_hash_solution.py" target="_blank" rel="noopener">Evidence hash</a></p></details>
  </section>`;
}

function renderLearningPath(scope = activeView) {
  const selectedCareer = CAREERS.find((career) => career.id === state.selectedCareerId) || null;
  const scopeOrder = courseSequenceForScope(scope);
  const visibleModules = scopeOrder.map((id) => COURSE_MODULES.find((module) => module.id === id)).filter(Boolean);
  const preferredModule = STUDY_SEQUENCE.firstIncomplete(scopeOrder, state.courseUnits);
  const activeModule = visibleModules.find((module) => module.id === activeCourseModuleId && canOpenCourseModule(module.id, scope));
  const selectedModule = activeModule
    || visibleModules.find((module) => module.id === preferredModule)
    || visibleModules[0] || COURSE_MODULES[0];
  activeCourseModuleId = selectedModule.id;
  const visibleIds = new Set(visibleModules.map((module) => module.id));
  const passed = visibleModules.filter((module) => state.courseUnits.includes(module.id)).length;
  const totalLessons = visibleModules.reduce((total, module) => total + module.lessons.length, 0);
  const completeLessonCount = state.completedLessons.filter((key) => visibleIds.has(key.split(":")[0])).length;
  const scopePercent = visibleModules.length ? Math.round((passed / visibleModules.length) * 100) : 0;
  const scopeLabel = scope === "foundations" ? "shared foundation" : scope === "career" ? "career route" : "ordered path";
  const checkpointPassed = state.courseUnits.includes(selectedModule.id);
  const selectedCanOpen = canOpenCourseModule(selectedModule.id, scope);
  const matchingModules = visibleModules.map((module, index) => ({ module, index })).filter(({ module }) => {
    const haystack = `${module.title} ${module.overview} ${(module.coverage || []).join(" ")}`.toLowerCase();
    return !courseSearch || haystack.includes(courseSearch.toLowerCase());
  });
  const layerLabels = { simple: "1 · Simple", technical: "2 · Technical", professional: "3 · Professional", advanced: "4 · Advanced" };
  const prerequisites = (selectedModule.prerequisites || []).map((id) => COURSE_MODULES.find((module) => module.id === id) || { id, title: id });
  const unmetPrerequisites = prerequisites.filter((module) => !state.courseUnits.includes(module.id));
  activeCourseLessonIndex = Math.min(Math.max(activeCourseLessonIndex, 0), selectedModule.lessons.length - 1);
  if (!canOpenCourseLesson(selectedModule.id, activeCourseLessonIndex)) {
    const firstIncomplete = firstIncompleteCourseLesson(selectedModule);
    activeCourseLessonIndex = firstIncomplete >= 0 ? firstIncomplete : Math.max(0, selectedModule.lessons.length - 1);
  }
  const lesson = selectedModule.lessons[activeCourseLessonIndex];
  const lessonKey = `${selectedModule.id}:${activeCourseLessonIndex}`;
  const lessonStudied = checkpointPassed || state.completedLessons.includes(lessonKey);
  const isFinalLesson = activeCourseLessonIndex === selectedModule.lessons.length - 1;
  const allLessonsComplete = checkpointPassed || selectedModule.lessons.every((item, index) => state.completedLessons.includes(`${selectedModule.id}:${index}`));
  const practiceComplete = state.completedPractice.includes(selectedModule.id);
  const selectedIndex = visibleModules.findIndex((module) => module.id === selectedModule.id);
  const nextModule = visibleModules[selectedIndex + 1] || null;
  const nextRequiredModule = COURSE_MODULES.find((module) => module.id === preferredModule) || null;
  const glossaryCount = new Set([...GLOSSARY, ...(window.ACADEMY_GLOSSARY || [])].map(([term]) => term.toLowerCase())).size;
  const scopeIntro = scope === "foundations"
    ? `<div class="eyebrow">STAGE 1 · THE SHARED CORE</div><h1>Build the foundations every cyber career uses.</h1><p class="subhead">Study these subjects before specializing. They explain the computer, operating systems, command line, networks, web, security thinking and basic Python. You can revisit them from any career workspace.</p>`
    : (scope === "career" || scope === "all") && selectedCareer
      ? `<div class="eyebrow">STAGE 3 · YOUR SPECIALIST WORKSPACE</div><h1>${safeText(selectedCareer.name)}</h1><p class="subhead">${safeText(selectedCareer.summary)} Your shared foundations remain available first, followed by only the specialist course modules for this career.</p><div class="career-workspace-actions"><button class="button button-secondary button-small" data-view="resources">Open ${safeText(selectedCareer.short)} resources →</button><button class="button button-secondary button-small" data-view="careerhub">Choose another career</button></div>`
      : `<div class="eyebrow">STAGE 1 · THE SHARED CORE</div><h1>Build the foundations every cyber career uses.</h1><p class="subhead">Complete the shared foundation checkpoints first. Then choose one career route to unlock its specialist sequence.</p>`;
  const renderUnitCard = ({ module, index }) => {
    const complete = state.courseUnits.includes(module.id);
    const open = canOpenCourseModule(module.id, scope);
    const current = module.id === selectedModule.id;
    const status = complete ? "PASSED" : open ? "NEXT" : "LOCKED";
    return `<button class="course-unit-card ${complete ? "complete" : ""} ${current ? "selected" : ""}" data-course-module="${safeText(module.id)}" ${open ? "" : "disabled"} aria-disabled="${!open}" aria-current="${current ? "step" : "false"}">
      <span class="course-unit-number">${complete ? "✓" : String(index + 1).padStart(2, "0")}</span><span class="course-unit-copy"><strong>${safeText(module.title)}</strong><small>${safeText(module.level)} · ${safeText(module.time)}</small></span><span class="course-unit-status">${status}</span></button>`;
  };
  return `${scopeIntro}
    <div class="learning-progress"><div class="progress-ring" style="--progress:${scopePercent}%"><strong>${scopePercent}%</strong></div><div><span class="eyebrow">${safeText(scopeLabel.toUpperCase())} PROGRESS</span><h2 id="course-progress-summary">${passed} of ${visibleModules.length} unit checks passed</h2><p>${totalLessons} lessons in this view · ${completeLessonCount} marked as studied · ${glossaryCount} glossary entries available across the academy. Progress is saved on this device.</p></div></div>
    <div class="course-tools">
      <div><strong>Extend the academy</strong><p>Import a validated JSON content pack or export a backup of the currently installed course modules. Imported content is data only; scripts and binaries are never executed.</p></div>
      <div class="course-tool-actions"><button class="button button-secondary button-small" data-pack-export>Export course pack</button><label class="button button-secondary button-small pack-import-label">Import course pack<input type="file" id="content-pack-input" accept=".json,application/json" hidden></label></div>
    </div>
    <div class="learning-hierarchy" aria-label="How the curriculum is organised">
    <div><span>PATH</span><strong>A complete route</strong><small>Foundations or a chosen career</small></div><b aria-hidden="true">›</b>
    <div><span>MODULE</span><strong>One subject</strong><small>Learned in prerequisite order</small></div><b aria-hidden="true">›</b>
    <div><span>LESSON</span><strong>Small steps</strong><small>Read and try one at a time</small></div><b aria-hidden="true">›</b>
    <div><span>PRACTICE</span><strong>Prove understanding</strong><small>Exercises and command drills</small></div><b aria-hidden="true">›</b>
    <div><span>CHECKPOINT</span><strong>Pass to continue</strong><small>Assessment unlocks the next module</small></div><b aria-hidden="true">›</b>
    <div><span>LAB</span><strong>Prepare and apply</strong><small>Only after the topic checkpoint</small></div>
  </div>
  <div class="course-layout"><aside class="course-outline"><div class="section-title-row"><h2>${scope === "career" ? "Your learning route" : scope === "foundations" ? "Foundation sequence" : "Course outline"}</h2><span class="tag">${visibleModules.length} MODULES</span></div>
      <input class="search-box course-search" id="course-module-search" type="search" value="${safeText(courseSearch)}" placeholder="Search modules in this path..." aria-label="Search modules in this path">
      ${scope === "career" ? `<div class="course-outline-group-label">SHARED FOUNDATIONS</div>` : ""}
      <div class="course-unit-list">${matchingModules.filter(({ module }) => scope !== "career" || FOUNDATION_IDS.has(module.id)).map(renderUnitCard).join("") || `<div class="empty-state"><strong>No paths found</strong>Try another search term.</div>`}</div>
      ${scope === "career" ? `<div class="course-outline-group-label specialist-label">SPECIALIST MODULES</div><div class="course-unit-list">${matchingModules.filter(({ module }) => !FOUNDATION_IDS.has(module.id)).map(renderUnitCard).join("") || `<div class="empty-state">No specialist module matches this search.</div>`}</div>` : ""}
      </aside>
      <article class="course-reader"><div class="course-reader-head"><div class="course-title-line"><span class="tag tag-green">${safeText(selectedModule.level)}</span><span class="tag">${safeText(selectedModule.time)}</span><span class="tag">${selectedModule.lessons.length} LESSONS</span></div><h2>${safeText(selectedModule.title)}</h2><p>${safeText(selectedModule.overview)}</p>
        ${prerequisites.length ? `<div class="module-meta"><strong>Prerequisite paths:</strong> ${prerequisites.map((module) => `<button class="prerequisite-link" data-course-module="${safeText(module.id)}">${safeText(module.title)} ${state.courseUnits.includes(module.id) ? "✓" : "→"}</button>`).join(" ")}</div>` : `<div class="module-meta"><strong>Prerequisites:</strong> None. This path is suitable as a starting point.</div>`}
        ${unmetPrerequisites.length ? `<div class="prerequisite-warning"><strong>Study these first to unlock this topic:</strong> ${unmetPrerequisites.map((module) => safeText(module.title)).join(" · ")}<span>Complete each prerequisite checkpoint in order before opening this lesson.</span></div>` : prerequisites.length ? `<div class="prerequisite-ready">Prerequisite checkpoints met. This path's assessment is unlocked.</div>` : ""}
        ${(selectedModule.coverage || []).length ? `<div class="module-coverage"><strong>Topics covered</strong><div class="coverage-chips">${selectedModule.coverage.map((topic) => `<span>${safeText(topic)}</span>`).join("")}</div></div>` : ""}
      </div>
      <div class="lesson-player">
        <nav class="lesson-outline" aria-label="Lessons in this topic"><div class="section-title-row"><h3>Lesson order</h3><span class="tag">${activeCourseLessonIndex + 1}/${selectedModule.lessons.length}</span></div>${selectedModule.lessons.map((item, index) => {
          const complete = checkpointPassed || state.completedLessons.includes(`${selectedModule.id}:${index}`);
          const open = canOpenCourseLesson(selectedModule.id, index);
          const status = complete ? "COMPLETE" : open ? (index === activeCourseLessonIndex ? "CURRENT" : "NEXT") : "LOCKED";
          return `<button class="lesson-outline-item ${index === activeCourseLessonIndex ? "selected" : ""} ${complete ? "complete" : ""} ${open ? "lesson-open" : "lesson-locked"}" data-course-lesson="${index}" ${open ? "" : "disabled"} aria-disabled="${!open}" aria-current="${index === activeCourseLessonIndex ? "step" : "false"}"><span>${complete ? "✓" : String(index + 1).padStart(2, "0")}</span><strong>${safeText(item.title)}</strong><small>${status}</small></button>`;
        }).join("")}</nav>
        <div class="course-lessons">
          <div class="lesson-reading-progress"><span>LESSON ${activeCourseLessonIndex + 1} OF ${selectedModule.lessons.length}</span><span>${Math.round(((activeCourseLessonIndex + 1) / selectedModule.lessons.length) * 100)}%</span><div><i style="width:${((activeCourseLessonIndex + 1) / selectedModule.lessons.length) * 100}%"></i></div></div>
          ${(() => {
            const text = lesson.body || "";
            const deeper = ["technical", "professional", "advanced"].map((key) => lesson.layers?.[key]).filter(Boolean);
            return `<section class="course-lesson ${lessonStudied ? "lesson-studied" : ""}"><div class="lesson-heading"><span class="lesson-number">${String(activeCourseLessonIndex + 1).padStart(2, "0")}</span><h3>${safeText(lesson.title)}</h3><span class="tag ${lessonStudied ? "tag-green" : ""}">${lessonStudied ? "LESSON COMPLETE" : "IN PROGRESS"}</span></div>
              <p>${courseMarkup(text).replace(/\n/g, "<br>")}</p>
              ${deeper.length ? `<details class="module-references"><summary>Go deeper</summary>${deeper.map((part) => `<p>${courseMarkup(part)}</p>`).join("")}</details>` : ""}
              ${lesson.example ? renderLessonExample(lesson.example) : ""}
              ${lesson.exercise ? `<div class="lesson-practice"><strong>Try this before moving on</strong><p>${courseMarkup(lesson.exercise)}</p></div>` : ""}
              ${lesson.takeaway ? `<div class="lesson-takeaway"><strong>Key point</strong><span>${courseMarkup(lesson.takeaway)}</span></div>` : ""}
              <section class="lesson-ready-check" aria-label="Lesson readiness check">
                <span class="eyebrow">STEP 1 · CHECK YOU ARE READY</span>
                <h4>Before moving to the next lesson, make sure you can:</h4>
                <ul>
                  <li>Explain the main idea in your own words, without copying the paragraph.</li>
                  <li>Follow the worked example and explain what its command, code or output is doing.</li>
                  <li>Try the practice prompt, or describe the steps you would take if no separate exercise is provided.</li>
                </ul>
                ${lessonStudied
                  ? `<p class="lesson-ready-confirmation"><strong>Lesson complete.</strong> You can revisit it from the lesson list. Continue in order when you are ready.</p>`
                  : `<button class="button button-primary button-small" data-lesson-mark="${safeText(lessonKey)}">I understand this lesson — mark it complete</button>`}
              </section>
              <div class="lesson-navigation"><button class="button button-secondary button-small" data-course-lesson="${activeCourseLessonIndex - 1}" ${activeCourseLessonIndex === 0 ? "disabled" : ""}>← Previous lesson</button><span>Lesson ${activeCourseLessonIndex + 1} of ${selectedModule.lessons.length}</span>${activeCourseLessonIndex < selectedModule.lessons.length - 1 ? `<button class="button button-primary button-small" data-course-lesson="${activeCourseLessonIndex + 1}" ${lessonStudied ? "" : "disabled"}>${lessonStudied ? "Next lesson →" : "Complete this lesson to unlock Next"}</button>` : `<span class="tag ${lessonStudied ? "tag-green" : ""}">${lessonStudied ? "TOPIC PRACTICE NEXT" : "COMPLETE THIS LESSON FIRST"}</span>`}</div>
            </section>`;
          })()}
        </div>
      </div>
      ${isFinalLesson && lessonStudied ? `<section class="course-practice-flow" aria-label="Module practice and checkpoint">
        <div class="eyebrow">STEP 2 · PRACTISE THIS TOPIC</div><h3>Now apply what you have learned</h3>
        <p class="course-practice-intro">${courseMarkup(selectedModule.practice)}</p>
        ${selectedModule.id === "linux-basics" || selectedModule.id === "path-linux" ? `<div class="course-practice-resource"><strong>Linux command recall</strong><p>Use the Linux Command Gym to repeat commands in short tasks. Read the hint and option explanation, try the command yourself, then review the worked solution.</p><button class="button button-primary button-small" data-view="commandlab">Open Linux Command Gym →</button></div>` : ""}
        ${selectedModule.id === "networking" || selectedModule.id === "path-networking" || selectedModule.id === "path-authorized-assessment" ? `<div class="course-practice-resource"><strong>Guided browser practice</strong><p>Use the fictional offline range. It is a simulator, not a real network scanner.</p><button class="button button-secondary button-small" data-view="range">Open the safe network range →</button></div>` : ""}
        ${selectedModule.id === "python-files" || selectedModule.id === "path-python-security" ? renderPythonLab() : ""}
        <div class="practice-completion">
          ${practiceComplete
            ? `<p class="lesson-ready-confirmation"><strong>Topic practice recorded.</strong> Your checkpoint is now available.</p>`
            : `<p><strong>When is practice complete?</strong> You have attempted the task, checked your result, and can explain what you did and what it demonstrates.</p><button class="button button-primary button-small" data-course-practice="${safeText(selectedModule.id)}">I have completed this topic's practice</button>`}
        </div>
      </section>
      ${selectedModule.projects?.length ? `<section class="project-list"><h3>Suggested portfolio projects</h3><p>Use fictional data and explain the limits of each project.</p><ol>${selectedModule.projects.map((project) => `<li>${safeText(project)}</li>`).join("")}</ol></section>` : ""}
      ${(selectedModule.references || []).length ? `<details class="module-references"><summary>References and further reading</summary><ul>${selectedModule.references.map((reference) => `<li>${safeText(reference)}</li>`).join("")}</ul><p>These are starting points, not a replacement for the lesson or a guarantee that an external resource is available offline.</p></details>` : ""}
      <section class="checkpoint ${practiceComplete ? "checkpoint-ready" : "checkpoint-locked"}"><div class="eyebrow">STEP 3 · MODULE CHECKPOINT</div><h3>${safeText(selectedModule.question)}</h3>${!practiceComplete ? `<div class="checkpoint-requirement"><strong>Not ready yet.</strong> Complete the topic practice above before answering this checkpoint. The next module stays locked until you pass.</div>` : ""}<div class="course-answer-list">${selectedModule.options.map((option, index) => `<button class="course-answer ${checkpointPassed && index === selectedModule.answer ? "correct" : ""}" data-course-answer="${selectedModule.id}:${index}" ${(checkpointPassed || !selectedCanOpen || unmetPrerequisites.length || !practiceComplete) ? "disabled" : ""}><span class="option-letter">${String.fromCharCode(65 + index)}</span><span>${safeText(option)}</span></button>`).join("")}</div>
        <div class="course-feedback" id="course-feedback">${checkpointPassed ? `<div class="feedback"><strong>Checkpoint passed.</strong>${safeText(selectedModule.explanation)} The next module in your path is now available.</div>` : unmetPrerequisites.length ? `<span>Study and pass the prerequisite paths before opening this topic and checkpoint.</span>` : practiceComplete ? `<span>Practice complete. Choose an answer to check your understanding. You can retry if needed.</span>` : `<span>Complete the lesson sequence and practice first.</span>`}</div>
        ${checkpointPassed && nextModule ? `<button class="button button-primary button-small next-unit" data-course-module="${safeText(nextModule.id)}">Continue to next module: ${safeText(nextModule.title)} →</button>` : !nextRequiredModule && scope === "foundations" && checkpointPassed ? `<button class="button button-primary button-small" data-view="careerhub" ${foundationsComplete() ? "" : "disabled"}>Foundations complete — choose a career →</button>` : !nextRequiredModule && scope !== "foundations" && selectedCareer && checkpointPassed ? `<button class="button button-primary button-small" data-view="expert" ${careerCourseComplete(selectedCareer.id) ? "" : "disabled"}>Career course complete — continue to Expert Track →</button>` : `<div class="course-finish-note">${checkpointPassed ? "This route section is complete." : "Pass this checkpoint to unlock the next topic."}</div>`}
      </section>
      ${renderModuleLabGuidance(selectedModule.id, checkpointPassed)}`
      : `<div class="lesson-next-gate"><strong>${isFinalLesson ? "Finish this lesson to unlock topic practice." : "Continue through the lessons in order."}</strong><span>${isFinalLesson ? "Mark the final lesson complete when you can explain the idea, follow the example and attempt its exercise. Module practice and the checkpoint will then appear." : `Complete the current lesson first. ${selectedModule.lessons.length - activeCourseLessonIndex - 1} lesson${selectedModule.lessons.length - activeCourseLessonIndex - 1 === 1 ? "" : "s"} remain in this topic.`}</span>${!isFinalLesson && activeCourseLessonIndex < selectedModule.lessons.length - 1 ? `<button class="button button-secondary button-small" data-course-lesson="${activeCourseLessonIndex + 1}" ${lessonStudied ? "" : "disabled"}>Next lesson →</button>` : ""}</div>`}
      </article></div>
      <div class="callout"><strong>Honest learning boundary:</strong> completing these pages does not by itself make someone job-ready or authorize testing. Practical capability requires repeated work in real, isolated, properly scoped environments and feedback from experienced practitioners.</div>`;
}

function renderRangeOverview() {
  const completed = state.completedLabs.includes("port-scan");
  return `<div class="eyebrow">THE OFFLINE PRACTICE ENVIRONMENT</div><h1>Cyber range</h1><p class="subhead">Work through simulated scenarios with fictional evidence. Start by learning scope, then practice the scan-and-interpret workflow in a sandbox that cannot reach your network.</p>
    <div class="range-boundary"><span class="safe-dot"></span><div><strong>Isolated by design</strong><p>These range commands run only against fixed, named mock hosts inside this page. The simulator makes no network requests and never invokes Nmap, a shell, or operating-system tools.</p></div></div>
    <div class="range-card-grid">${RANGE_LABS.map((lab) => {
      const done = lab.id === "port-scan" && completed;
      const action = lab.id === "port-scan" ? `data-range-lab="${lab.id}"` : `data-range-action="${lab.id}"`;
      return `<article class="range-card"><div class="range-card-top"><span class="track-symbol">${lab.symbol}</span><span class="tag ${done ? "tag-green" : ""}">${done ? "COMPLETED" : lab.status}</span></div><div class="eyebrow">${safeText(lab.category)}</div><h2>${safeText(lab.title)}</h2><p>${safeText(lab.description)}</p><div class="range-card-footer"><span>${safeText(lab.level)} · ${safeText(lab.time)}</span><button class="button ${lab.id === "port-scan" ? "button-primary" : "button-secondary"} button-small" ${action}>${lab.id === "port-scan" ? done ? "Run again →" : "Enter lab →" : "Open lab →"}</button></div></article>`;
    }).join("")}</div>
    <section class="range-method"><div class="eyebrow">THE PROFESSIONAL LOOP</div><h2>Scope → observe → verify → report</h2><div class="range-method-steps"><div><strong>01 · Scope</strong><span>Know who authorized the test, which exact assets are included, and when to stop.</span></div><div><strong>02 · Observe</strong><span>Collect proportionate evidence using an approved method; record time and context.</span></div><div><strong>03 · Verify</strong><span>Confirm what the evidence means. A scan result is a clue, not proof of a vulnerability.</span></div><div><strong>04 · Report</strong><span>Explain impact, uncertainty, remediation, and what should be retested.</span></div></div></section>
    <div class="callout"><strong>Safe-use boundary:</strong> the practice console accepts only the aliases and commands shown inside the lab. It cannot scan a real IP address, domain, or network.</div>`;
}

function rangeTask(taskId, title, detail, done) {
  return `<li class="range-task ${done ? "done" : ""}" data-range-task="${taskId}"><span class="range-task-mark">${done ? "✓" : "·"}</span><span><strong>${safeText(title)}</strong><small>${safeText(detail)}</small></span><span class="range-task-status">${done ? "DONE" : "TODO"}</span></li>`;
}

function rangeScanComplete(target, mode) {
  return rangeSession.scans.includes(`${target}:${mode}`);
}

function rangeObjectivesComplete() {
  return rangeSession.scopeRead
    && rangeSession.hostsEnumerated
    && rangeScanComplete("range-web", "tcp-connect")
    && rangeScanComplete("range-web", "syn-sim")
    && rangeScanComplete("range-gw", "udp-sim")
    && rangeSession.inspectedHttps;
}

function renderRangeCheckpoint() {
  if (rangeSession.finished) {
    return `<div class="range-finish"><span class="tag tag-green">LAB COMPLETE</span><h3>You stayed in scope and interpreted the evidence.</h3><p>You mapped the fictional targets, compared TCP scan models, noticed UDP ambiguity, and verified a service without overstating what a port number proves.${state.completedLabs.includes("port-scan") ? " This lab is already in your field log." : " +300 XP added to your field log."}</p></div>`;
  }
  if (!rangeObjectivesComplete()) {
    return `<div class="range-gate"><strong>Checkpoint locked</strong><span>First read the scope, list the named hosts, run the three required simulated scans, and inspect range-web port 443.</span></div>`;
  }
  const index = rangeSession.currentCheckpoint;
  const checkpoint = RANGE_CHECKPOINTS[index];
  if (!checkpoint) return "";
  return `<div class="eyebrow">KNOWLEDGE CHECK · ${index + 1} OF ${RANGE_CHECKPOINTS.length}</div><h3>${safeText(checkpoint.question)}</h3><div class="range-answer-list">${checkpoint.options.map((option, optionIndex) => `<button class="course-answer" data-range-checkpoint="${index}:${optionIndex}"><span class="option-letter">${String.fromCharCode(65 + optionIndex)}</span><span>${safeText(option)}</span></button>`).join("")}</div><div id="range-check-feedback" class="course-feedback" aria-live="polite"><span>Choose an answer. You can try again if you need to.</span></div>`;
}

function renderPortScanLab() {
  return `<div class="range-workspace-head"><button class="button button-quiet button-small" data-range-back>← All range labs</button><div class="eyebrow">LAB 01 · NETWORK DISCOVERY</div><h1>Map the mock office network</h1><p class="subhead">A fictional system owner has authorized this tiny practice range only. Follow the scope, discover its named hosts, compare probe models, and report uncertainty honestly.</p></div>
    <div class="range-boundary range-boundary-lab"><span class="safe-dot"></span><div><strong>Written scope · simulated only</strong><p>In scope: range-gw, range-web, range-db from the fixed practice inventory below. Out of scope: every other address, host, domain, and network. These documentation-only addresses are not contacted.</p></div></div>
    <div class="range-workbench">
      <aside class="range-brief">
        <div class="range-brief-section"><div class="eyebrow">LEARN THE WORKFLOW</div><h2>How a port check works</h2><p>A port is a transport-layer number that helps a host deliver traffic to an application. A scanner sends protocol-specific probes to selected ports and infers what happened from responses and timeouts.</p><p><strong>Open</strong> means a service responded as listening. <strong>Closed</strong> means the host responded but no listener was shown. <strong>Filtered</strong> means the probe could not determine the state; controls or packet loss may be involved.</p>
          <details class="range-details"><summary>TCP connect vs SYN model</summary><p>A connect-style check completes the TCP handshake. A SYN-style check reasons from handshake responses without completing the same application connection. Both can be logged; network controls, operating systems, and timing can change observations. This network-range board is deliberately simulated: use only the separate real Bash and container tools for genuine command syntax and authorized operating-system behaviour.</p></details>
          <details class="range-details"><summary>Why UDP is different</summary><p>UDP has no TCP-style handshake. A service may reply, an ICMP error may indicate a closed port, or there may be no response. No response alone is inconclusive: an open but silent service and filtering can look similar.</p></details>
          <details class="range-details"><summary>What comes after a scan?</summary><p>Validate only what the approved scope allows. Service identification may use additional probes and can be imperfect. Record the target alias, protocol, port, result, time, and uncertainty. A listening service is not automatically a vulnerability.</p></details>
        </div>
        <div class="range-brief-section"><div class="section-title-row"><h2>Lab tasks</h2><span class="tag" id="range-task-count">0/6</span></div><ol class="range-task-list">
          ${rangeTask("scope", "Read the rules", "Use scope before touching a target.", rangeSession.scopeRead)}
          ${rangeTask("hosts", "Map named hosts", "List only the in-scope aliases.", rangeSession.hostsEnumerated)}
          ${rangeTask("tcp-connect", "Run TCP connect model", "scan range-web tcp-connect", rangeScanComplete("range-web", "tcp-connect"))}
          ${rangeTask("syn-sim", "Run SYN model", "scan range-web syn-sim", rangeScanComplete("range-web", "syn-sim"))}
          ${rangeTask("udp-sim", "Run UDP model", "scan range-gw udp-sim", rangeScanComplete("range-gw", "udp-sim"))}
          ${rangeTask("inspect-https", "Inspect HTTPS result", "inspect range-web 443", rangeSession.inspectedHttps)}
        </ol></div>
        <div class="range-brief-section"><div class="eyebrow">YOUR REPORT NOTES</div><p class="range-report-prompt">For each result, record target, protocol/port, observation, interpretation, and uncertainty. Example: “range-web · TCP/8080 · no decisive response · filtered/uncertain · listener status remains unknown.” Keep observed facts separate from assumptions.</p><button class="button button-secondary button-small range-notes-link" data-view="notebook">Write in local field notes →</button></div>
      </aside>
      <section class="range-console-panel"><div class="range-console-title"><span><i></i><i></i><i></i></span><strong>CYBERQUEST SIMULATED CONSOLE</strong><span class="tag">NO NETWORK</span></div><div id="range-output" class="range-output" role="log" aria-live="polite"><div class="range-output-muted">Practice console ready. Type <b>help</b> to see its small, fixed command set.</div></div><div class="range-console-input"><span>range&gt;</span><input id="range-command" type="text" maxlength="120" autocomplete="off" spellcheck="false" aria-label="Simulated range command" placeholder="Type help, then press Enter"><button class="button button-primary button-small" data-range-run>Run</button></div><div class="range-console-disclaimer">Input is matched against a fixed allowlist. No shell, Nmap, socket, or network API is used.</div>
        <section class="range-checkpoint" id="range-checkpoint">${renderRangeCheckpoint()}</section>
      </section>
    </div>`;
}

function renderRange() {
  return activeRangeLabId === "port-scan" ? renderPortScanLab() : renderRangeOverview();
}

function appendRangeOutput(text, kind = "") {
  const output = document.getElementById("range-output");
  if (!output) return;
  const line = document.createElement("div");
  line.className = `range-output-line ${kind}`;
  line.textContent = text;
  output.appendChild(line);
  while (output.children.length > 100) output.removeChild(output.firstElementChild);
  output.scrollTop = output.scrollHeight;
}

function syncRangeTasks() {
  const completed = {
    scope: rangeSession.scopeRead,
    hosts: rangeSession.hostsEnumerated,
    "tcp-connect": rangeScanComplete("range-web", "tcp-connect"),
    "syn-sim": rangeScanComplete("range-web", "syn-sim"),
    "udp-sim": rangeScanComplete("range-gw", "udp-sim"),
    "inspect-https": rangeSession.inspectedHttps
  };
  let count = 0;
  Object.entries(completed).forEach(([taskId, done]) => {
    if (done) count += 1;
    const task = document.querySelector(`[data-range-task="${taskId}"]`);
    if (!task) return;
    task.classList.toggle("done", done);
    task.querySelector(".range-task-mark").textContent = done ? "✓" : "·";
    task.querySelector(".range-task-status").textContent = done ? "DONE" : "TODO";
  });
  document.getElementById("range-task-count").textContent = `${count}/6`;
}

function printRangeScope() {
  appendRangeOutput("AUTHORIZATION: fictional offline exercise; no live systems are in scope.");
  appendRangeOutput("IN SCOPE ALIASES:");
  Object.entries(RANGE_TARGETS).forEach(([alias, target]) => appendRangeOutput(`  ${alias.padEnd(12)} ${target.address}  ${target.role}`));
  appendRangeOutput("OUT OF SCOPE: all other addresses, domains, devices, and networks.");
  appendRangeOutput("Rule: use only the aliases printed here. These TEST-NET addresses are documentation examples, not reachable targets.");
}

function runRangeCommand() {
  const input = document.getElementById("range-command");
  if (!input) return;
  const command = input.value.trim();
  if (!command) return;
  input.value = "";
  appendRangeOutput(`range> ${command}`, "command");
  const parts = command.toLowerCase().split(/\s+/);
  if (parts[0] === "help" && parts.length === 1) {
    appendRangeOutput("Allowed: help | scope | hosts | scan <named-host> <tcp-connect|syn-sim|udp-sim> | inspect <named-host> <port> | clear");
    appendRangeOutput("Examples: scan range-web tcp-connect · scan range-gw udp-sim · inspect range-web 443");
    appendRangeOutput("This is a fixed teaching simulator, not Nmap or a system shell.");
    return;
  }
  if (parts[0] === "clear" && parts.length === 1) {
    document.getElementById("range-output").textContent = "Console cleared. Type help to see the fixed command set.";
    return;
  }
  if (parts[0] === "scope" && parts.length === 1) {
    rangeSession.scopeRead = true;
    printRangeScope();
    syncRangeTasks();
    return;
  }
  if (parts[0] === "hosts" && parts.length === 1) {
    if (!rangeSession.scopeRead) {
      appendRangeOutput("Read the authorization boundary first: type scope.", "error");
      return;
    }
    rangeSession.hostsEnumerated = true;
    appendRangeOutput("FIXED PRACTICE INVENTORY:");
    Object.entries(RANGE_TARGETS).forEach(([alias, target]) => appendRangeOutput(`  ${alias.padEnd(12)} ${target.address}  ${target.role}`));
    appendRangeOutput("Inventory complete. Only these aliases are accepted by the simulator.");
    syncRangeTasks();
    return;
  }
  if (parts[0] === "scan") {
    if (!rangeSession.scopeRead || !rangeSession.hostsEnumerated) {
      appendRangeOutput("No scan performed. Read scope and enumerate the in-scope aliases first.", "error");
      return;
    }
    if (parts.length !== 3 || !RANGE_TARGETS[parts[1]]) {
      appendRangeOutput("No scan performed. Use one fixed alias from hosts; arbitrary IPs and domains are not accepted.", "error");
      return;
    }
    const [, alias, mode] = parts;
    const target = RANGE_TARGETS[alias];
    const protocol = mode === "udp-sim" ? "udp" : "tcp";
    if (!["tcp-connect", "syn-sim", "udp-sim"].includes(mode) || (protocol === "udp" && mode !== "udp-sim") || (protocol === "tcp" && mode === "udp-sim")) {
      appendRangeOutput("No scan performed. Choose tcp-connect or syn-sim for TCP, or udp-sim for UDP.", "error");
      return;
    }
    const observations = target[protocol];
    if (!observations.length) {
      appendRangeOutput(`No ${protocol.toUpperCase()} sample is defined for ${alias}; no probes were simulated.`);
      return;
    }
    rangeSession.scans = [...new Set([...rangeSession.scans, `${alias}:${mode}`])];
    appendRangeOutput(`SIMULATED ${mode.toUpperCase()} RESULTS · ${alias} (${target.address})`);
    appendRangeOutput("PORT/PROTO  STATE          SERVICE       OBSERVATION");
    observations.forEach((item) => {
      let note = item.response;
      if (mode === "syn-sim") {
        note = item.state === "open" ? "SYN/ACK response (simulated)" : item.state === "closed" ? "RST response (simulated)" : "No decisive response (simulated)";
      } else if (mode === "tcp-connect" && protocol === "tcp") {
        note = item.state === "open" ? "Handshake completed (simulated)" : item.response;
      }
      appendRangeOutput(`${String(item.port).padEnd(11)}/${protocol} ${item.state.padEnd(14)} ${item.service.padEnd(13)} ${note}`);
    });
    appendRangeOutput("Interpretation is limited to this invented dataset; a service label or state is not a vulnerability finding.");
    syncRangeTasks();
    refreshRangeCheckpoint();
    return;
  }
  if (parts[0] === "inspect") {
    if (!rangeSession.scopeRead || !rangeSession.hostsEnumerated) {
      appendRangeOutput("No inspection performed. Read scope and enumerate the in-scope aliases first.", "error");
      return;
    }
    if (parts.length !== 3 || !RANGE_TARGETS[parts[1]] || !/^\d{1,5}$/.test(parts[2])) {
      appendRangeOutput("No inspection performed. Use inspect <named-host> <port> with an alias printed by hosts.", "error");
      return;
    }
    const [, alias, portText] = parts;
    const port = Number(portText);
    const target = RANGE_TARGETS[alias];
    if (!rangeSession.scans.some((scan) => scan.startsWith(`${alias}:tcp-`))) {
      appendRangeOutput(`No inspection performed. First run a simulated TCP scan against ${alias}.`, "error");
      return;
    }
    const observation = target.tcp.find((item) => item.port === port);
    if (!observation) {
      appendRangeOutput(`No fixture data for ${alias}:${port}; no further probe was simulated.`);
      return;
    }
    const detail = target.inspect[port];
    appendRangeOutput(`SIMULATED SERVICE REVIEW · ${alias} · ${port}/tcp`);
    appendRangeOutput(`Observed state: ${observation.state} · service label: ${observation.service}`);
    appendRangeOutput(detail ? `${detail.title}: ${detail.detail}` : observation.response);
    appendRangeOutput("A port scan identifies a possible listener; it does not prove a vulnerability or authorize further testing.");
    if (alias === "range-web" && port === 443 && observation.state === "open") rangeSession.inspectedHttps = true;
    syncRangeTasks();
    refreshRangeCheckpoint();
    return;
  }
  appendRangeOutput("Command not available. Nothing was executed. Type help for the fixed simulator commands.", "error");
}

function refreshRangeCheckpoint() {
  const checkpoint = document.getElementById("range-checkpoint");
  if (checkpoint) checkpoint.innerHTML = renderRangeCheckpoint();
}

function finishRangeLab() {
  rangeSession.finished = true;
  if (!state.completedLabs.includes("port-scan")) {
    state.completedLabs.push("port-scan");
    state.xp += 300;
    saveState();
    updateSidebar();
    showToast("Range lab complete · 300 XP saved locally");
  }
  refreshRangeCheckpoint();
}

function answerRangeCheckpoint(questionIndex, selectedIndex) {
  if (!rangeObjectivesComplete() || questionIndex !== rangeSession.currentCheckpoint) return;
  const question = RANGE_CHECKPOINTS[questionIndex];
  const feedback = document.getElementById("range-check-feedback");
  const buttons = [...document.querySelectorAll("[data-range-checkpoint]")];
  if (selectedIndex !== question.answer) {
    feedback.innerHTML = `<div class="feedback wrong"><strong>Not quite—check the scan evidence.</strong> ${safeText(questionIndex === 0 ? "A scan can be inconclusive; do not assume closed or vulnerable." : "Think about what the protocol response actually tells you.")}</div>`;
    buttons.forEach((button) => {
      button.disabled = false;
      button.classList.remove("incorrect");
      if (Number(button.dataset.rangeCheckpoint.split(":")[1]) === selectedIndex) button.classList.add("incorrect");
    });
    return;
  }
  rangeSession.checkpoints.push(questionIndex);
  buttons.forEach((button) => {
    button.disabled = true;
    if (Number(button.dataset.rangeCheckpoint.split(":")[1]) === selectedIndex) button.classList.add("correct");
  });
  const finalCheckpoint = questionIndex === RANGE_CHECKPOINTS.length - 1;
  feedback.innerHTML = `<div class="feedback"><strong>Correct. Read the result carefully.</strong>${safeText(question.explanation)}</div><button class="button button-primary button-small range-next-check" data-range-next>${finalCheckpoint ? "Complete this lab" : "Continue to next check"} →</button>`;
}

function renderMissions() {
  const filtered = MISSIONS.filter((mission) => {
    const trackMatch = activeTrackFilter === "all" || mission.track === activeTrackFilter;
    const searchMatch = !missionSearch || `${mission.title} ${mission.summary} ${mission.track}`.toLowerCase().includes(missionSearch.toLowerCase());
    return trackMatch && searchMatch;
  });
  return `<div class="eyebrow">THE PRACTICE RANGE</div><h1>Mission board</h1><p class="subhead">Short challenges, safe scenarios, useful explanations. Every mission works offline and uses made-up data.</p>
  <div class="filters-row"><div class="filter-tabs" role="group" aria-label="Filter by learning track">
    <button class="filter-tab ${activeTrackFilter === "all" ? "active" : ""}" data-filter="all">All ${MISSIONS.length}</button>
    ${TRACKS.map((track) => `<button class="filter-tab ${activeTrackFilter === track.id ? "active" : ""}" data-filter="${track.id}">${safeText(track.name)}</button>`).join("")}
  </div><input class="search-box" id="mission-search" type="search" value="${safeText(missionSearch)}" placeholder="Search missions..." aria-label="Search missions"></div>
  ${filtered.length ? `<h2 class="sr-only">Available missions</h2><div class="mission-list">${filtered.map(missionCard).join("")}</div>` : `<div class="empty-state"><strong>No missions found</strong>Try a different search or choose another track.</div>`}
  <div class="callout"><strong>Ethical practice is the foundation.</strong> These exercises are self-contained simulations—not instructions to probe real systems.</div>`;
}

function renderStudySequence() {
  const foundationDone = foundationsComplete();
  const foundationNext = nextCourseModule("foundations");
  const selectedCareer = CAREERS.find((career) => career.id === state.selectedCareerId) || null;
  const careerOrder = selectedCareer ? courseSequenceForScope("career") : [];
  const careerNext = selectedCareer ? nextCourseModule("career") : null;
  const careerDone = Boolean(selectedCareer) && !careerNext;
  const expertRoute = selectedExpertRoute();
  const expertNext = expertRoute.find((id) => !state.completedExpertLessons.includes(id)) || null;
  const expertDone = careerDone && expertRoute.length > 0 && !expertNext;
  const specialistCount = careerOrder.filter((id) => !FOUNDATION_IDS.has(id)).length;
  const foundationPassed = FOUNDATION_PATHS.filter((item) => state.courseUnits.includes(item.id)).length;
  const foundationRows = FOUNDATION_PATHS.map((item, index) => {
    const module = COURSE_MODULES.find((entry) => entry.id === item.id);
    if (!module) return "";
    const complete = state.courseUnits.includes(module.id);
    const open = canOpenCourseModule(module.id, "foundations");
    const status = complete ? "complete" : open ? "current" : "locked";
    const statusLabel = complete ? "PASSED" : open ? "NEXT" : "LOCKED";
    return `<button type="button" class="sequence-module-row ${status}" data-sequence-module="${safeText(module.id)}" ${open ? "" : "disabled"} aria-disabled="${!open}" aria-current="${open && !complete ? "step" : "false"}">
      <span class="sequence-module-number">${String(index + 1).padStart(2, "0")}</span>
      <span class="sequence-module-copy"><strong>${safeText(module.title)}</strong><small>${safeText(item.phase)} · ${module.lessons.length} lessons · ${safeText(module.time)}</small><span>${safeText(item.why)}</span></span>
      <span class="sequence-module-status">${statusLabel}</span>
    </button>`;
  }).join("");
  const stage = (number, title, description, status, action, actionLabel) => `<article class="study-sequence-step ${status}">
    <div class="study-sequence-number">${number}</div><div class="study-sequence-copy"><div class="study-sequence-title"><h2>${safeText(title)}</h2><span class="tag">${status === "complete" ? "COMPLETE" : status === "current" ? "NEXT" : status === "available" ? "AVAILABLE" : "LOCKED"}</span></div><p>${safeText(description)}</p>${action ? `<button class="button ${status === "current" ? "button-primary" : "button-secondary"} button-small" data-view="${safeText(action)}" ${status === "locked" ? "disabled" : ""}>${safeText(actionLabel)} →</button>` : ""}</div>
  </article>`;

  return `<div class="eyebrow">YOUR CHRONOLOGICAL LEARNING ROUTE</div><h1>Study one step at a time.</h1>
    <p class="subhead">New here? Follow the stages in order. A lesson unlocks the next lesson only when you mark it complete. After the final lesson, do the topic practice, pass its checkpoint, then follow the lab-readiness instructions when a related lab is available.</p>
    <div class="learning-hierarchy sequence-learning-hierarchy" aria-label="How learning is organised">
      <div><span>PATH</span><strong>One route</strong><small>Foundation or career</small></div><b aria-hidden="true">›</b>
      <div><span>MODULE</span><strong>One subject</strong><small>In prerequisite order</small></div><b aria-hidden="true">›</b>
      <div><span>LESSON</span><strong>Short sections</strong><small>Numbered and guided</small></div><b aria-hidden="true">›</b>
      <div><span>PRACTICE</span><strong>Try the skill</strong><small>Exercise or command drill</small></div><b aria-hidden="true">›</b>
      <div><span>CHECKPOINT</span><strong>Show understanding</strong><small>Pass to unlock the next module</small></div><b aria-hidden="true">›</b>
      <div><span>LAB</span><strong>Prepare and apply</strong><small>Use its readiness card</small></div>
    </div>
    <div class="study-sequence-list">
      ${stage("01", "Shared foundations", `${FOUNDATION_PATHS.length} modules · ${foundationPassed} passed. ${foundationDone ? "All shared foundation checkpoints are complete." : `Next: ${foundationNext?.title || "continue the foundation route"}.`}`, foundationDone ? "complete" : "current", "foundations", foundationDone ? "Review foundations" : "Continue foundations")}
      <section class="sequence-foundation-outline" aria-labelledby="foundation-roadmap-title">
        <div class="section-title-row"><div><h2 id="foundation-roadmap-title">Your 12 foundation modules</h2><p>Here is the complete starting syllabus. Open the next available module; later modules unlock as you pass their checkpoints.</p></div><span class="tag">${foundationPassed}/${FOUNDATION_PATHS.length} PASSED</span></div>
        <div class="sequence-module-list">${foundationRows}</div>
      </section>
      <article class="study-sequence-companion">
        <div><span>DAILY PRACTICE · ALONGSIDE LINUX</span><h3>Linux Command Gym · 122 drills</h3><p>Build command memory one task at a time: navigation, files, permissions, searching, filtering, counting, pipelines and report writing. Each task includes hints, its solution, and explanations for the command options it uses.</p></div>
        <button class="button button-secondary button-small" data-view="commandlab">Open the Command Gym →</button>
      </article>
      ${stage("02", "Choose a career", foundationDone ? (selectedCareer ? `Selected route: ${selectedCareer.name}. You can change direction later without losing completed foundation work.` : `Compare ${CAREERS.length} specialist career routes, then choose the one that matches your interests.`) : "Career previews are available, but choose a specialist route after completing the shared foundations.", selectedCareer ? "complete" : foundationDone ? "current" : "locked", "careerhub", selectedCareer ? "Review career choices" : "Explore career paths")}
      ${stage("03", "Complete specialist lessons", selectedCareer ? `${selectedCareer.name}: ${specialistCount} ordered specialist checkpoints after the shared foundations.${careerNext ? ` Next: ${careerNext.title}.` : " The selected course route is complete."}` : "Choose a career after the foundations to create your ordered specialist course.", careerDone ? "complete" : selectedCareer && foundationDone ? "current" : "locked", "career", careerNext ? "Continue specialist course" : "Open my career course")}
      ${stage("04", "Unlock the Expert Track", expertDone ? "The selected career's Expert modules are complete. Revisit any passed module or continue with its practical capstone." : expertNext ? `Expert modules unlock after the specialist course. Next Expert module: ${window.CYBERQUEST_EXPERT_TRACK?.modules.find((item) => item.id === expertNext)?.title || expertNext}.` : "The Expert Track is a later stage. Complete shared foundations and a specialist career course first.", expertDone ? "complete" : careerDone ? "current" : "locked", "expert", "Open Expert Track")}
      ${stage("05", "Apply your skills in practical labs", "Use guided labs after studying their related topics. Follow each lab’s prerequisites, safety boundary and evidence instructions; advanced environments are optional.", "available", "labs", "Explore practical labs")}
    </div>
    <div class="callout"><strong>Exactly where to start:</strong> open the first foundation module marked NEXT. For each lesson, read the explanation, follow the worked example, try the exercise and use the readiness checklist before marking it complete. The next lesson unlocks only after that step. After the final lesson, complete the topic practice, then answer the checkpoint. Pass it to unlock the next module. A related lab appears with its prerequisites only after the checkpoint is passed. When you reach Linux, use Command Gym alongside the lessons to build command memory and understand each option.</div>
    <div class="study-sequence-actions"><button class="button button-secondary button-small" data-view="labs">Explore guided labs →</button><button class="button button-secondary button-small" data-view="setup">Check this computer's setup →</button><button class="button button-secondary button-small" data-view="documents">Open the learner handbook →</button></div>`;
}

function formatDiagnosticBytes(value) {
  if (!Number.isFinite(value) || value < 0) return "Not reported";
  return `${(value / (1024 ** 3)).toFixed(1)} GiB`;
}

function renderSetupReadiness() {
  const steps = ["Start locally", "Verify offline learning", "Check Linux sidecar", "Check container ranges", "Advanced environments"];
  const step = Math.min(Math.max(setupReadiness.step, 0), steps.length - 1);
  const browserChecks = IS_DESKTOP_SHELL ? [
    ["Application mode", "Tauri desktop shell"],
    ["Network connection", navigator.onLine ? "Online" : "Offline"],
    ["Web Workers", typeof Worker === "function" ? "Supported" : "Not supported"],
    ["Offline content", "Bundled with the desktop application"]
  ] : [
    ["Browser", navigator.userAgent || "Not reported"],
    ["Network connection", navigator.onLine ? "Online" : "Offline"],
    ["Web Workers", typeof Worker === "function" ? "Supported" : "Not supported"],
    ["Offline service worker", "serviceWorker" in navigator ? "Supported by this browser" : "Not supported by this browser"]
  ];
  const verification = setupReadiness.browserVerification;
  const diagnostics = setupReadiness.diagnostics;
  const tools = diagnostics ? Object.entries(diagnostics.tools || {}).map(([name, tool]) => {
    const status = !tool.installed
      ? "Not detected"
      : tool.probe === "available"
        ? `Detected · ${tool.version || "version not reported"}`
        : `Detected, but version probe ${tool.probe}`;
    return `<li><strong>${safeText(name)}</strong><span>${safeText(status)}</span></li>`;
  }).join("") : "";
  const virtualization = diagnostics?.virtualization;
  let content;
  if (step === 0) {
    content = IS_DESKTOP_SHELL
      ? `<p>The CyberQuest desktop app is already running locally. Continue to the next step; the core lessons do not require an administrator account, Node.js or an internet connection.</p>
        <p>The commands below are only for starting the separate browser edition from a source checkout.</p>
        <div class="setup-command-list"><div><strong>Linux browser edition</strong><code>python3 launch_cyberquest.py</code></div></div>
        <button class="button button-secondary button-small" data-document-path="./LEARNER_HANDBOOK.md">Open the full first-session guide →</button>`
      : `<p>CyberQuest runs as a private local website. Start it from the extracted application folder; no administrator account, Node.js or internet connection is needed for the core lessons.</p>
        <h3>Start it on this laptop</h3><p>Keep the terminal window open while you study. Stop the local server with <kbd>Ctrl</kbd> + <kbd>C</kbd>.</p>
        <div class="setup-command-list"><div><strong>Windows</strong><code>py launch_cyberquest.py</code></div><div><strong>Linux</strong><code>python3 launch_cyberquest.py</code></div><div><strong>macOS</strong><code>python3 launch_cyberquest.py</code></div></div>
        <p>Open <code>http://127.0.0.1:8000/</code> if the browser does not open automatically. The address means “this computer only.” Do not expose the server to a public network.</p>
        <button class="button button-secondary button-small" data-document-path="./LEARNER_HANDBOOK.md">Open the full first-session guide →</button>`;
  } else if (step === 1) {
    const verificationText = verification
      ? verification.passed
        ? `Verified ${verification.cachedAssets.length} required local assets${IS_DESKTOP_SHELL ? " embedded in the desktop application" : verification.controllerActive ? " with an active service-worker controller" : "; reload once to let the active service worker control this page"}.`
        : verification.message
      : "Not checked yet. Run the local check; it does not send data to the sidecar.";
    const offlineInstructions = IS_DESKTOP_SHELL
      ? "The desktop package embeds the core app files and does not require a browser service-worker cache."
      : "Browser lessons and the bundled Python worker are the required baseline. Offline use also needs the service worker to cache the core app files during an online first visit.";
    const assetLabel = IS_DESKTOP_SHELL ? "Loaded from app bundle" : "Cached";
    content = `<p>${offlineInstructions}</p>
      <ul class="readiness-list">${browserChecks.map(([name, status]) => `<li><strong>${safeText(name)}</strong><span>${safeText(status)}</span></li>`).join("")}</ul>
      <button class="button button-primary button-small" data-setup-verify-offline ${setupReadiness.browserBusy ? "disabled" : ""}>${setupReadiness.browserBusy ? "Checking local files…" : IS_DESKTOP_SHELL ? "Verify bundled files on this device" : "Verify offline files on this device"}</button>
      <p class="setup-verification-result ${verification?.passed ? "success-text" : ""}" role="status" aria-live="polite">${safeText(verificationText)}</p>
      ${verification ? `<div class="readiness-list"><h3>Required local files</h3><ul>${verification.cachedAssets.map((asset) => `<li><strong>${safeText(asset)}</strong><span>${assetLabel}</span></li>`).join("")}${verification.missingAssets.map((asset) => `<li><strong>${safeText(asset)}</strong><span>Missing</span></li>`).join("")}</ul></div>` : ""}
      <p class="section-intro">${IS_DESKTOP_SHELL ? "A missing file indicates a broken desktop package; reinstall or rebuild from the source checkout." : "If files are missing, keep the app online, reload once, and run this check again."} This check never installs software or changes host settings.</p>`;
  } else if (step === 2) {
    content = IS_DESKTOP_SHELL
      ? `<p>The Linux desktop app starts a private loopback sidecar for real isolated Bash, native Python and fixed container labs. It stops the sidecar when the desktop app closes. The authentication token stays in app memory and is not shown or saved in browser storage.</p>
        <button class="button button-primary button-small" data-diagnostics-check ${setupReadiness.busy || !desktopSidecar.ready ? "disabled" : ""}>${setupReadiness.busy ? "Checking…" : "Check this computer"}</button>
        <div class="saved-label ${setupReadiness.error ? "error-text" : ""}" role="status" aria-live="polite">${safeText(setupReadiness.error || desktopSidecar.error || (setupReadiness.diagnostics ? "Check completed. Results are a local snapshot, not a guarantee that every workflow works." : desktopSidecar.ready ? "Managed local sidecar is running." : "Starting the local Linux sidecar…"))}</div>
        ${setupReadiness.diagnostics ? `<div class="readiness-list"><h3>Linux capabilities</h3><ul><li><strong>Platform</strong><span>${safeText(setupReadiness.diagnostics.platform)} · ${safeText(setupReadiness.diagnostics.architecture)}</span></li><li><strong>Processors</strong><span>${safeText(setupReadiness.diagnostics.cpuCount ?? "Not reported")}</span></li><li><strong>Memory</strong><span>${formatDiagnosticBytes(setupReadiness.diagnostics.memoryBytes)}</span></li><li><strong>Real isolated Bash</strong><span>${setupReadiness.diagnostics.features.realLinuxBash ? "Host capability probe passed" : "Not currently available"}</span></li><li><strong>Isolated native Python</strong><span>${setupReadiness.diagnostics.features.isolatedNativePython ? "Host capability probe passed" : "Not currently available"}</span></li><li><strong>Container engine</strong><span>${setupReadiness.diagnostics.features.containerEngineReachable ? "Reachable" : "Not reachable or not configured"}</span></li></ul></div><p class="section-intro">${safeText(setupReadiness.diagnostics.reportScope)}</p>` : ""}
        <button class="button button-secondary button-small" data-document-path="./LEARNER_HANDBOOK.md">Read Linux sidecar setup and safety notes →</button>`
      : `<p>This optional Linux-only component supplies a real Bash terminal and isolated native Python. The browser lessons do not require it. Run the launcher normally on Linux, then enter the private token printed by the running sidecar. The token is used for this request only and is cleared afterward.</p>
      <div class="python-connect-row"><label>Local sidecar address<input id="diagnostics-sidecar-url" type="url" value="http://127.0.0.1:8765" aria-label="Local CyberQuest sidecar address"></label><label>Private launch token<input id="diagnostics-token" type="password" autocomplete="off" value="" placeholder="Paste token from sidecar-token.txt" aria-label="Private sidecar token for diagnostics"></label><button class="button button-primary button-small" data-diagnostics-check ${setupReadiness.busy ? "disabled" : ""}>${setupReadiness.busy ? "Checking…" : "Check this computer"}</button></div>
      <div class="saved-label ${setupReadiness.error ? "error-text" : ""}" role="status" aria-live="polite">${safeText(setupReadiness.error || (diagnostics ? "Check completed. Results are a local snapshot, not a guarantee that every workflow works." : "Not checked. The token is sent only in this authenticated local request and is not stored."))}</div>
      ${diagnostics ? `<div class="readiness-list"><h3>Host and resource snapshot</h3><ul><li><strong>Platform</strong><span>${safeText(diagnostics.platform)} · ${safeText(diagnostics.architecture)}</span></li><li><strong>Processors</strong><span>${safeText(diagnostics.cpuCount ?? "Not reported")}</span></li><li><strong>Memory</strong><span>${formatDiagnosticBytes(diagnostics.memoryBytes)}</span></li><li><strong>Free disk near sidecar data</strong><span>${formatDiagnosticBytes(diagnostics.freeDiskBytes)}</span></li><li><strong>KVM device</strong><span>${virtualization?.kvmDevicePresent ? virtualization.kvmDeviceAccessible ? "Present and accessible" : "Present but not accessible" : "Not detected"}; VM provider implemented: ${virtualization?.vmProviderImplemented ? "yes" : "no"}</span></li></ul></div>
      <div class="readiness-list"><h3>Linux capabilities</h3><ul><li><strong>Real isolated Bash</strong><span>${diagnostics.features.realLinuxBash ? "Host capability probe passed" : "Not currently available"}</span></li><li><strong>Isolated native Python</strong><span>${diagnostics.features.isolatedNativePython ? "Host capability probe passed" : "Not currently available"}</span></li></ul></div>
      <div class="readiness-list"><h3>Detected tools</h3><ul>${tools}</ul></div><p class="section-intro">${safeText(diagnostics.reportScope)}</p>
      <div class="study-sequence-actions"><button class="button button-secondary button-small" data-diagnostics-export>Download local diagnostic report</button></div>` : ""}
      <button class="button button-secondary button-small" data-document-path="./LEARNER_HANDBOOK.md">Read Linux sidecar setup and safety notes →</button>`;
  } else if (step === 3) {
    const features = diagnostics?.features;
    const containerStatus = IS_DESKTOP_SHELL
      ? !features
        ? desktopSidecar.ready ? "Connect the sidecar in the next check to inspect the local container engine." : desktopSidecar.error || "The managed sidecar is unavailable on this device."
        : !features.containerEngineInstalled
          ? "No supported Docker/Podman Compose engine was detected by the desktop-managed sidecar."
          : features.containerEngineReachable
            ? "Container engine is reachable; start each fixed range and verify its health before use."
            : "Container executable detected, but the sidecar cannot reach its engine."
      : !features
      ? "Not checked. Complete the optional sidecar check in the previous step."
      : !features.containerEngineInstalled
        ? "No supported container engine was detected."
        : features.containerEngineReachable
          ? "Engine is reachable from the sidecar; start each fixed range and verify its health before use."
          : "Engine executable detected, but the sidecar cannot reach the engine.";
    const featureRows = features ? [
      ["Office Network range", features.containerLabsImplemented ? "Included; each start still needs live runtime verification" : "Not implemented"],
      ["Blue-team Incident range", features.containerLabsImplemented ? "Included; each start still needs live runtime verification" : "Not implemented"],
      ["Container engine", features.containerEngineInstalled ? "Detected" : "Not detected"],
      ["Engine and Compose", features.containerEngineReachable ? "Reachable from the sidecar" : "Not reachable or not configured"]
    ] : [];
    content = `<p>${IS_DESKTOP_SHELL ? "The Linux desktop sidecar controls only the packaged allow-listed ranges; it does not accept arbitrary container commands." : "These two fixed three-container labs are optional. The sidecar controls only the packaged allow-listed ranges; it does not accept arbitrary container commands."} Installing Docker or Podman alone does not verify isolation or make a lab ready.</p>
      <p class="setup-verification-result" role="status">${safeText(containerStatus)}</p>
      ${features ? `<div class="readiness-list"><h3>Range readiness</h3><ul>${featureRows.map(([name, status]) => `<li><strong>${safeText(name)}</strong><span>${safeText(status)}</span></li>`).join("")}</ul></div>` : ""}
      <div class="study-sequence-actions"><button class="button button-secondary button-small" data-document-path="./DOCKER_SETUP.md">Open Docker/Podman setup and verification guide →</button><button class="button button-secondary button-small" data-document-path="./labs/ranges/office-network/README.md">Office Network lab guide →</button><button class="button button-secondary button-small" data-document-path="./labs/ranges/blue-team-incident/README.md">Blue-team Incident lab guide →</button></div>
      <p class="section-intro">If you install an engine, return to the previous step and rerun the local sidecar check. Then use Labs &amp; practice to start, inspect and stop each range.</p>`;
  } else {
    const windowsStatus = diagnostics?.features.windowsActiveDirectoryLabsImplemented ? "Implemented in this package" : "Not implemented in this package";
    const tauriStatus = IS_DESKTOP_SHELL
      ? "Linux/amd64 desktop shell and managed sidecar implemented; Windows installer not built"
      : diagnostics?.features.tauriDesktopImplemented
        ? "Managed sidecar integration is implemented"
        : "Linux/amd64 shell built; Windows installer is not implemented";
    content = `<p>A Linux/amd64 Tauri desktop shell and Debian package have been built on the development host. The Linux desktop app bundles and manages its authenticated Python sidecar for isolated Bash/native Python and allow-listed container ranges. CyberQuest does not provision Windows/Active Directory VMs or provide a verified Windows installer.</p>
      <div class="readiness-list"><h3>Current implementation status</h3><ul><li><strong>Windows / Active Directory VMs</strong><span>${safeText(windowsStatus)}</span></li><li><strong>Tauri Linux desktop package</strong><span>Built for amd64; launched on the development host, not verified on recipient computers</span></li><li><strong>Managed sidecar / Windows installer</strong><span>${safeText(tauriStatus)}</span></li><li><strong>KVM device</strong><span>${virtualization?.kvmDevicePresent ? virtualization.kvmDeviceAccessible ? "Present and accessible" : "Present but not accessible" : "Not checked or unavailable"}</span></li></ul></div>
      <div class="study-sequence-actions"><button class="button button-secondary button-small" data-document-path="./VIRTUALIZATION_SETUP.md">Read VM requirements and limits →</button><button class="button button-secondary button-small" data-document-path="./COPILOT_EXPERT_RANGE_HANDOFF.md">Read the implementation handoff →</button></div>
      <p class="section-intro">The Linux package depends on Python 3, GTK 3 and WebKitGTK 4.1; Bubblewrap is needed for host-isolated shells and Python, and a local container engine is needed for container ranges. Windows VM testing requires learner-supplied licensed media and a supported hypervisor. This wizard never installs packages or changes host settings.</p>`;
  }
  return `<div class="eyebrow">FIRST-RUN SETUP · LOCAL TO THIS DEVICE</div><h1>Set up CyberQuest on this laptop.</h1>
    <p class="subhead">Follow these steps in order. The core browser academy is usable without optional system tools; every status here is based on a local check or is clearly marked as not implemented.</p>
  ${setupWizardStorageError ? `<p class="setup-verification-result" role="status">This browser could not read its local setup preference: ${safeText(setupWizardStorageError)}. You can continue, but the wizard may appear again next time.</p>` : ""}
    <div class="setup-wizard-progress"><label for="setup-wizard-progress">Step ${step + 1} of ${steps.length}: ${safeText(steps[step])}</label><progress id="setup-wizard-progress" max="${steps.length}" value="${step + 1}">Step ${step + 1} of ${steps.length}</progress></div>
    <section class="readiness-card setup-wizard-step" aria-labelledby="setup-step-heading"><h2 id="setup-step-heading">Step ${step + 1}: ${safeText(steps[step])}</h2>${content}</section>
  <div class="study-sequence-actions setup-wizard-controls"><button class="button button-secondary button-small" data-setup-previous ${step === 0 ? "disabled" : ""}>Previous step</button>${step < steps.length - 1 ? `<button class="button button-primary button-small" data-setup-next>Continue to next step →</button>` : ""}<button class="button ${step === steps.length - 1 ? "button-primary" : "button-secondary"} button-small" data-setup-finish>${step === steps.length - 1 ? "Finish setup and open academy" : "Skip setup for now"}</button></div>
    <div class="callout"><strong>Safety boundary:</strong> this wizard does not install packages, change system settings, enable system services, download operating-system media or relax isolation. It tells you what was observed and links to the exact local guides.</div>
    <div class="study-sequence-actions"><button class="button button-secondary button-small" data-view="sequence">Back to study sequence →</button><button class="button button-secondary button-small" data-view="documents">Open the document library →</button></div>`;
}

async function verifyOfflineSetup() {
  setupReadiness.browserBusy = true;
  setupReadiness.browserVerification = null;
  renderView();
  const requiredAssets = ["./index.html", "./app.js", "./styles.css", "./pyodide-worker.js", "./vendor/pyodide/pyodide.js"];
  try {
    if (IS_DESKTOP_SHELL) {
      const assetResults = await Promise.all(requiredAssets.map(async (asset) => ({
        asset,
        loaded: (await fetch(new URL(asset, document.baseURI), { cache: "no-store" })).ok
      })));
      const cachedAssets = assetResults.filter((result) => result.loaded).map((result) => result.asset);
      const missingAssets = assetResults.filter((result) => !result.loaded).map((result) => result.asset);
      const passed = missingAssets.length === 0;
      const message = passed
        ? `Verified all ${requiredAssets.length} required files embedded in the desktop package.`
        : `The desktop package could not load ${missingAssets.length} required file(s): ${missingAssets.join(", ")}.`;
      setupReadiness.browserVerification = { passed, controllerActive: false, cachedAssets, missingAssets, message };
    } else {
      if (!("serviceWorker" in navigator) || !("caches" in window)) {
        throw new Error("This browser does not support the service-worker cache required for offline use.");
      }
      const registrations = await navigator.serviceWorker.getRegistrations();
      const registration = registrations.find((item) => item.active);
      const cacheNames = (await caches.keys()).filter((name) => name.startsWith("cyberquest-offline-academy-"));
      const cachedAssets = [];
      const missingAssets = [];
      for (const asset of requiredAssets) {
        const url = new URL(asset, document.baseURI).href;
        let cached = false;
        for (const cacheName of cacheNames) {
          if (await (await caches.open(cacheName)).match(url)) {
            cached = true;
            break;
          }
        }
        (cached ? cachedAssets : missingAssets).push(asset);
      }
      const controllerActive = Boolean(navigator.serviceWorker.controller);
      const passed = Boolean(registration && cachedAssets.length === requiredAssets.length && controllerActive);
      const message = passed
        ? `Verified all ${requiredAssets.length} required local files and an active service-worker controller.`
        : !registration
          ? "No active CyberQuest service worker was found. Open the app from its local web address while online, then reload and check again."
          : missingAssets.length
            ? `Offline cache is incomplete (${missingAssets.length} required file(s) missing). Keep the app online, reload once, and check again.`
            : "The offline files are cached, but this page is not controlled yet. Reload once and run this check again.";
      setupReadiness.browserVerification = { passed, controllerActive, cachedAssets, missingAssets, message };
    }
  } catch (error) {
    setupReadiness.browserVerification = { passed: false, controllerActive: false, cachedAssets: [], missingAssets: requiredAssets, message: error.message || "The local offline-cache check failed." };
  } finally {
    setupReadiness.browserBusy = false;
    if (activeView === "setup") renderView();
  }
}

function finishSetupWizard() {
  let storageError = "";
  try {
    localStorage.setItem(SETUP_WIZARD_DISMISSED_KEY, "true");
  } catch (error) {
    storageError = error.message || "Browser storage is unavailable.";
  }
  setupReadiness.step = 0;
  setView("home");
  if (storageError) showToast(`Setup could not be remembered in this browser: ${storageError}`);
}

function exportSetupDiagnostics() {
  if (!setupReadiness.diagnostics) {
    setupReadiness.error = "Run the local check before downloading a diagnostic report.";
    renderView();
    return;
  }
  const report = {
    application: "CyberQuest",
    generatedAt: new Date().toISOString(),
    diagnostics: setupReadiness.diagnostics
  };
  const url = URL.createObjectURL(new Blob([JSON.stringify(report, null, 2)], { type: "application/json" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = `cyberquest-diagnostics-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  showToast("Diagnostic report downloaded locally. It does not include your sidecar token.");
}

function renderPaths() {
  const selected = CAREERS.find((career) => career.id === state.selectedCareerId) || null;
  const ready = foundationsComplete();
  return `<div class="eyebrow">STAGE 2 · CAREER EXPLORER</div><h1>Choose the kind of cybersecurity work you want to learn.</h1><p class="subhead">You do not need to know everything about a role before choosing. Compare the work, skills, typical challenges and practice projects. You can switch careers later; your completed lessons stay saved.</p>
    <section class="career-explorer-note"><strong>How this academy is organized</strong><p>All careers share one foundation. Compare role previews at any time; choosing a route and opening its specialist course unlock only after every shared foundation checkpoint is passed.</p><button class="button button-secondary button-small" data-view="foundations">Review the shared foundations first →</button>${ready ? "" : `<p class="prerequisite-warning"><strong>Career selection is locked.</strong> Complete all ${FOUNDATION_PATHS.length} shared foundation checkpoints first.</p>`}</section>
    ${selected ? `<div class="selected-career-banner"><span class="tag tag-green">CURRENTLY SELECTED</span><strong>${safeText(selected.name)}</strong><button class="button button-primary button-small" data-view="career" ${ready ? "" : "disabled"}>Continue my career workspace →</button></div>` : ""}
    <h2 class="sr-only">Available career paths</h2><div class="career-grid">${CAREERS.map((career) => `<article class="career-card ${selected?.id === career.id ? "career-selected" : ""}"><div class="career-head"><span class="career-symbol">${safeText(career.symbol)}</span><span class="tag">${safeText(career.level)}</span></div><h3>${safeText(career.name)}</h3><p>${safeText(career.summary)}</p><div class="career-family">${safeText(career.family)}</div><div class="career-skills">${career.skills.slice(0, 5).map((skill) => `<span class="skill-chip">${safeText(skill)}</span>`).join("")}</div><div class="career-next"><strong>Typical work</strong><ul>${career.dayToDay.slice(0, 3).map((task) => `<li>${safeText(task)}</li>`).join("")}</ul><strong>Good fit if</strong><p>${safeText(career.suits)}</p></div><button class="button ${selected?.id === career.id ? "button-secondary" : "button-primary"} button-small" data-career-select="${safeText(career.id)}" ${ready ? "" : "disabled"}>${ready ? selected?.id === career.id ? "Open this career →" : "Choose this career →" : "Complete foundations first"}</button></article>`).join("")}</div>
    <div class="callout"><strong>Career guidance:</strong> job titles differ between employers and countries. Use the role descriptions as learning directions, not promises of employment. NIST's NICE Framework is included in the shared resources to help compare real work tasks and required skills.</div>`;
}

function renderCareerResources(career) {
  const resources = career ? career.resources : (window.CYBERQUEST_COMMON_RESOURCES || []);
  return `<div class="resource-grid">${resources.map((resource, index) => `<article class="career-resource-card"><div class="resource-card-top"><span class="tag">${safeText(resource.level)}</span><span class="resource-index">${String(index + 1).padStart(2, "0")}</span></div><h3>${safeText(resource.title)}</h3><div class="resource-provider">${safeText(resource.provider)} · ${safeText(resource.access)}</div><p>${safeText(resource.purpose)}</p><div class="resource-howto"><strong>How to use it</strong><p>${safeText(resource.howToUse)}</p></div><a class="button button-secondary button-small resource-open" href="${safeText(resource.url)}" target="_blank" rel="noopener noreferrer">Open official resource ↗</a></article>`).join("")}</div>`;
}

function renderResourcesHub() {
  const career = CAREERS.find((item) => item.id === state.selectedCareerId) || null;
  return `<div class="eyebrow">CURATED LEARNING MATERIAL</div><p><a class="button button-primary button-small" href="./offline-library/index.html" target="_blank">Open the offline library →</a>  <button class="button button-secondary button-small" data-view="documents">Expert track (in Guides) →</button></p><h1>${career ? `${safeText(career.short)} learning resources` : "Beginner learning resources"}</h1><p class="subhead">Every resource explains why it is useful and what to do when you open it. Some are completely free; some mix free material with paid labs, exams or cloud usage. Check the provider's current access terms before registering or spending money.</p>
    ${career ? `<div class="resource-context"><strong>Showing resources for: ${safeText(career.name)}</strong><p>${safeText(career.summary)}</p><button class="button button-secondary button-small" data-document-path="${safeText((window.CYBERQUEST_EXPERT_TRACK?.offlineResourceFiles || {})[career.id] || './EXPERT_TRACK.md')}">Open complete offline career handbook →</button> <button class="text-link" data-view="career">Back to my career workspace →</button> · <button class="text-link" data-view="careerhub">Choose another career</button></div>` : `<div class="resource-context"><strong>No career selected yet</strong><p>These resources help you explore computing, Linux, Python and cybersecurity work roles. Select a career to see its specialist resource collection.</p><button class="button button-primary button-small" data-view="careerhub">Explore career options →</button></div>`}
    <h2 class="sr-only">Learning materials</h2>${renderCareerResources(career)}
    <div class="callout"><strong>Offline note:</strong> external resources open websites and may require internet access or an account. CyberQuest's own lessons, exercises and supplied datasets remain available offline after the app is cached.</div>`;
}

function renderCareerPractice(career) {
  const toolGuides = window.CYBERQUEST_TOOL_GUIDES || {};
  const guidedTools = career.tools.map((name) => ({ name, guide: toolGuides[name] || null }));
  return `<section class="career-practice-roadmap"><div class="section-title-row"><h2>What this career actually involves</h2><span class="tag">ROLE OVERVIEW</span></div><div class="career-role-overview"><div><h3>Typical responsibilities</h3><ul>${career.dayToDay.map((task) => `<li>${safeText(task)}</li>`).join("")}</ul></div><div><h3>Skills to develop</h3><div class="career-skills">${career.skills.map((skill) => `<span class="skill-chip">${safeText(skill)}</span>`).join("")}</div><h3>Common challenges</h3><p>${safeText(career.challenges)}</p></div></div></section>
    <section class="career-tool-guides"><div class="section-title-row"><h2>Tools and how to start using them</h2><span class="tag">${career.tools.length} TOOL AREAS</span></div><p class="section-intro">You do not need to install everything at once. Learn the idea first, use a supplied sample or training environment, and only then practise with a tool. Read each safety note before using it on a real system.</p><div class="career-tool-grid">${guidedTools.map(({ name, guide }) => `<article class="career-tool-card"><h3>${safeText(name)}</h3>${guide ? `<p>${safeText(guide.what)}</p><div class="tool-first-use"><strong>How to begin</strong><p>${safeText(guide.start)}</p></div><div class="tool-safety"><strong>Use carefully</strong><p>${safeText(guide.safe)}</p></div>` : `<p>This tool category is relevant to the role. Use the linked official documentation in the resource collection and begin with a disposable training environment before applying it in real work.</p>`}</article>`).join("")}</div></section>
    <section class="career-practice-roadmap"><div class="section-title-row"><h2>Practical roadmap</h2><span class="tag">${career.practice.length} STAGES</span></div><div class="career-practice-steps">${career.practice.map((item, index) => `<article class="career-practice-step"><div class="practice-stage-number">${String(index + 1).padStart(2, "0")}</div><div><span class="eyebrow">${safeText(item.stage)}</span><p>${safeText(item.task)}</p><div class="practice-evidence"><strong>What you should produce</strong><span>${safeText(item.evidence)}</span></div><div class="practice-evidence"><strong>CyberQuest starting point</strong><span>${safeText(item.app)}</span></div></div></article>`).join("")}</div></section>
    <section class="project-list"><h3>Portfolio projects for this career</h3><p>Use fictional or explicitly authorized material. A portfolio should show your thinking, process and evidence, not simply a list of tools used.</p><ol>${career.projects.map((project) => `<li>${safeText(project)}</li>`).join("")}</ol><button class="button button-secondary button-small" data-view="resources">Open all ${safeText(career.short)} learning resources →</button>
      <button class="button button-primary button-small" data-expert-career="${safeText(career.id)}">Open ${safeText(career.short)} Expert Track →</button>
    </section>
    <section class="career-practice-roadmap"><div class="section-title-row"><h2>Complete offline career pack</h2><span class="tag">ON THIS DEVICE</span></div><p>CyberQuest includes a dedicated role handbook, step-by-step study sequence, practical assignments and portfolio evidence checklist for this career.</p><button class="button button-secondary button-small" data-document-path="${safeText((window.CYBERQUEST_EXPERT_TRACK?.offlineResourceFiles || {})[career.id] || './EXPERT_TRACK.md')}">Open offline career handbook →</button></section>`;
}

function renderLabsHub() {
  const career = CAREERS.find((item) => item.id === state.selectedCareerId) || null;
  const labs = localRange.catalog?.labs || [];
  const connected = Boolean(localRange.token && localRange.catalog);
  const rangeStatus = localRange.message || (connected ? "Connected to local lab manager." : "Not connected to the local lab manager.");
  const rangeControls = connected ? labs.map((lab) => `<article class="range-manager-actions"><div><strong>${safeText(lab.title)}</strong><p>${safeText(lab.description)}</p></div><span class="tag">${safeText(lab.state || "unknown").toUpperCase()}</span><button class="button button-primary button-small" data-container-action="start" data-lab-id="${safeText(lab.id)}" ${localRange.busy || !localRange.catalog.available ? "disabled" : ""}>Start</button><button class="button button-secondary button-small" data-container-action="status" data-lab-id="${safeText(lab.id)}" ${localRange.busy || !localRange.catalog.available ? "disabled" : ""}>Status</button><button class="button button-secondary button-small" data-container-action="reset" data-lab-id="${safeText(lab.id)}" ${localRange.busy || !localRange.catalog.available ? "disabled" : ""}>Reset</button><button class="button button-secondary button-small" data-container-action="stop" data-lab-id="${safeText(lab.id)}" ${localRange.busy || !localRange.catalog.available ? "disabled" : ""}>Stop</button>${lab.state === "running" ? `<a class="button button-secondary button-small" href="${safeText(lab.url)}" target="_blank" rel="noopener">Open lab →</a>` : ""}</article>`).join("") : "";
  return `<div class="eyebrow">PRACTICE AFTER YOU LEARN THE CONCEPT</div><h1>Labs and practical exercises</h1><p class="subhead">Start with short practice, then use the lab matched to the topic you have studied. Simulators are useful for first learning; container and virtual-machine labs provide genuine operating-system behaviour when their prerequisites are installed.</p>
    <section class="lab-practice-route"><div><span class="eyebrow">KNOW WHEN TO ENTER A LAB</span><h2>Follow the Study plan's lab-readiness step</h2><p>Complete the related lessons, finish the module practice and pass its checkpoint. The module then shows the relevant lab, its scope and the host setup it needs. Do not treat a visible lab card as proof that your computer is ready.</p></div><button class="button button-secondary button-small" data-view="sequence">Open Study plan →</button></section>
    ${career ? `<div class="resource-context"><strong>Selected career: ${safeText(career.name)}</strong><p>Suggested tools: ${career.tools.map(safeText).join(" · ")}</p><button class="text-link" data-view="career">See the career practice roadmap →</button> · <button class="text-link" data-expert-career="${safeText(career.id)}">Open expert curriculum →</button></div>` : ""}
    <section class="labs-hub-grid">
      <article class="labs-hub-card"><span class="tag tag-green">START HERE · 122 CHALLENGES</span><h2>Linux command practice</h2><p>Practise one small command task at a time, in order: navigation, identity, file reading, search, counts, pipelines and safe report writing. Each challenge gives a hint, explains the command and reveals a worked solution.</p><strong>Best for:</strong><span>Beginners who want to learn and remember Linux commands before using a real shell.</span><button class="button button-primary button-small" data-view="commandlab">Start the Linux command challenges →</button></article>
      <article class="labs-hub-card"><span class="tag">PROFESSIONAL · REAL BASH</span><h2>Real isolated Bash</h2><p>Use normal Bash commands in a genuine Bubblewrap-isolated PTY with synthetic logs and evidence files. This optional mode requires the Linux sidecar and is separate from the beginner virtual exercises.</p><strong>Best for:</strong><span>After learning basic commands and verifying isolation support.</span><button class="button button-secondary button-small" data-view="commandlab" ${state.courseUnits.includes("path-linux") ? "" : "disabled"}>${state.courseUnits.includes("path-linux") ? "Open Bash laboratory →" : "Complete Linux administration first"}</button></article>
      <article class="labs-hub-card"><span class="tag">OPTIONAL · LINUX ONLY</span><h2>Real isolated Linux Bash</h2><p>A genuine interactive Bash shell over a PTY, isolated with Bubblewrap user and network namespaces. This requires the Linux sidecar and supported host kernel features.</p><strong>Best for:</strong><span>After learning basic commands and verifying isolation support.</span><button class="text-link" data-document-path="./LEARNER_HANDBOOK.md">Read the Bash setup section →</button><button class="button button-secondary button-small" data-view="commandlab" ${state.courseUnits.includes("path-linux") ? "" : "disabled"}>${state.courseUnits.includes("path-linux") ? "Open terminal →" : "Complete Linux administration first"}</button></article>
      <article class="labs-hub-card"><span class="tag">OFFLINE PYTHON</span><h2>Python security exercises</h2><p>Six real exercises with fictional logs, CSV and JSON datasets, IOC analysis and SHA-256 integrity checks. Browser Python uses the bundled local Pyodide runtime.</p><strong>Best for:</strong><span>Programming practice and defensive automation.</span><button class="button button-secondary button-small" data-course-module="python-files" ${canOpenCourseModule("python-files", "foundations") ? "" : "disabled"}>Open Python lessons →</button><a class="text-link" href="./labs/python/README.md" target="_blank" rel="noopener">Python exercise guide →</a></article>
      <article class="labs-hub-card"><span class="tag tag-green">NEW · LOCAL WEB TARGET</span><h2>Web security workshop</h2><p>A deliberately vulnerable local training app with synthetic records. Compare vulnerable and fixed SQL handling, object-level authorization, output encoding and debug information.</p><strong>Best for:</strong><span>Learning how HTTP input, application logic and database queries fit together.</span><a class="text-link" href="./labs/web-security-lab/README.md" target="_blank" rel="noopener">Read launch and safety instructions →</a><button class="button button-secondary button-small" data-document-path="./labs/web-security-lab/README.md">Open lab guide →</button></article>
      <article class="labs-hub-card"><span class="tag">NEW · CONTAINER RANGE</span><h2>Office network range</h2><p>Three fixed training containers: a web target, a synthetic records service and an analyst workstation on an internal-only network. Only the web target is published to loopback port 8088.</p><strong>Best for:</strong><span>Service relationships, internal network discovery and evidence-based reporting.</span><button class="button button-secondary button-small" data-range-connect>Configure local range manager →</button><a class="text-link" href="./labs/ranges/office-network/README.md" target="_blank" rel="noopener">Range setup and reset guide →</a><button class="text-link" data-document-path="./labs/ranges/office-network/README.md">Read guide inside CyberQuest →</button></article>
      <article class="labs-hub-card"><span class="tag">NEW · CONTAINER RANGE</span><h2>Blue-team incident range</h2><p>A fixed dashboard, synthetic sign-in event service and analyst workstation on an internal-only network. Only the dashboard is published to loopback port 8090.</p><strong>Best for:</strong><span>Separating evidence from assumptions and practising incident triage.</span><button class="button button-secondary button-small" data-range-connect>Configure local range manager →</button><a class="text-link" href="./labs/ranges/blue-team-incident/README.md" target="_blank" rel="noopener">Range study and reset guide →</a><button class="text-link" data-document-path="./labs/ranges/blue-team-incident/README.md">Read guide inside CyberQuest →</button></article>
      <article class="labs-hub-card"><span class="tag">SIMULATED · OFFLINE</span><h2>Fictional network range</h2><p>Fixed fictional targets teach scope, TCP/UDP observations, scan interpretation and reporting. This does not perform live scanning.</p><strong>Best for:</strong><span>Practising safe assessment methodology.</span><button class="button button-secondary button-small" data-view="range">Open simulated range →</button></article>
    </section>
    <section class="range-manager-card"><div class="section-title-row"><div><h2>Local container lab manager</h2><p>Controls only the packaged, allow-listed CyberQuest Compose files. It does not expose arbitrary Docker commands.</p></div><span class="tag">LOCALHOST ONLY</span></div>
      ${IS_DESKTOP_SHELL
        ? `<p class="section-intro">${safeText(desktopSidecar.error || (desktopSidecar.ready ? "Managed local sidecar is available. Connect to check for a supported container engine." : "Starting the local sidecar…"))}</p><button class="button button-secondary button-small" data-container-action="connect" ${desktopSidecar.ready ? "" : "disabled"}>Connect to managed local lab manager</button>`
        : `<div class="python-connect-row"><label>Sidecar address<input id="range-sidecar-url" type="url" value="${safeText(localRange.baseUrl)}" aria-label="Local CyberQuest sidecar address"></label><label>Private launch token<input id="range-sidecar-token" type="password" autocomplete="off" value="" placeholder="Paste token from sidecar-token.txt" aria-label="Private sidecar token"></label><button class="button button-secondary button-small" data-container-action="connect">Connect</button></div>`}
      <div class="range-manager-status" role="status"><strong>${connected ? `Connected · ${safeText(localRange.catalog.engine || "no compatible container engine")}` : "Not connected"}</strong><p>${safeText(rangeStatus)}</p></div>
      ${rangeControls}
      <p class="section-intro">If no container engine is detected, lessons and simulations remain available. Use the included setup guide. A VM-backed Windows/Active Directory range is a separate optional Copilot/laptop configuration milestone; it is not claimed as installed here.</p>
    </section>`;
}


function expertModuleCard(item) {
  const done = (state.completedExpertLessons || []).includes(item.id);
  const open = canOpenExpertModule(item.id);
  const status = done ? "PASSED" : open ? "NEXT" : "LOCKED";
  return `<button class="expert-module-card ${done ? "completed" : ""}" data-expert-module="${safeText(item.id)}" ${open ? "" : "disabled"} aria-disabled="${!open}"><span class="expert-module-state">${done ? "✓" : open ? "↗" : "🔒"}</span><span class="expert-module-copy"><strong>${safeText(item.title)}</strong><small>${safeText(item.summary)}</small><small class="muted">Prerequisites: ${item.prereq.map(safeText).join(" · ") || "None"}</small></span><span class="tag">${status}</span></button>`;
}

function renderExpertTrack() {
  const data = window.CYBERQUEST_EXPERT_TRACK;
  if (!data || !Array.isArray(data.modules)) return `<h1>Expert Track unavailable</h1><p class="subhead">The expert-track data file did not load. Check that expert-track.js is included before app.js and cached for offline use.</p>`;
  const selectedCareer = CAREERS.find((career) => career.id === activeExpertCareerId) || null;
  const requestedModule = data.modules.find((item) => item.id === activeExpertModuleId) || null;
  const module = requestedModule && canOpenExpertModule(requestedModule.id) ? requestedModule : null;
  const relevant = selectedCareer ? data.modules.filter((item) => (data.careerRoutes[selectedCareer.id] || []).includes(item.id)) : data.modules;
  const done = (state.completedExpertLessons || []).length;
  if (module) {
    const teaching = module.teaching || {};
    const assessment = module.assessment || { question: "What is the most important result of this module?", options: ["Memorize commands", "Produce evidence-backed reasoning", "Use the most tools", "Finish quickly"], answer: 1, explanation: "Professional work is judged by sound reasoning and evidence, not by tool count." };
    const options = (assessment.options || []).map((choice, index) => `<option value="${index}">${safeText(choice)}</option>`).join("");
    return `<div class="eyebrow">EXPERT TRACK · ${safeText(module.level.toUpperCase())}</div><button class="text-link" data-expert-back>← Back to ${selectedCareer ? safeText(selectedCareer.short) : "Expert Track"} curriculum</button><h1>${safeText(module.title)}</h1><p class="subhead">${safeText(module.summary)}</p>
      <div class="expert-detail-grid"><article class="expert-detail-main"><section class="expert-content-block"><h2>Before you begin</h2><p>${module.prereq.map(safeText).join(" · ") || "No formal prerequisite."}</p></section>
      <section class="expert-content-block"><h2>Understand the concept at four levels</h2><div class="expert-teaching-level"><h3>1 · Simple explanation</h3><p>${safeText(teaching.simple || "Start with the purpose and the basic mental model.")}</p></div><div class="expert-teaching-level"><h3>2 · Technical explanation</h3><p>${safeText(teaching.technical || "Understand the components, data flow and technical terms.")}</p></div><div class="expert-teaching-level"><h3>3 · Professional application</h3><p>${safeText(teaching.professional || "Apply the method with documented scope and evidence.")}</p></div><div class="expert-teaching-level"><h3>4 · Advanced analysis</h3><p>${safeText(teaching.advanced || "Investigate limitations, edge cases and competing explanations.")}</p></div></section>
      <section class="expert-content-block"><h2>Practical workflow</h2><ol>${(module.workflow || []).map((step) => `<li>${safeText(step)}</li>`).join("")}</ol></section>
      <section class="expert-content-block expert-lab-brief"><div class="section-title-row"><h2>Laboratory brief</h2><span class="tag">${safeText(module.lab?.mode || "CONTROLLED LAB")}</span></div><p><strong>Topology:</strong> ${safeText(module.lab?.topology || "Use a disposable local lab.")}</p><p><strong>Reset:</strong> ${safeText(module.lab?.reset || "Restore the known clean state after practice.")}</p><p><strong>Boundary:</strong> ${safeText(module.lab?.boundary || "Use only the supplied fictional or explicitly authorized environment.")}</p></section>
      <section class="expert-content-block"><h2>Evidence you must produce</h2><ul>${(module.evidence || []).map((item) => `<li>${safeText(item)}</li>`).join("")}</ul><h3>Pass criteria</h3><ul>${(module.pass || []).map((item) => `<li>${safeText(item)}</li>`).join("")}</ul></section></article>
      <aside class="expert-assessment-card"><span class="tag">KNOWLEDGE CHECK</span><h2>Test your understanding</h2><p>${safeText(assessment.question)}</p><label class="expert-select-label" for="expert-assessment-choice">Choose the best answer</label><select id="expert-assessment-choice"><option value="">Select an answer…</option>${options}</select><label class="expert-evidence-confirm"><input type="checkbox" id="expert-evidence-confirm"> I completed the practical workflow and reviewed the required evidence items.</label><button class="button button-primary" data-expert-submit="${safeText(module.id)}">Submit and mark complete</button>${expertFeedback ? `<div class="feedback ${expertFeedback.startsWith("Correct") ? "" : "wrong"}">${safeText(expertFeedback)}</div>` : ""}<div class="expert-answer-explanation"><strong>What a complete answer should demonstrate</strong><p>${safeText(assessment.explanation || "Explain your reasoning and cite evidence from the lab.")}</p></div></aside></div>`;
  }
  const levels = data.levels || [];
  const levelHtml = levels.map((level) => {
    const items = relevant.filter((item) => item.level === level.id);
    if (!items.length) return "";
    return `<section class="expert-level-section"><div class="section-title-row"><div><span class="eyebrow">${safeText(level.duration)}</span><h2>${safeText(level.title)}</h2></div><span class="tag">${items.filter((item) => state.completedExpertLessons.includes(item.id)).length}/${items.length} COMPLETE</span></div><p>${safeText(level.outcome)}</p><p class="muted">Focus: ${safeText(level.focus)}</p><div class="expert-module-list">${items.map(expertModuleCard).join("")}</div></section>`;
  }).join("");
  const careerButtons = CAREERS.map((career) => `<button class="filter-tab ${activeExpertCareerId === career.id ? "active" : ""}" data-expert-career="${safeText(career.id)}">${safeText(career.short)}</button>`).join("");
  const offlineFile = selectedCareer ? data.offlineResourceFiles?.[selectedCareer.id] : "./EXPERT_TRACK.md";
  return `<div class="eyebrow">STAGE 4 · SPECIALIST DEVELOPMENT · LEVELS 1–5</div><h1>Expert Track</h1><p class="subhead">Go beyond short definitions. Each module teaches the subject at four levels, then asks you to perform a bounded investigation, preserve evidence and explain your conclusions. Expert progression is a study pathway—not a claim of professional certification.</p>
    ${expertAccessMessage() ? `<div class="prerequisite-warning expert-access-lock"><strong>Expert lessons are not unlocked yet.</strong>${safeText(expertAccessMessage())}<button class="button button-secondary button-small" data-view="sequence">Return to your study sequence →</button></div>` : `<div class="prerequisite-ready"><strong>Ready for Expert study:</strong> only the next module in your selected career route can be opened. Passed modules remain available for review.</div>`}
    <div class="expert-summary-strip"><div><strong>${done}/${data.modules.length}</strong><span>modules completed</span></div><div><strong>${relevant.length}</strong><span>modules in this view</span></div><div><strong>5</strong><span>progression levels</span></div><div><strong>8</strong><span>career routes</span></div></div>
    <section class="expert-career-filter"><div class="section-title-row"><h2>Choose the professional route</h2><button class="text-link" data-expert-career="all">Show all modules</button></div><div class="filter-tabs expert-career-tabs"><button class="filter-tab ${activeExpertCareerId === "all" ? "active" : ""}" data-expert-career="all">All expert lessons</button>${careerButtons}</div><p>${selectedCareer ? `<strong>${safeText(selectedCareer.name)}:</strong> ${safeText(selectedCareer.summary)}` : "All expert modules are shown. Select a career to see its recommended sequence."}</p>${offlineFile ? `<button class="button button-secondary button-small" data-document-path="${safeText(offlineFile)}">Open complete offline career handbook →</button>` : ""}</section>
    ${levelHtml || `<div class="empty-state">No modules are mapped to this career yet.</div>`}
    <section class="expert-capstone-note"><h2>What makes the expert level different?</h2><p>Do not equate running a tool with understanding a system. Advanced work requires defined scope, a repeatable method, retained evidence, uncertainty statements, root-cause reasoning, remediation options and a report that another practitioner can reproduce.</p><p>Full multi-machine Windows/Active Directory and complex VM targets depend on the host hypervisor, permitted OS media and additional configuration. The included lessons remain available offline even when those optional runtimes are unavailable.</p></section>`;
}

function renderNotebook() {
  const combined = [...GLOSSARY, ...(window.ACADEMY_GLOSSARY || [])];
  const unique = [...new Map(combined.map(([term, definition]) => [term.toLowerCase(), [term, definition]])).values()];
  const filtered = unique.filter(([term, definition]) => !glossarySearch || `${term} ${definition}`.toLowerCase().includes(glossarySearch.toLowerCase()));
  return `<div class="eyebrow">YOUR POCKET REFERENCE</div><h1>Field guide and glossary</h1><p class="subhead">Search technical vocabulary used across the learning paths. Open a term for its definition, then add your own notes. The glossary is stored with the application and works offline.</p>
  <div class="guide-grid"><article class="glossary-card"><div class="section-title-row"><h2>Searchable glossary</h2><span class="tag">${unique.length} TERMS</span></div><input class="search-box" id="glossary-search" type="search" value="${safeText(glossarySearch)}" placeholder="Search a word or explanation..." aria-label="Search glossary"> <div class="glossary-list">${filtered.map(([term, definition]) => `<details class="glossary-entry"><summary>${safeText(term)}</summary><p>${safeText(definition)}</p></details>`).join("") || `<div class="empty-state">No glossary terms match that search.</div>`}</div></article>
  <article class="notes-card"><h2>Your field notes</h2><p>Write questions, explanations in your own words, or topics to revisit. Notes stay in this browser.</p><textarea id="field-notes" class="notes-area" placeholder="A good question to ask my study group...">${safeText(state.notes)}</textarea><div class="saved-label" id="notes-saved">Saved only on this device.</div></article></div>
  <div class="callout"><strong>Use your own words.</strong> After reading a new term, explain it without looking. If you cannot, return to the lesson and work through the example again.</div>`;
}

function renderProgress() {
  const pct = progressPercent();
  const achievements = [
    ["✦", "First steps", "Complete your first mission.", state.completed.length >= 1],
    ["⌘", "At the command line", "Complete a Foundations mission.", completedCount("foundations") >= 1],
    ["◉", "Signal spotter", "Complete a Blue team mission.", completedCount("blue-team") >= 1],
    ["◇", "Build it safer", "Complete a Web & app security mission.", completedCount("appsec") >= 1],
    ["⌕", "Evidence keeper", "Complete a Digital forensics mission.", completedCount("forensics") >= 1],
    ["✳", "Field researcher", "Complete six missions.", state.completed.length >= 6],
    ["▰", "Course learner", "Pass a guided course unit checkpoint.", state.courseUnits.length >= 1]
  ];
  return `<div class="eyebrow">YOUR LEARNING, YOUR PACE</div><h1>Progress you can build on.</h1><p class="subhead">Your progress is saved on this device. No account, leaderboard, or pressure to rush.</p>
  <div class="progress-hero"><div class="progress-ring" style="--progress:${pct}%"><strong>${pct}%</strong></div><div><h2>${state.completed.length} of ${MISSIONS.length} missions complete</h2><p>${state.xp} XP earned · ${state.visitDays.length} study days logged<br>${state.courseUnits.length} of ${COURSE_MODULES.length} guided course checkpoints passed.</p></div></div>
  <section class="section-block"><div class="section-heading"><div><h2>Your badges</h2><p>Earned by exploring, not by competing.</p></div></div><div class="achievement-grid">${achievements.map(([symbol, title, description, unlocked]) => `<article class="achievement ${unlocked ? "unlocked" : ""}"><span class="achievement-symbol">${symbol}</span><h3>${safeText(title)} ${unlocked ? "✓" : ""}</h3><p>${safeText(description)}</p></article>`).join("")}</div></section>
  <section class="section-block"><div class="section-heading"><div><h2>Track breakdown</h2><p>Pick up another track when you're ready.</p></div></div><div class="glossary-card"><table class="progress-table"><thead><tr><th>LEARNING TRACK</th><th>MISSIONS</th><th>COMPLETE</th></tr></thead><tbody>${TRACKS.map((track) => `<tr><td>${safeText(track.name)}</td><td>${MISSIONS.filter((mission) => mission.track === track.id).length}</td><td>${trackProgress(track.id)}</td></tr>`).join("")}</tbody></table></div></section>
  <section class="section-block"><div class="section-heading"><div><h2>Expert Track</h2><p>Four-layer explanations, practical workflows and career-specific advanced modules.</p></div><button class="text-link" data-view="expert">Open Expert Track →</button></div><div class="glossary-card"><p><strong>${state.completedExpertLessons.length}</strong> of <strong>${window.CYBERQUEST_EXPERT_TRACK?.modules.length || 0}</strong> expert modules completed.</p><div class="progress-track"><span style="width:${Math.round((state.completedExpertLessons.length / Math.max(1, window.CYBERQUEST_EXPERT_TRACK?.modules.length || 1)) * 100)}%"></span></div></div></section>
  <section class="section-block"><div class="section-heading"><div><h2>Guided course</h2><p>All installed paths, from computer basics and Python through professional practice.</p></div><button class="text-link" data-view="learn">Continue course →</button></div><div class="glossary-card"><table class="progress-table"><thead><tr><th>COURSE</th><th>UNITS</th><th>PASSED</th></tr></thead><tbody><tr><td>CyberQuest beginner-to-practice path</td><td>${COURSE_MODULES.length}</td><td>${state.courseUnits.length}/${COURSE_MODULES.length}</td></tr></tbody></table></div></section>
  <section class="section-block"><div class="section-heading"><div><h2>Backup and restore</h2><p>Export a versioned copy of your progress or restore a previously exported CyberQuest backup.</p></div></div><div class="course-tools"><div><strong>Local-only backup</strong><p>The backup contains progress, completed lessons, XP, field notes and study days. It never contains imported executable files.</p></div><div class="course-tool-actions"><button class="button button-secondary button-small" id="export-progress">Export backup</button><label class="button button-secondary button-small pack-import-label">Restore backup<input type="file" id="progress-backup-input" accept=".json,application/json" hidden></label><button class="button button-secondary button-small" id="reset-progress">Reset my progress</button></div></div></section>
  <section class="section-block"><div class="section-heading"><div><h2>System and lab status</h2><p>Honest capability detection for this device.</p></div></div><div class="range-boundary"><span class="safe-dot"></span><div><strong>Browser learning mode</strong><p>Lessons, the local Pyodide Python worker, mission checks, the command simulator and cyber-range simulator are available. Docker, Podman, real PTY shells, isolated native Python and VM laboratories are not claimed unless a compatible runtime is detected and tested.</p></div></div></section>`;
}

function renderDocumentation() {
  if (!documentLibrary.entries && !documentLibrary.loadingIndex && !documentLibrary.error) {
    void loadDocumentationIndex();
  }
  const entries = documentLibrary.entries || [];
  const visible = window.CyberQuestDocumentation
    ? window.CyberQuestDocumentation.searchIndex(entries, documentLibrary.query)
    : [];
  const groups = new Map();
  for (const entry of visible) {
    if (!groups.has(entry.section)) groups.set(entry.section, []);
    groups.get(entry.section).push(entry);
  }
  const selected = entries.find((entry) => entry.path === documentLibrary.selectedPath);
  const reader = documentLibrary.loadingPath
    ? `<div class="empty-state" role="status">Loading ${safeText(selected?.title || "document")}…</div>`
    : documentLibrary.error
      ? `<div class="empty-state" role="alert"><strong>Document could not be opened.</strong>${safeText(documentLibrary.error)}<br><button class="button button-secondary button-small" data-document-retry>Try again</button></div>`
      : documentLibrary.content.has(documentLibrary.selectedPath)
        ? `<article class="document-markdown" tabindex="0" aria-label="Document content">${window.CyberQuestDocumentation.renderMarkdown(documentLibrary.content.get(documentLibrary.selectedPath), new URL(documentLibrary.selectedPath, location.href).href, new URL("./", location.href).href)}</article>`
        : `<div class="empty-state">${documentLibrary.loadingIndex ? "Loading the document catalogue…" : "Choose a guide from the list to read it here."}</div>`;

  return `<div class="eyebrow">READ IT WITHOUT LEAVING THE ACADEMY</div><h1>Guides &amp; documents.</h1><p class="subhead">Browse the learner guides, setup instructions, implementation status and project notes in one place. Documents are cached for offline reading. Search by title or topic, then choose a guide.</p>
  <div class="document-library">
    <aside class="document-catalog" aria-label="Project document catalogue">
      <label class="sr-only" for="document-search">Search guides and documents</label>
      <input class="search-box document-search" id="document-search" type="search" value="${safeText(documentLibrary.query)}" placeholder="Search title or topic…" autocomplete="off">
      <p class="document-count">${visible.length} of ${entries.length} documents</p>
      ${documentLibrary.error && !entries.length ? `<div class="empty-state" role="alert">${safeText(documentLibrary.error)}</div>` : ""}
      ${groups.size
        ? [...groups.entries()].map(([section, items]) => `<section class="document-group"><h2>${safeText(section)}</h2><div class="document-list">${items.map((entry) => `<button class="document-link ${entry.path === documentLibrary.selectedPath ? "active" : ""}" type="button" data-document-path="${safeText(entry.path)}" ${entry.path === documentLibrary.selectedPath ? 'aria-current="page"' : ""}><strong>${safeText(entry.title.replace(/\.md$/i, "").replace(/[-_]/g, " "))}</strong><span>${safeText(entry.summary)}</span></button>`).join("")}</div></section>`).join("")
        : documentLibrary.loadingIndex ? `<div class="empty-state">Reading the document index…</div>` : `<div class="empty-state">No documents match that search.</div>`}
    </aside>
    <section class="document-reader" aria-label="Selected document">
      ${selected ? `<header class="document-reader-head"><span class="tag">${safeText(selected.section)}</span><h2>${safeText(selected.title)}</h2><p>${safeText(selected.summary)}</p><a class="text-link" href="${safeText(selected.path)}" target="_blank" rel="noopener noreferrer">Open the original Markdown file in another tab ↗</a></header>` : ""}
      ${reader}
    </section>
  </div>`;
}

async function loadDocumentationIndex() {
  documentLibrary.loadingIndex = true;
  documentLibrary.error = "";
  try {
    const response = await fetch("./DOCUMENTATION_INDEX.md");
    if (!response.ok) throw new Error(`The document index returned HTTP ${response.status}.`);
    const parser = window.CyberQuestDocumentation;
    if (!parser) throw new Error("The document viewer did not load. Refresh the page and try again.");
    const entries = parser.parseIndex(await response.text());
    if (!entries.length) throw new Error("The document index did not contain any readable Markdown guides.");
    documentLibrary.entries = entries;
    if (!entries.some((entry) => entry.path === documentLibrary.selectedPath)) {
      documentLibrary.selectedPath = entries[0].path;
    }
    documentLibrary.loadingIndex = false;
    if (activeView === "documents") void loadDocumentationFile(documentLibrary.selectedPath);
  } catch (error) {
    documentLibrary.loadingIndex = false;
    documentLibrary.error = error.message || "Check that the local CyberQuest server is running.";
    if (activeView === "documents") renderView();
  }
}

async function loadDocumentationFile(path) {
  if (!documentLibrary.entries) await loadDocumentationIndex();
  const entry = documentLibrary.entries?.find((item) => item.path === path);
  if (!entry) {
    documentLibrary.error = documentLibrary.error || "That file is not in the local document catalogue.";
    showToast(documentLibrary.error);
    if (activeView === "documents") renderView();
    return;
  }
  activeView = "documents";
  documentLibrary.selectedPath = entry.path;
  documentLibrary.error = "";
  if (documentLibrary.content.has(entry.path)) {
    documentLibrary.loadingPath = "";
    renderView();
    return;
  }

  const requestId = ++documentLibrary.requestId;
  documentLibrary.loadingPath = entry.path;
  renderView();
  try {
    const response = await fetch(entry.path);
    if (!response.ok) throw new Error(`${entry.title} returned HTTP ${response.status}.`);
    const content = await response.text();
    if (requestId !== documentLibrary.requestId) return;
    documentLibrary.content.set(entry.path, content);
    documentLibrary.loadingPath = "";
    documentLibrary.error = "";
    if (activeView === "documents") renderView();
  } catch (error) {
    if (requestId !== documentLibrary.requestId) return;
    documentLibrary.loadingPath = "";
    documentLibrary.error = `${error.message || "Network error."} Check that the local server is running.`;
    if (activeView === "documents") renderView();
  }
}

async function initializeDesktopSidecar() {
  if (!IS_DESKTOP_SHELL) return;
  try {
    const invoke = window.__TAURI__?.core?.invoke;
    if (typeof invoke !== "function") {
      throw new Error("The desktop native bridge is unavailable. Restart or reinstall CyberQuest.");
    }
    const info = await invoke("desktop_sidecar_info");
    if (typeof info?.address !== "string" || typeof info?.token !== "string" || !info.token) {
      throw new Error("The desktop app returned incomplete sidecar connection details.");
    }
    desktopSidecar = { address: info.address, token: info.token, error: "", ready: true };
    localRange.baseUrl = info.address;
    localRange.token = info.token;
    pythonSandbox.baseUrl = info.address;
    pythonSandbox.token = info.token;
    isolatedTerminal.baseUrl = info.address;
    isolatedTerminal.token = info.token;
    window.CYBERQUEST_DESKTOP_RUNTIME = { enabled: true, ready: true, error: "" };
  } catch (error) {
    const message = error.message || "The managed Linux sidecar could not be started.";
    desktopSidecar = { ...desktopSidecar, token: "", error: message, ready: false };
    window.CYBERQUEST_DESKTOP_RUNTIME = { enabled: true, ready: false, error: message };
  }
  if (["setup", "labs", "commandlab", "learn"].includes(activeView)) renderView();
}

function renderView() {
  updateSidebar();
  const root = document.getElementById("view-root");
  const views = {
    home: renderHome,
    sequence: renderStudySequence,
    foundations: () => renderLearningPath("foundations"),
    learn: () => renderLearningPath("all"),
    careerhub: renderPaths,
    expert: renderExpertTrack,
    career: () => {
      const career = CAREERS.find((item) => item.id === state.selectedCareerId);
      if (!career) return renderPaths();
      return careerCourseComplete(career.id)
        ? `${renderLearningPath("career")}${renderCareerPractice(career)}`
        : `${renderLearningPath("career")}<div class="prerequisite-warning career-practice-lock"><strong>Career practice unlocks after the specialist course.</strong>Complete the ordered lessons and their checkpoints first. Your next lesson is ${safeText(nextCourseModule("career")?.title || "the next required checkpoint")}.</div>`;
    },
    setup: renderSetupReadiness,
    resources: renderResourcesHub,
    labs: renderLabsHub,
    documents: renderDocumentation,
    range: renderRange,
    commandlab: window.renderCommandLab,
    missions: renderMissions,
    paths: renderPaths,
    notebook: renderNotebook,
    progress: renderProgress
  };
  root.innerHTML = (views[activeView] || renderHome)();
  if (activeView === "commandlab") {
    mountIsolatedTerminal();
    syncIsolatedTerminalControls();
    startIsolatedTerminalPolling();
    const beginnerChallenges = root.querySelector(".cl-simulator-panel");
    if (beginnerChallenges) {
      beginnerChallenges.open = true;
      beginnerChallenges.scrollIntoView({ block: "start" });
    }
  }
  syncPyodideControls();
}


async function containerRangeRequest(path, method = "GET") {
  if (!localRange.token) throw new Error("Connect to the local sidecar first using its private launch token.");
  const response = await fetch(`${localRange.baseUrl}${path}`, { method, headers: { Authorization: `Bearer ${localRange.token}`, ...(method === "POST" ? { "Content-Type": "application/json" } : {}) }, ...(method === "POST" ? { body: "{}" } : {}) });
  let result;
  try { result = await response.json(); } catch { throw new Error(`The local sidecar returned invalid data (HTTP ${response.status}).`); }
  if (!response.ok) throw new Error(result.error || `Local range operation failed (HTTP ${response.status}).`);
  return result;
}

async function performContainerRangeAction(action, labId = "") {
  try {
    localRange.busy = true;
    if (action === "connect") {
      localRange.baseUrl = getLocalSidecarUrl(document.getElementById("range-sidecar-url")?.value || localRange.baseUrl);
      const token = document.getElementById("range-sidecar-token")?.value.trim() || localRange.token;
      if (!token) throw new Error("Paste the private launch token from the sidecar token file.");
      localRange.token = token;
      const catalog = await containerRangeRequest("/api/v1/ranges");
      if (catalog.available) {
        for (const lab of catalog.labs) {
          const initialStatus = await containerRangeRequest(`/api/v1/ranges/${encodeURIComponent(lab.id)}/status`);
          lab.state = initialStatus.state;
        }
      }
      localRange.catalog = catalog;
      localRange.message = catalog.available ? `Connected. Local ${catalog.engine} engine detected; packaged labs are ready to launch.` : "Connected to the sidecar, but no reachable local Docker/Podman Compose engine was detected. Read the included setup guide.";
      const tokenInput = document.getElementById("range-sidecar-token");
      if (tokenInput) tokenInput.value = "";
    } else {
      const actionMap = { start: "start", stop: "stop", reset: "reset", status: "status" };
      if (!actionMap[action]) throw new Error("Unknown range operation.");
      if (!localRange.catalog?.labs.some((lab) => lab.id === labId)) throw new Error("Choose a packaged lab from the connected range catalog.");
      const result = await containerRangeRequest(`/api/v1/ranges/${encodeURIComponent(labId)}/${action}`, action === "status" ? "GET" : "POST");
      const catalog = await containerRangeRequest("/api/v1/ranges");
      const updatedLab = catalog.labs.find((lab) => lab.id === labId);
      if (updatedLab) updatedLab.state = result.state;
      localRange.catalog = catalog;
      localRange.message = `${result.state || "Status checked"}. ${result.stdout || result.stderr || "The operation completed."}`;
    }
  } catch (error) {
    localRange.message = error.message || "The local container range operation failed.";
    localRange.catalog = localRange.catalog || null;
    showToast(localRange.message.slice(0, 150));
  } finally {
    localRange.busy = false;
    renderView();
  }
}

function getLocalSidecarUrl(value) {
  let url;
  try {
    url = new URL(value);
  } catch {
    throw new Error("Enter a valid local sidecar address.");
  }
  if (url.protocol !== "http:" || !["127.0.0.1", "localhost", "[::1]", "::1"].includes(url.hostname) || url.username || url.password || url.pathname !== "/" || url.search || url.hash) {
    throw new Error("For safety, the Python sidecar address must be an HTTP loopback address without a path.");
  }
  return url.origin;
}

async function requestSetupDiagnostics() {
  const tokenField = document.getElementById("diagnostics-token");
  let token = tokenField?.value.trim() || (IS_DESKTOP_SHELL ? desktopSidecar.token : "");
  if (!token) {
    setupReadiness.error = IS_DESKTOP_SHELL ? desktopSidecar.error || "The managed Linux sidecar is not ready." : "Enter the private launch token printed by the running Linux sidecar.";
    renderView();
    return;
  }
  let baseUrl;
  try {
    const sidecarAddress = IS_DESKTOP_SHELL
      ? desktopSidecar.address
      : document.getElementById("diagnostics-sidecar-url")?.value || "http://127.0.0.1:8765";
    baseUrl = getLocalSidecarUrl(sidecarAddress);
  } catch (error) {
    setupReadiness.error = error.message || "Enter a valid loopback sidecar address.";
    renderView();
    return;
  }

  setupReadiness.busy = true;
  setupReadiness.error = "";
  renderView();
  try {
    const response = await fetch(`${baseUrl}/api/v1/diagnostics`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    let result;
    try {
      result = await response.json();
    } catch {
      throw new Error(`The sidecar returned invalid diagnostics (HTTP ${response.status}).`);
    }
    if (!response.ok) throw new Error(result.error || `The sidecar returned HTTP ${response.status}.`);
    if (!result.tools || !result.features || !result.reportScope) {
      throw new Error("The sidecar response is missing required diagnostic fields.");
    }
    setupReadiness.diagnostics = result;
  } catch (error) {
    setupReadiness.error = error.message || "The authenticated sidecar check failed.";
  } finally {
    token = "";
    const currentTokenField = document.getElementById("diagnostics-token");
    if (currentTokenField) currentTokenField.value = "";
    setupReadiness.busy = false;
    if (activeView === "setup") renderView();
  }
}

async function pythonSidecarRequest(path, { method = "GET", body } = {}) {
  if (!pythonSandbox.token) throw new Error("Connect to the local sidecar first.");
  const response = await fetch(`${pythonSandbox.baseUrl}${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${pythonSandbox.token}`,
      ...(body === undefined ? {} : { "Content-Type": "application/json" })
    },
    ...(body === undefined ? {} : { body: JSON.stringify(body) })
  });
  let result;
  try {
    result = await response.json();
  } catch {
    throw new Error(`The sidecar returned an invalid response (HTTP ${response.status}).`);
  }
  if (!response.ok) throw new Error(result.error || `The sidecar returned HTTP ${response.status}.`);
  return result;
}

function setPythonStatus(message, isError = false) {
  const status = document.getElementById("python-sandbox-status");
  if (status) {
    status.textContent = message;
    status.classList.toggle("error-text", isError);
  }
}

function syncPythonControls() {
  const connected = Boolean(pythonSandbox.sessionId);
  document.querySelectorAll("[data-python-action]").forEach((button) => {
    button.disabled = (!connected && button.dataset.pythonAction !== "connect") ||
      (IS_DESKTOP_SHELL && !desktopSidecar.ready);
  });
  const tag = document.querySelector(".python-sandbox .tag");
  if (tag) tag.textContent = connected ? "CONNECTED" : "LOCAL SIDECAR REQUIRED";
}

async function performPythonAction(action) {
  const status = document.getElementById("python-sandbox-status");
  const output = document.getElementById("python-sandbox-output");
  if (!status || !output) return;
  try {
    if (action === "connect") {
      const tokenInput = document.getElementById("python-sidecar-token");
      const token = tokenInput?.value.trim() || pythonSandbox.token || desktopSidecar.token;
      if (!token) throw new Error("Paste the private launch token from the sidecar token file.");
      pythonSandbox.baseUrl = getLocalSidecarUrl(document.getElementById("python-sidecar-url")?.value || pythonSandbox.baseUrl);
      pythonSandbox.token = token;
      setPythonStatus("Checking local capabilities…");
      const capabilities = await pythonSidecarRequest("/api/v1/capabilities");
      pythonSandbox.capabilities = capabilities;
      if (!capabilities.nativePythonIsolated) {
        setPythonStatus("Isolated Python is unavailable. Use the existing manual Python exercises; no code was sent for execution.", true);
        pythonSandbox.token = "";
        return;
      }
      const session = await pythonSidecarRequest("/api/v1/python/sessions", { method: "POST", body: {} });
      pythonSandbox.sessionId = session.id;
      if (tokenInput) tokenInput.value = "";
      output.textContent = `Connected with ${capabilities.pythonIsolationProvider}.\n${session.isolation}\n${session.filesystem}\n`;
      setPythonStatus("Connected. Code runs offline in a private, disposable workspace.");
      syncPythonControls();
      return;
    }

    if (!pythonSandbox.sessionId) throw new Error("Connect to the local sidecar before using the sandbox.");
    const endpoint = `/api/v1/python/sessions/${encodeURIComponent(pythonSandbox.sessionId)}`;
    if (action === "run") {
      const code = document.getElementById("python-code")?.value || "";
      const stdin = document.getElementById("python-stdin")?.value || "";
      const timeoutMs = Number(document.getElementById("python-timeout")?.value || 2000);
      setPythonStatus("Running inside the isolated Python sandbox…");
      const result = await pythonSidecarRequest(`${endpoint}/execute`, {
        method: "POST",
        body: { code, stdin, timeoutMs }
      });
      const parts = [];
      if (result.stdout) parts.push(result.stdout);
      if (result.stderr) parts.push(`ERROR OUTPUT\n${result.stderr}`);
      if (result.stdoutTruncated || result.stderrTruncated) parts.push("[Output limited to 128 KiB.]");
      if (result.timedOut) parts.push("[Stopped after the two-second execution limit.]");
      if (result.stopped) parts.push("[Execution stopped by learner.]");
      if (result.storageLimited) parts.push("[The session workspace exceeded its 16 MiB or 256-file limit. Reset the workspace to continue.]");
      if (!parts.length) parts.push("(The program produced no output.)");
      output.textContent = parts.join("\n");
      setPythonStatus(`Finished with exit code ${result.exitCode} in ${result.durationMs} ms${result.timedOut ? " (time limit reached)" : ""}.`);
    } else if (action === "stop") {
      await pythonSidecarRequest(`${endpoint}/stop`, { method: "POST", body: {} });
      setPythonStatus("Stop requested. The isolated process was terminated.");
    } else if (action === "reset") {
      await pythonSidecarRequest(`${endpoint}/reset`, { method: "POST", body: {} });
      output.textContent = "Workspace reset. Files created in this session were removed.";
      setPythonStatus("Sandbox workspace reset.");
    } else if (action === "destroy") {
      await pythonSidecarRequest(`${endpoint}/destroy`, { method: "POST", body: {} });
      pythonSandbox.sessionId = "";
      pythonSandbox.token = "";
      output.textContent = "Session destroyed. Its private workspace was deleted.";
      setPythonStatus("Session destroyed. Connect again to start another session.");
      syncPythonControls();
    }
  } catch (error) {
    setPythonStatus(error.message || "The local Python sandbox request failed.", true);
  }
}

function syncPyodideControls() {
  const status = document.getElementById("pyodide-status");
  const output = document.getElementById("pyodide-output");
  if (status) {
    status.textContent = pyodideRunner.status;
    status.classList.toggle("error-text", pyodideRunner.status.startsWith("Error:"));
  }
  if (output) output.textContent = pyodideRunner.output;
  document.querySelectorAll("[data-pyodide-action]").forEach((button) => {
    const action = button.dataset.pyodideAction;
    button.disabled = action === "run" ? pyodideRunner.running : !pyodideRunner.worker;
  });
}

function appendPyodideOutput(text) {
  const maximum = 65536;
  const remaining = maximum - pyodideRunner.output.length;
  if (remaining > 0) pyodideRunner.output += text.slice(0, remaining);
  if (text.length > remaining && !pyodideRunner.output.includes("[Output limited to 64 KiB.]")) {
    pyodideRunner.output += "\n[Output limited to 64 KiB.]\n";
  }
  syncPyodideControls();
}

function clearPyodideTimers() {
  window.clearTimeout(pyodideRunner.timeoutId);
  window.clearTimeout(pyodideRunner.loadTimeoutId);
  pyodideRunner.timeoutId = 0;
  pyodideRunner.loadTimeoutId = 0;
}

function terminatePyodideWorker(status, output = "") {
  clearPyodideTimers();
  pyodideRunner.worker?.terminate();
  pyodideRunner.worker = null;
  pyodideRunner.ready = false;
  pyodideRunner.running = false;
  pyodideRunner.pendingRun = null;
  pyodideRunner.status = status;
  if (output) pyodideRunner.output = output;
  syncPyodideControls();
}

function dispatchPyodideRun() {
  if (!pyodideRunner.worker || !pyodideRunner.ready || !pyodideRunner.pendingRun) return;
  const run = pyodideRunner.pendingRun;
  pyodideRunner.pendingRun = null;
  pyodideRunner.status = "Running Python in the local WebAssembly worker…";
  pyodideRunner.timeoutId = window.setTimeout(() => {
    terminatePyodideWorker(
      `Stopped at the ${run.timeoutMs / 1000}-second time limit. The worker was terminated and its memory cleared.`,
      `${pyodideRunner.output}\n[Execution stopped at the time limit. Run again to start a fresh interpreter.]\n`
    );
  }, run.timeoutMs);
  try {
    pyodideRunner.worker.postMessage({ type: "run", ...run });
  } catch (error) {
    terminatePyodideWorker(`Error: Could not start Python: ${error.message || "worker message failed."}`);
  }
  syncPyodideControls();
}

function handlePyodideWorkerMessage(worker, event) {
  if (worker !== pyodideRunner.worker) return;
  const message = event.data || {};
  if (message.type === "loading") {
    pyodideRunner.status = "Loading the bundled Python runtime and fictional sample files…";
    syncPyodideControls();
    return;
  }
  if (message.type === "ready") {
    pyodideRunner.ready = true;
    window.clearTimeout(pyodideRunner.loadTimeoutId);
    pyodideRunner.loadTimeoutId = 0;
    pyodideRunner.status = "Local Python runtime ready. Starting the requested code.";
    if (pyodideRunner.pendingRun) dispatchPyodideRun();
    else syncPyodideControls();
    return;
  }
  if (message.type === "error" && message.phase === "load") {
    terminatePyodideWorker(`Error: Could not load the offline Python runtime: ${message.text}`);
    return;
  }
  if (!pyodideRunner.running || message.runId !== pyodideRunner.runId) return;
  if (message.type === "stdout" || message.type === "stderr") {
    appendPyodideOutput(message.text || "");
  } else if (message.type === "output-limit") {
    appendPyodideOutput("\n[Output limited to 64 KiB.]\n");
  } else if (message.type === "error") {
    appendPyodideOutput(`\n${message.text || "Python worker error."}\n`);
    terminatePyodideWorker("Error: The Python worker failed and was terminated.");
  } else if (message.type === "finished") {
    window.clearTimeout(pyodideRunner.timeoutId);
    pyodideRunner.timeoutId = 0;
    pyodideRunner.running = false;
    pyodideRunner.status = message.failed
      ? "Python finished with an error. Read the traceback in the output."
      : "Python finished in the offline WebAssembly worker.";
    syncPyodideControls();
  }
}

function startPyodideRun() {
  if (pyodideRunner.running) return;
  const code = document.getElementById("python-code")?.value || "";
  const stdin = document.getElementById("python-stdin")?.value || "";
  const timeoutMs = Number(document.getElementById("python-timeout")?.value || 2000);
  if (!code.trim()) {
    pyodideRunner.status = "Error: Enter some Python code before running it.";
    syncPyodideControls();
    return;
  }
  if (code.length > 262144 || stdin.length > 65536) {
    pyodideRunner.status = "Error: Python code is limited to 256 KiB and standard input to 64 KiB.";
    syncPyodideControls();
    return;
  }
  if (![1000, 2000, 5000].includes(timeoutMs)) {
    pyodideRunner.status = "Error: Choose a one-, two- or five-second execution limit.";
    syncPyodideControls();
    return;
  }

  pyodideRunner.runId += 1;
  pyodideRunner.running = true;
  pyodideRunner.output = "";
  pyodideRunner.status = "Starting the bundled offline Python runtime…";
  pyodideRunner.pendingRun = { runId: pyodideRunner.runId, code, stdin, timeoutMs };
  try {
    if (!pyodideRunner.worker) {
      if (typeof Worker !== "function") throw new Error("This browser does not support Web Workers.");
      const worker = new Worker(new URL("./pyodide-worker.js", window.location.href), { name: "cyberquest-pyodide" });
      pyodideRunner.worker = worker;
      worker.addEventListener("message", (event) => handlePyodideWorkerMessage(worker, event));
      worker.addEventListener("error", (event) => {
        event.preventDefault();
        if (worker === pyodideRunner.worker) {
          terminatePyodideWorker(`Error: The Python worker stopped unexpectedly: ${event.message || "unknown worker error."}`);
        }
      });
      pyodideRunner.loadTimeoutId = window.setTimeout(() => {
        if (worker === pyodideRunner.worker && !pyodideRunner.ready) {
          terminatePyodideWorker("Error: The offline Python runtime did not finish loading within 60 seconds.");
        }
      }, 60000);
    }
    if (pyodideRunner.ready) dispatchPyodideRun();
  } catch (error) {
    terminatePyodideWorker(`Error: Could not start offline Python: ${error.message || "worker unavailable."}`);
  }
  syncPyodideControls();
}

function performPyodideAction(action) {
  if (action === "run") {
    startPyodideRun();
  } else if (action === "stop" && pyodideRunner.worker) {
    terminatePyodideWorker(
      "Stopped. The worker was terminated; any in-memory Python files and variables were cleared.",
      `${pyodideRunner.output}\n[Worker stopped by learner.]\n`
    );
  } else if (action === "reset" && pyodideRunner.worker) {
    terminatePyodideWorker(
      "Browser workspace reset. Run again to start a fresh interpreter with the sample files.",
      "Python interpreter reset. No code ran during this reset."
    );
  }
}

function isolatedTerminalCollectionPath() {
  if (isolatedTerminal.provider === "analyst-container" && isolatedTerminal.rangeId) {
    return "/api/v1/ranges/" + encodeURIComponent(isolatedTerminal.rangeId) + "/terminal/sessions";
  }
  return "/api/v1/terminal/sessions";
}

function isolatedTerminalActionPath(action) {
  if (!isolatedTerminal.sessionId) throw new Error("No isolated terminal session is active.");
  return isolatedTerminalCollectionPath() + "/" + encodeURIComponent(isolatedTerminal.sessionId) + "/" + action;
}
async function isolatedTerminalRequest(path, { method = "GET", body } = {}) {
  if (!isolatedTerminal.token) throw new Error("Connect to the local sidecar first.");
  const response = await fetch(`${isolatedTerminal.baseUrl}${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${isolatedTerminal.token}`,
      ...(body === undefined ? {} : { "Content-Type": "application/json" })
    },
    ...(body === undefined ? {} : { body: JSON.stringify(body) })
  });
  let result;
  try {
    result = await response.json();
  } catch {
    throw new Error(`The sidecar returned an invalid response (HTTP ${response.status}).`);
  }
  if (!response.ok) throw new Error(result.error || `The sidecar returned HTTP ${response.status}.`);
  return result;
}

function setIsolatedTerminalStatus(message, isError = false) {
  const status = document.getElementById("isolated-terminal-status");
  if (status) {
    status.textContent = message;
    status.classList.toggle("error-text", isError);
  }
}

function mountIsolatedTerminal() {
  const host = document.getElementById("isolated-terminal-host");
  if (!host) return;
  if (!window.Terminal || !window.FitAddon?.FitAddon) {
    setIsolatedTerminalStatus("Bundled xterm.js assets are unavailable. The virtual simulator remains usable.", true);
    return;
  }
  if (isolatedTerminal.resizeObserver) isolatedTerminal.resizeObserver.disconnect();
  if (isolatedTerminal.terminal) isolatedTerminal.terminal.dispose();
  const terminal = new window.Terminal({
    allowProposedApi: false,
    convertEol: true,
    cursorBlink: true,
    fontFamily: "ui-monospace, SFMono-Regular, Consolas, monospace",
    fontSize: 13,
    scrollback: 2000,
    screenReaderMode: true,
    theme: {
      background: "#0b100d",
      foreground: "#c8d7c3",
      cursor: "#b6f26e",
      selectionBackground: "#526b48"
    }
  });
  const fitAddon = new window.FitAddon.FitAddon();
  terminal.loadAddon(fitAddon);
  terminal.open(host);
  isolatedTerminal.terminal = terminal;
  isolatedTerminal.fitAddon = fitAddon;
  if (isolatedTerminal.outputHistory) terminal.write(isolatedTerminal.outputHistory);
  const resizeObserver = new ResizeObserver(() => {
    fitAddon.fit();
  });
  resizeObserver.observe(host);
  isolatedTerminal.resizeObserver = resizeObserver;
  terminal.onResize(({ cols, rows }) => {
    if (!isolatedTerminal.sessionId || isolatedTerminal.state !== "running") return;
    const sessionId = isolatedTerminal.sessionId;
    window.clearTimeout(isolatedTerminal.resizeTimer);
    isolatedTerminal.resizeTimer = window.setTimeout(() => {
      void isolatedTerminalRequest(
        isolatedTerminalActionPath("resize"),
        { method: "POST", body: { columns: cols, rows } }
      ).catch((error) => {
        if (sessionId === isolatedTerminal.sessionId) setIsolatedTerminalStatus(error.message || "Terminal resize failed.", true);
      });
    }, 100);
  });
  terminal.onData((data) => {
    if (!isolatedTerminal.sessionId || isolatedTerminal.state !== "running") return;
    isolatedTerminal.inputQueue += data;
    scheduleIsolatedTerminalInput();
  });
  fitAddon.fit();
  if (isolatedTerminal.sessionId) {
    syncIsolatedTerminalControls();
    startIsolatedTerminalPolling();
  }
}

function syncIsolatedTerminalControls() {
  const connected = Boolean(isolatedTerminal.sessionId);
  document.querySelectorAll("[data-shell-action]").forEach((button) => {
    const action = button.dataset.shellAction;
    button.disabled = isolatedTerminal.actionPending || (action === "connect"
      ? connected || (IS_DESKTOP_SHELL && !desktopSidecar.ready)
      : !connected || (["interrupt", "stop"].includes(action) && isolatedTerminal.state !== "running"));
  });
  const providerSelect = document.getElementById("terminal-provider");
  if (providerSelect) {
    providerSelect.disabled = connected || isolatedTerminal.actionPending;
    if (connected) providerSelect.value = isolatedTerminal.provider === "analyst-container" ? isolatedTerminal.rangeId : "bubblewrap";
  }
  if (connected) {
    const label = isolatedTerminal.provider === "analyst-container"
      ? isolatedTerminal.rangeId + " analyst container"
      : "isolated Bubblewrap Bash sandbox";
    setIsolatedTerminalStatus(label + ": " + isolatedTerminal.state + ". The session expires after 30 minutes.");
  }
}

function scheduleIsolatedTerminalInput() {
  if (isolatedTerminal.inputSending || !isolatedTerminal.inputQueue || !isolatedTerminal.sessionId) return;
  isolatedTerminal.inputSending = true;
  const flush = async () => {
    const sessionId = isolatedTerminal.sessionId;
    const generation = isolatedTerminal.generation;
    let byteCount = 0;
    let characterCount = 0;
    for (const character of isolatedTerminal.inputQueue) {
      const characterBytes = new TextEncoder().encode(character).length;
      if (byteCount + characterBytes > 4096) break;
      byteCount += characterBytes;
      characterCount += character.length;
    }
    const text = isolatedTerminal.inputQueue.slice(0, characterCount);
    isolatedTerminal.inputQueue = isolatedTerminal.inputQueue.slice(characterCount);
    try {
      await isolatedTerminalRequest(
        isolatedTerminalActionPath("input"),
        { method: "POST", body: { text } }
      );
    } catch (error) {
      if (sessionId === isolatedTerminal.sessionId && generation === isolatedTerminal.generation) {
        isolatedTerminal.inputQueue = "";
        setIsolatedTerminalStatus(`Terminal input failed and pending keystrokes were discarded. Re-enter them. ${error.message || ""}`, true);
      }
    } finally {
      isolatedTerminal.inputSending = false;
      if (isolatedTerminal.inputQueue && isolatedTerminal.sessionId && generation === isolatedTerminal.generation) {
        window.setTimeout(scheduleIsolatedTerminalInput, 35);
      }
    }
  };
  const task = flush();
  isolatedTerminal.inputPromise = task;
  void task.finally(() => {
    if (isolatedTerminal.inputPromise === task) isolatedTerminal.inputPromise = null;
  });
}

function startIsolatedTerminalPolling() {
  if (isolatedTerminal.polling || !isolatedTerminal.sessionId || isolatedTerminal.state !== "running") return;
  isolatedTerminal.polling = true;
  const poll = async () => {
    const generation = isolatedTerminal.generation;
    if (!document.getElementById("isolated-terminal-host") || !isolatedTerminal.sessionId) {
      isolatedTerminal.polling = false;
      return;
    }
    const sessionId = isolatedTerminal.sessionId;
    let delay = 0;
    try {
      const result = await isolatedTerminalRequest(
        isolatedTerminalActionPath("poll"),
        { method: "POST", body: { cursor: isolatedTerminal.cursor, waitMs: 750 } }
      );
      if (sessionId !== isolatedTerminal.sessionId || generation !== isolatedTerminal.generation) {
        isolatedTerminal.polling = false;
        return;
      }
      if (result.output) {
        const text = `${result.truncated ? "\r\n[Earlier terminal output was truncated.]\r\n" : ""}${result.output}`;
        isolatedTerminal.outputHistory = (isolatedTerminal.outputHistory + text).slice(-MAX_ISOLATED_TERMINAL_BUFFER);
        isolatedTerminal.terminal?.write(text);
      }
      isolatedTerminal.cursor = result.cursor;
      isolatedTerminal.state = result.state;
      syncIsolatedTerminalControls();
      if (result.quotaLimited) setIsolatedTerminalStatus("Workspace quota reached; the isolated shell was stopped. Reset to continue.", true);
      else if (result.state !== "running") setIsolatedTerminalStatus("Shell stopped. Reset to start with a clean workspace.");
      if (result.state !== "running") {
        isolatedTerminal.polling = false;
        return;
      }
    } catch (error) {
      if (generation === isolatedTerminal.generation) {
        setIsolatedTerminalStatus(error.message || "The isolated terminal connection failed.", true);
      }
      delay = 1500;
    }
    if (
      generation === isolatedTerminal.generation &&
      isolatedTerminal.sessionId &&
      isolatedTerminal.state === "running" &&
      document.getElementById("isolated-terminal-host")
    ) {
      window.setTimeout(poll, delay);
    } else {
      isolatedTerminal.polling = false;
    }
  };
  const task = poll();
  isolatedTerminal.pollPromise = task;
  void task.finally(() => {
    if (isolatedTerminal.pollPromise === task) isolatedTerminal.pollPromise = null;
  });
}

async function invalidateIsolatedTerminalIO() {
  isolatedTerminal.generation += 1;
  isolatedTerminal.inputQueue = "";
  const pending = [isolatedTerminal.inputPromise, isolatedTerminal.pollPromise].filter(Boolean);
  await Promise.all(pending);
}

async function performIsolatedTerminalAction(action) {
  const terminal = isolatedTerminal.terminal;
  if (!terminal) {
    setIsolatedTerminalStatus("The terminal display is unavailable. Use the virtual simulator below.", true);
    return;
  }
  if (isolatedTerminal.actionPending) return;
  isolatedTerminal.actionPending = true;
  syncIsolatedTerminalControls();
  try {
    if (action === "connect") {
      const base = getLocalSidecarUrl(document.getElementById("terminal-sidecar-url")?.value || isolatedTerminal.baseUrl);
      const tokenInput = document.getElementById("terminal-sidecar-token");
      const token = tokenInput?.value.trim() || isolatedTerminal.token || desktopSidecar.token;
      if (!token) throw new Error("Paste the private launch token from the sidecar token file.");
      isolatedTerminal.baseUrl = base;
      isolatedTerminal.token = token;
      const selectedProvider = document.getElementById("terminal-provider")?.value || "bubblewrap";
      const capabilities = await isolatedTerminalRequest("/api/v1/capabilities");
      let sessionPath = "/api/v1/terminal/sessions";
      if (selectedProvider === "bubblewrap") {
        isolatedTerminal.provider = "bubblewrap";
        isolatedTerminal.rangeId = "";
        setIsolatedTerminalStatus("Checking Linux Bubblewrap sandbox capability…");
        if (!capabilities.realPty || capabilities.terminalIsolationProvider !== "bubblewrap") {
          isolatedTerminal.token = "";
          throw new Error("A tested Bubblewrap PTY is unavailable. Use the browser simulator or a supported Linux host.");
        }
      } else if (["office-network", "blue-team-incident"].includes(selectedProvider)) {
        isolatedTerminal.provider = "analyst-container";
        isolatedTerminal.rangeId = selectedProvider;
        setIsolatedTerminalStatus("Checking the selected analyst container…");
        if (!capabilities.analystContainerTerminal) {
          throw new Error("The local analyst-container terminal is unavailable on this Linux host.");
        }
        const rangeStatus = await isolatedTerminalRequest("/api/v1/ranges/" + encodeURIComponent(selectedProvider) + "/status");
        if (rangeStatus.state !== "running") {
          throw new Error("Start this range in Labs & practice first, then connect to its analyst workstation.");
        }
        sessionPath = isolatedTerminalCollectionPath();
      } else {
        throw new Error("Choose one of the packaged CyberQuest terminal environments.");
      }
      const session = await isolatedTerminalRequest(sessionPath, { method: "POST", body: {} });
      isolatedTerminal.sessionId = session.id;
      isolatedTerminal.generation += 1;
      isolatedTerminal.cursor = 0;
      isolatedTerminal.state = session.state;
      isolatedTerminal.outputHistory = "";
      if (tokenInput) tokenInput.value = "";
      terminal?.writeln(`Connected: ${session.terminal}`);
      terminal?.writeln(session.isolation);
      terminal?.writeln(session.filesystem);
      terminal?.writeln(isolatedTerminal.provider === "analyst-container" ? "Network access is restricted to this isolated training range; no host folders or engine socket are mounted." : "The Bubblewrap workspace has no network access and no personal host folders.");
      setIsolatedTerminalStatus("Connected. xterm.js is attached to the selected local Bash environment.");
      syncIsolatedTerminalControls();
      if (terminal) {
        await isolatedTerminalRequest(
          isolatedTerminalActionPath("resize"),
          { method: "POST", body: { columns: terminal.cols, rows: terminal.rows } }
        );
      }
      startIsolatedTerminalPolling();
      return;
    }
    if (!isolatedTerminal.sessionId) throw new Error("Connect to the local sidecar before using Bash.");
    if (action === "interrupt") {
      isolatedTerminal.inputQueue += "\u0003";
      scheduleIsolatedTerminalInput();
    } else if (action === "stop") {
      await invalidateIsolatedTerminalIO();
      isolatedTerminal.state = "stopping";
      const result = await isolatedTerminalRequest(isolatedTerminalActionPath("stop"), { method: "POST", body: {} });
      isolatedTerminal.state = result.state;
      setIsolatedTerminalStatus("Shell stopped. Reset to start a clean session.");
    } else if (action === "reset") {
      await invalidateIsolatedTerminalIO();
      isolatedTerminal.state = "resetting";
      const result = await isolatedTerminalRequest(isolatedTerminalActionPath("reset"), { method: "POST", body: {} });
      isolatedTerminal.state = result.state;
      isolatedTerminal.cursor = 0;
      isolatedTerminal.outputHistory = "";
      terminal.clear();
      terminal.writeln("A new isolated Bash shell was started. Container scratch files remain until the range itself is reset.");
      setIsolatedTerminalStatus("Shell restarted. Reset the entire range to clear its temporary filesystem.");
      startIsolatedTerminalPolling();
    } else if (action === "destroy") {
      await invalidateIsolatedTerminalIO();
      await isolatedTerminalRequest(isolatedTerminalActionPath("destroy"), { method: "POST", body: {} });
      isolatedTerminal.sessionId = "";
      isolatedTerminal.token = "";
      isolatedTerminal.provider = "bubblewrap";
      isolatedTerminal.rangeId = "";
      isolatedTerminal.cursor = 0;
      isolatedTerminal.state = "";
      isolatedTerminal.outputHistory = "";
      isolatedTerminal.inputQueue = "";
      terminal.clear();
      terminal.writeln("Session disconnected. Range scratch data remains until you reset or stop the range.");
      setIsolatedTerminalStatus("Disconnected. The container range remains available until you stop it.");
    }
  } catch (error) {
    setIsolatedTerminalStatus(error.message || "The isolated terminal request failed.", true);
  } finally {
    isolatedTerminal.actionPending = false;
    syncIsolatedTerminalControls();
  }
}

function answerCourseUnit(moduleId, selectedIndex) {
  const courseModule = COURSE_MODULES.find((module) => module.id === moduleId);
  if (!courseModule) return;
  if (!canOpenCourseModule(moduleId)) {
    showToast("Pass the previous checkpoint in your ordered route before answering this one.");
    return;
  }
  if (!state.completedPractice.includes(moduleId)) {
    showToast("Complete the topic practice first. The checkpoint unlocks after practice.");
    return;
  }
  const missingPrerequisites = (courseModule.prerequisites || []).filter((id) => !state.courseUnits.includes(id));
  const feedback = document.getElementById("course-feedback");
  const buttons = [...document.querySelectorAll("[data-course-answer]")];
  if (missingPrerequisites.length) {
    const names = missingPrerequisites.map((id) => COURSE_MODULES.find((module) => module.id === id)?.title || id);
    if (feedback) feedback.innerHTML = `<div class="feedback wrong"><strong>Prerequisites not complete.</strong> Pass these paths first: ${names.map(safeText).join(" · ")}</div>`;
    return;
  }
  if (selectedIndex !== courseModule.answer) {
    feedback.innerHTML = `<div class="feedback wrong"><strong>Not quite—try again.</strong> Review the lesson above and choose the answer that best fits the question.</div>`;
    buttons.forEach((button) => {
      button.disabled = false;
      button.classList.remove("incorrect");
      if (Number(button.dataset.courseAnswer.split(":")[1]) === selectedIndex) button.classList.add("incorrect");
    });
    return;
  }
  buttons.forEach((button) => {
    button.disabled = true;
    if (Number(button.dataset.courseAnswer.split(":")[1]) === selectedIndex) button.classList.add("correct");
  });
  if (!state.courseUnits.includes(moduleId)) {
    state.courseUnits.push(moduleId);
    saveState();
  }
  feedback.innerHTML = `<div class="feedback"><strong>Checkpoint passed.</strong>${safeText(courseModule.explanation)} Your course progress is saved on this device.</div>`;
  const progress = document.getElementById("course-progress-summary");
  if (progress) {
    const currentScopeIds = activeView === "foundations"
      ? new Set(FOUNDATION_PATHS.map((item) => item.id))
      : activeView === "career" && state.selectedCareerId
        ? new Set([...FOUNDATION_PATHS.map((item) => item.id), ...(CAREERS.find((item) => item.id === state.selectedCareerId)?.moduleIds || [])])
        : new Set(COURSE_MODULES.map((item) => item.id));
    const currentScopeTotal = currentScopeIds.size;
    const currentScopePassed = [...currentScopeIds].filter((id) => state.courseUnits.includes(id)).length;
    progress.textContent = `${currentScopePassed} of ${currentScopeTotal} unit checks passed`;
    const percent = currentScopeTotal ? Math.round((currentScopePassed / currentScopeTotal) * 100) : 0;
    const ring = document.querySelector(".learning-progress .progress-ring");
    if (ring) {
      ring.style.setProperty("--progress", `${percent}%`);
      ring.querySelector("strong").textContent = `${percent}%`;
    }
  }
  const unitCard = document.querySelector(`[data-course-module="${moduleId}"].course-unit-card`);
  if (unitCard) {
    unitCard.classList.add("complete");
    unitCard.querySelector(".course-unit-number").textContent = "✓";
    unitCard.querySelector(".course-unit-status").textContent = "PASSED";
  }
  updateSidebar();
  renderView();
}

function renderTerminal(mission) {
  return `<div class="terminal" aria-label="Simulated terminal"><div class="terminal-head"><i></i> SIMULATED PRACTICE TERMINAL · NO SYSTEM ACCESS</div><div class="terminal-output" id="terminal-output">cyberquest@practice:~$ <span style="color:#819180">Ready. Type <b>help</b> to see allowed commands.</span></div>
    <div class="terminal-input-row"><span class="terminal-prompt">›</span><input id="terminal-input" class="terminal-input" type="text" autocomplete="off" spellcheck="false" aria-label="Simulated terminal command" placeholder="Type a safe practice command"><button class="button button-secondary button-small" id="terminal-run">Run</button></div>
    <div class="terminal-help">${safeText(mission.terminalHelp)}</div></div>`;
}

function openMission(missionId) {
  const mission = MISSIONS.find((item) => item.id === missionId);
  if (!mission) return;
  terminalRanFor = "";
  const alreadyDone = state.completed.includes(mission.id);
  const track = TRACKS.find((item) => item.id === mission.track);
  const content = document.getElementById("mission-content");
  content.innerHTML = `<div class="dialog-inner"><div class="dialog-top"><div class="dialog-meta"><span class="tag tag-green">${safeText(track.name)}</span><span class="tag">${mission.level}</span><span class="tag">${mission.time} · +${mission.xp} XP</span></div><button class="dialog-close" id="close-mission" aria-label="Close mission">×</button></div>
    <h2 id="dialog-title">${safeText(mission.title)}</h2><p class="dialog-description">${safeText(mission.intro)}</p>
    <div class="learning-objective"><strong>LEARN</strong><span>${safeText(mission.objective)}</span></div>
    ${mission.terminal ? renderTerminal(mission) : ""}
    <div class="question-label">${safeText(mission.question)}</div><div class="answer-list">${mission.options.map((option, index) => `<button class="answer-option" data-answer="${index}" ${mission.terminal ? "disabled" : ""}><span class="option-letter">${String.fromCharCode(65 + index)}</span><span>${safeText(option)}</span></button>`).join("")}</div>
    <div id="mission-feedback" aria-live="polite"></div>
    <div class="dialog-bottom"><small>${alreadyDone ? "Already in your field log · replay any time" : "Take your time. The explanation is part of the lesson."}<br>Fictional exercise · no live targets</small><button class="button button-quiet button-small" id="close-mission-bottom">Close</button></div></div>`;
  document.getElementById("mission-dialog").showModal();
  document.getElementById("close-mission").addEventListener("click", closeMission);
  document.getElementById("close-mission-bottom").addEventListener("click", closeMission);
  content.querySelectorAll("[data-answer]").forEach((button) => button.addEventListener("click", () => checkAnswer(mission, Number(button.dataset.answer))));
  if (mission.terminal) {
    const input = document.getElementById("terminal-input");
    document.getElementById("terminal-run").addEventListener("click", () => runTerminal(mission));
    input.addEventListener("keydown", (event) => { if (event.key === "Enter") runTerminal(mission); });
    document.getElementById("terminal-run").addEventListener("click", () => input.focus());
  }
}

function closeMission() {
  document.getElementById("mission-dialog").close();
}

function appendTerminal(text, isCommand) {
  const output = document.getElementById("terminal-output");
  const line = document.createElement("div");
  if (isCommand) {
    const prompt = document.createElement("span");
    prompt.style.color = "#b6f26e";
    prompt.textContent = "cyberquest@practice:~$ ";
    const command = document.createElement("span");
    command.textContent = text;
    line.append(prompt, command);
  } else {
    line.textContent = text;
    line.style.color = "#c5d1c2";
  }
  output.appendChild(line);
  output.scrollTop = output.scrollHeight;
}

function runTerminal(mission) {
  const input = document.getElementById("terminal-input");
  const command = input.value.trim();
  if (!command) return;
  appendTerminal(command, true);
  input.value = "";
  const normalized = command.toLowerCase();
  if (normalized === "help") {
    appendTerminal("Allowed: help, pwd, ls, cat auth.log, cat readme.txt, grep \"Failed password\" auth.log");
  } else if (normalized === "pwd") {
    appendTerminal("/home/analyst/practice");
  } else if (normalized === "ls") {
    appendTerminal("auth.log  readme.txt");
  } else if (normalized === "cat auth.log") {
    mission.files["auth.log"].trimEnd().split("\n").forEach((line) => appendTerminal(line));
  } else if (normalized === "cat readme.txt") {
    mission.files["readme.txt"].trimEnd().split("\n").forEach((line) => appendTerminal(line));
  } else if (command === mission.terminalExpected) {
    mission.files["auth.log"].trimEnd().split("\n").filter((line) => line.includes("Failed password")).forEach((line) => appendTerminal(line));
    terminalRanFor = mission.id;
  } else {
    appendTerminal("Command not available in this safe simulator. Type help to see what it supports.");
  }
  if (terminalRanFor === mission.id) {
    document.querySelectorAll("[data-answer]").forEach((button) => { button.disabled = false; });
  }
}

function checkAnswer(mission, selected) {
  const feedback = document.getElementById("mission-feedback");
  const buttons = [...document.querySelectorAll("[data-answer]")];
  const correct = selected === mission.answer;
  buttons.forEach((button) => {
    button.disabled = true;
    const index = Number(button.dataset.answer);
    if (index === mission.answer) button.classList.add("correct");
    else if (index === selected && !correct) button.classList.add("incorrect");
  });
  if (correct) {
    let reward = "";
    if (!state.completed.includes(mission.id)) {
      state.completed.push(mission.id);
      state.xp += mission.xp;
      saveState();
      updateSidebar();
      reward = ` You earned ${mission.xp} XP and your progress is saved on this device.`;
    } else {
      reward = " This mission is already in your field log.";
    }
    feedback.innerHTML = `<div class="feedback"><strong>That's it. Here's why.</strong>${safeText(mission.explanation)}${safeText(reward)}</div>`;
    showToast(state.completed.length === MISSIONS.length ? "All missions complete. Keep exploring the career paths!" : "Mission complete · progress saved locally");
  } else {
    feedback.innerHTML = `<div class="feedback wrong"><strong>Not quite—take another look.</strong> ${safeText(mission.terminalHint || "Think about what each option actually does. Choose again when you're ready.")}</div>`;
    buttons.forEach((button) => {
      const index = Number(button.dataset.answer);
      button.disabled = false;
      button.classList.remove("incorrect");
      if (index !== mission.answer) button.classList.remove("correct");
    });
  }
}

function resetProgress() {
  if (!window.confirm("Reset completed missions, range labs, course units, studied lessons, XP, study days and field notes on this device? This cannot be undone.")) return;
  state = emptyState();
  activeCourseModuleId = COURSE_MODULES[0].id;
  activeCourseLessonIndex = 0;
  activeRangeLabId = null;
  rangeSession = newRangeSession();
  saveState("Progress and field notes reset.");
  renderView();
}

function exportProgressBackup() {
  const backup = {
    format: "cyberquest-progress",
    formatVersion: 1,
    exportedAt: new Date().toISOString(),
    state: { ...state, version: STORAGE_VERSION }
  };
  const blob = new Blob([JSON.stringify(backup, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "cyberquest-progress-backup.json";
  link.click();
  URL.revokeObjectURL(url);
  showToast("Progress backup exported.");
}

async function restoreProgressBackup(file) {
  if (!file) return;
  if (file.size > 5 * 1024 * 1024) {
    showToast("Backup rejected: the file is larger than 5 MB.");
    return;
  }
  try {
    const backup = JSON.parse(await file.text());
    if (backup?.format !== "cyberquest-progress" || backup.formatVersion !== 1 || !backup.state || typeof backup.state !== "object" || Array.isArray(backup.state)) {
      throw new Error("This is not a supported CyberQuest progress backup.");
    }
    if (!window.confirm("Restore this backup? It replaces the progress, notes and study days currently saved in this browser.")) return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...backup.state, version: STORAGE_VERSION }));
    state = readState();
    activeCourseModuleId = COURSE_MODULES.find((module) => module.id === activeCourseModuleId)?.id || COURSE_MODULES[0].id;
    saveState("Progress backup restored.");
    renderView();
  } catch (error) {
    if (error instanceof DOMException) {
      showToast("Backup could not be stored. Browser storage is unavailable.");
    } else {
      showToast(`Backup rejected: ${error.message || "Malformed JSON."}`);
    }
  }
}

document.addEventListener("click", (event) => {
  if (event.target.closest("[data-setup-verify-offline]")) {
    void verifyOfflineSetup();
    return;
  }
  if (event.target.closest("[data-setup-finish]")) {
    finishSetupWizard();
    return;
  }
  if (event.target.closest("[data-setup-previous]")) {
    setupReadiness.step = Math.max(0, setupReadiness.step - 1);
    renderView();
    return;
  }
  if (event.target.closest("[data-setup-next]")) {
    setupReadiness.step = setupReadiness.step >= 4 ? 0 : setupReadiness.step + 1;
    renderView();
    return;
  }
  if (event.target.closest("[data-diagnostics-check]")) {
    void requestSetupDiagnostics();
    return;
  }
  if (event.target.closest("[data-diagnostics-export]")) {
    exportSetupDiagnostics();
    return;
  }
  const expertCareer = event.target.closest("[data-expert-career]");
  if (expertCareer) {
    const requestedCareer = expertCareer.dataset.expertCareer;
    if (requestedCareer !== "all" && !CAREERS.some((career) => career.id === requestedCareer)) return;
    activeExpertCareerId = requestedCareer;
    activeExpertModuleId = "";
    expertFeedback = "";
    setView("expert");
    return;
  }
  const expertModule = event.target.closest("[data-expert-module]");
  if (expertModule) {
    if (!canOpenExpertModule(expertModule.dataset.expertModule)) {
      showToast(expertAccessMessage() || "Complete the previous Expert module before opening this one.");
      return;
    }
    activeExpertModuleId = expertModule.dataset.expertModule;
    expertFeedback = "";
    renderView();
    return;
  }
  if (event.target.closest("[data-expert-back]")) {
    activeExpertModuleId = "";
    expertFeedback = "";
    renderView();
    return;
  }
  const expertSubmit = event.target.closest("[data-expert-submit]");
  if (expertSubmit) {
    const item = window.CYBERQUEST_EXPERT_TRACK?.modules.find((entry) => entry.id === expertSubmit.dataset.expertSubmit);
    if (!item || !canOpenExpertModule(item.id)) {
      expertFeedback = expertAccessMessage() || "Complete the previous Expert module before submitting this checkpoint.";
      renderView();
      return;
    }
    const choice = document.getElementById("expert-assessment-choice")?.value;
    const evidenceDone = Boolean(document.getElementById("expert-evidence-confirm")?.checked);
    if (!item || choice === "") { expertFeedback = "Select an answer before submitting."; renderView(); return; }
    if (Number(choice) !== item.assessment.answer) { expertFeedback = `Not yet. ${item.assessment.explanation}`; renderView(); return; }
    if (!evidenceDone) { expertFeedback = "The knowledge check is correct. Complete the stated workflow and review your evidence before marking this practical module complete."; renderView(); return; }
    if (!state.completedExpertLessons.includes(item.id)) {
      state.completedExpertLessons.push(item.id);
      state.xp += 150;
      saveState();
    }
    expertFeedback = `Correct. ${item.assessment.explanation}`;
    showToast("Expert module completed · 150 XP saved locally");
    renderView();
    return;
  }
  const containerAction = event.target.closest("[data-container-action]");
  if (containerAction) { void performContainerRangeAction(containerAction.dataset.containerAction, containerAction.dataset.labId); return; }
  const rangeConnect = event.target.closest("[data-range-connect]");
  if (rangeConnect) { document.querySelector(".range-manager-card")?.scrollIntoView({ behavior: "smooth", block: "center" }); document.getElementById("range-sidecar-url")?.focus(); return; }
  const documentationLink = event.target.closest("[data-document-path]");
  if (documentationLink) {
    if (documentationLink.tagName === "A") event.preventDefault();
    void loadDocumentationFile(documentationLink.dataset.documentPath);
    return;
  }
  if (event.target.closest("[data-document-retry]")) {
    documentLibrary.error = "";
    if (documentLibrary.entries) void loadDocumentationFile(documentLibrary.selectedPath);
    else void loadDocumentationIndex();
    return;
  }
  const shellAction = event.target.closest("[data-shell-action]");
  if (shellAction) {
    void performIsolatedTerminalAction(shellAction.dataset.shellAction);
    return;
  }
  const pythonAction = event.target.closest("[data-python-action]");
  if (pythonAction) {
    void performPythonAction(pythonAction.dataset.pythonAction);
    return;
  }
  const pyodideAction = event.target.closest("[data-pyodide-action]");
  if (pyodideAction) {
    performPyodideAction(pyodideAction.dataset.pyodideAction);
    return;
  }
  const glossaryTerm = event.target.closest("[data-glossary-term]");
  if (glossaryTerm) {
    const requested = glossaryTerm.dataset.glossaryTerm.toLowerCase();
    const entry = [...GLOSSARY, ...(window.ACADEMY_GLOSSARY || [])].find(([term]) => term.toLowerCase() === requested);
    if (entry) {
      document.getElementById("term-dialog-title").textContent = entry[0];
      document.getElementById("term-dialog-definition").textContent = entry[1];
      document.getElementById("term-dialog").showModal();
    }
    return;
  }
  const careerSelect = event.target.closest("[data-career-select]");
  if (careerSelect) {
    const careerId = careerSelect.dataset.careerSelect;
    if (!CAREERS.some((career) => career.id === careerId)) return;
    if (!foundationsComplete()) {
      setView("foundations");
      showToast("Pass all shared foundation checkpoints before choosing a career route.");
      return;
    }
    state.selectedCareerId = careerId;
    activeExpertCareerId = careerId;
    const career = CAREERS.find((item) => item.id === careerId);
    activeCourseModuleId = nextCourseModule("career")?.id || career.moduleIds[0];
    activeCourseLessonIndex = 0;
    saveState();
    setView("career");
    return;
  }
  const sequenceModule = event.target.closest("[data-sequence-module]");
  if (sequenceModule) {
    const moduleId = sequenceModule.dataset.sequenceModule;
    if (!canOpenCourseModule(moduleId, "foundations")) {
      showToast("Complete the previous foundation checkpoint before opening this module.");
      return;
    }
    activeCourseModuleId = moduleId;
    activeCourseLessonIndex = 0;
    setView("foundations");
    return;
  }
  const nav = event.target.closest("[data-nav]");
  if (nav) { event.preventDefault(); setView(nav.dataset.nav); return; }
  const view = event.target.closest("[data-view]");
  if (view) { setView(view.dataset.view); return; }
  const rangeLab = event.target.closest("[data-range-lab]");
  if (rangeLab) {
    activeRangeLabId = rangeLab.dataset.rangeLab;
    rangeSession = newRangeSession();
    setView("range");
    return;
  }
  const rangeAction = event.target.closest("[data-range-action]");
  if (rangeAction) {
    if (rangeAction.dataset.rangeAction === "log-analysis") openMission("log-review");
    if (rangeAction.dataset.rangeAction === "python-data") {
      activeCourseModuleId = "python-files";
      activeCourseLessonIndex = 0;
      setView("learn");
    }
    return;
  }
  if (event.target.closest("[data-range-back]")) {
    activeRangeLabId = null;
    setView("range");
    return;
  }
  if (event.target.closest("[data-range-run]")) { runRangeCommand(); return; }
  const rangeCheckpoint = event.target.closest("[data-range-checkpoint]");
  if (rangeCheckpoint) {
    const [questionIndex, selectedIndex] = rangeCheckpoint.dataset.rangeCheckpoint.split(":").map(Number);
    answerRangeCheckpoint(questionIndex, selectedIndex);
    return;
  }
  if (event.target.closest("[data-range-next]")) {
    rangeSession.currentCheckpoint += 1;
    if (rangeSession.currentCheckpoint >= RANGE_CHECKPOINTS.length) finishRangeLab();
    else refreshRangeCheckpoint();
    return;
  }
  const mission = event.target.closest("[data-mission]");
  if (mission) { openMission(mission.dataset.mission); return; }
  const courseAnswer = event.target.closest("[data-course-answer]");
  if (courseAnswer) {
    const [moduleId, selectedIndex] = courseAnswer.dataset.courseAnswer.split(":");
    answerCourseUnit(moduleId, Number(selectedIndex));
    return;
  }
  const explanationLevel = event.target.closest("[data-explanation-level]");
  if (explanationLevel) {
    activeExplanationLevel = explanationLevel.dataset.explanationLevel;
    renderView();
    return;
  }
  const lessonMark = event.target.closest("[data-lesson-mark]");
  if (lessonMark) {
    const key = lessonMark.dataset.lessonMark;
    const [moduleId, lessonIndexText] = key.split(":");
    const lessonIndex = Number(lessonIndexText);
    if (!canOpenCourseLesson(moduleId, lessonIndex)) {
      showToast("Complete the previous lesson before marking this one complete.");
      return;
    }
    state.completedLessons = state.completedLessons || [];
    if (!state.completedLessons.includes(key)) state.completedLessons.push(key);
    saveState();
    renderView();
    return;
  }
  const practiceComplete = event.target.closest("[data-course-practice]");
  if (practiceComplete) {
    const moduleId = practiceComplete.dataset.coursePractice;
    const module = COURSE_MODULES.find((item) => item.id === moduleId);
    const allLessonsComplete = Boolean(module) && (state.courseUnits.includes(moduleId) || module.lessons.every((item, index) => state.completedLessons.includes(`${moduleId}:${index}`)));
    if (!allLessonsComplete) {
      showToast("Finish every lesson in this module before recording its practice.");
      return;
    }
    if (!state.completedPractice.includes(moduleId)) state.completedPractice.push(moduleId);
    saveState();
    renderView();
    return;
  }
  const lessonSelection = event.target.closest("[data-course-lesson]");
  if (lessonSelection) {
    const lessonIndex = Number(lessonSelection.dataset.courseLesson);
    const module = COURSE_MODULES.find((item) => item.id === activeCourseModuleId);
    if (module && Number.isInteger(lessonIndex) && lessonIndex >= 0 && lessonIndex < module.lessons.length) {
      if (!canOpenCourseLesson(module.id, lessonIndex)) {
        showToast("Complete the current lesson before opening the next lesson in the outline.");
        return;
      }
      activeCourseLessonIndex = lessonIndex;
      renderView();
    }
    return;
  }
  if (event.target.closest("[data-pack-export]")) {
    if (window.CyberQuestContentPacks?.exportPack) window.CyberQuestContentPacks.exportPack(COURSE_MODULES);
    else showToast("Content-pack tools are not available. Check that content-packs.js is loaded.");
    return;
  }
  const courseModule = event.target.closest("[data-course-module]");
  if (courseModule) {
    const scope = activeCourseScope();
    if (!canOpenCourseModule(courseModule.dataset.courseModule, scope)) {
      showToast("Complete the previous checkpoint before opening this topic. Passed topics remain available for review.");
      return;
    }
    activeCourseModuleId = courseModule.dataset.courseModule;
    const selected = COURSE_MODULES.find((module) => module.id === activeCourseModuleId);
    const firstIncomplete = selected ? firstIncompleteCourseLesson(selected) : -1;
    activeCourseLessonIndex = firstIncomplete >= 0 ? firstIncomplete : Math.max(0, (selected?.lessons.length || 1) - 1);
    setView(activeView === "career" ? "career" : activeView === "foundations" ? "foundations" : "learn");
    return;
  }
  const track = event.target.closest("[data-track-open]");
  if (track) { activeTrackFilter = track.dataset.trackOpen; setView("missions"); return; }
  const filter = event.target.closest("[data-filter]");
  if (filter) { activeTrackFilter = filter.dataset.filter; renderView(); return; }
  if (event.target.id === "reset-progress") resetProgress();
  if (event.target.id === "export-progress") exportProgressBackup();
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Enter" && event.target.id === "isolated-terminal-command") {
    event.preventDefault();
    void performIsolatedTerminalAction("send");
    return;
  }
  if (event.key === "Enter" && event.target.id === "range-command") {
    event.preventDefault();
    runRangeCommand();
    return;
  }
  if (event.key === "Escape") document.getElementById("sidebar").classList.remove("open");
});

document.getElementById("view-root").addEventListener("change", (event) => {
  if (event.target.id === "progress-backup-input" && event.target.files?.[0]) {
    const file = event.target.files[0];
    restoreProgressBackup(file);
    event.target.value = "";
    return;
  }
  if (event.target.id !== "content-pack-input" || !event.target.files?.[0]) return;
  const file = event.target.files[0];
  if (window.CyberQuestContentPacks?.importFile) {
    window.CyberQuestContentPacks.importFile(file, COURSE_MODULES, (result) => {
      if (result.ok) {
        showToast(`Imported ${result.count} module(s); skipped ${result.skipped || 0} identical installed module(s).`);
        activeCourseModuleId = COURSE_MODULES.find((item) => item.id === result.firstId)?.id || activeCourseModuleId;
        activeCourseLessonIndex = 0;
        renderView();
      } else {
        showToast(`Import rejected: ${result.error}`);
      }
    });
  } else {
    showToast("Content-pack tools are unavailable. Check that content-packs.js is loaded.");
  }
  event.target.value = "";
});

document.getElementById("view-root").addEventListener("input", (event) => {
  if (event.target.id === "document-search") {
    const cursor = event.target.selectionStart;
    documentLibrary.query = event.target.value;
    renderView();
    const search = document.getElementById("document-search");
    search?.focus();
    search?.setSelectionRange(cursor, cursor);
  }
  if (event.target.id === "course-module-search") {
    const cursor = event.target.selectionStart;
    courseSearch = event.target.value;
    renderView();
    const search = document.getElementById("course-module-search");
    search?.focus();
    search?.setSelectionRange(cursor, cursor);
  }
  if (event.target.id === "glossary-search") {
    const cursor = event.target.selectionStart;
    glossarySearch = event.target.value;
    renderView();
    const search = document.getElementById("glossary-search");
    search?.focus();
    search?.setSelectionRange(cursor, cursor);
  }
  if (event.target.id === "mission-search") {
    const cursor = event.target.selectionStart;
    missionSearch = event.target.value;
    renderView();
    const search = document.getElementById("mission-search");
    search.focus();
    search.setSelectionRange(cursor, cursor);
  }
  if (event.target.id === "field-notes") {
    state.notes = event.target.value;
    const saved = saveState();
    document.getElementById("notes-saved").textContent = saved ? "Saved only on this device." : "Could not save notes; check browser storage settings.";
  }
});

document.getElementById("mobile-menu").addEventListener("click", () => document.getElementById("sidebar").classList.toggle("open"));
document.getElementById("profile-avatar").addEventListener("click", () => setView("progress"));
document.getElementById("mission-dialog").addEventListener("click", (event) => {
  if (event.target === event.currentTarget) closeMission();
});
document.getElementById("close-term-dialog").addEventListener("click", () => document.getElementById("term-dialog").close());
document.getElementById("term-dialog").addEventListener("click", (event) => {
  if (event.target === event.currentTarget) event.currentTarget.close();
});

renderView();
registerVisit();

if (IS_DESKTOP_SHELL) void initializeDesktopSidecar();

if (!IS_DESKTOP_SHELL && "serviceWorker" in navigator && location.protocol.startsWith("http")) {
  if (navigator.serviceWorker.controller) {
    navigator.serviceWorker.addEventListener("controllerchange", () => {
      location.reload();
    }, { once: true });
  }
  navigator.serviceWorker.register("./sw.js", { updateViaCache: "none" }).catch((error) => {
    console.error("CyberQuest could not register its offline cache.", error);
    showToast("Offline caching could not be enabled. The app still works on this page.");
  });
}
