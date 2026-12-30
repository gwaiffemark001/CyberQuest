# Assessment methodology, authorisation and evidence

**Execution boundary:** this module is primarily planning and documentation. Commands labelled Kali host are read-only inventory or evidence-hashing commands. Do not run intrusive tests until you have explicit written scope and the target has been confirmed.

## Short forms you may see in this module

You do not need to know these before you begin. Use this table when a short form appears in the instructions. The [CyberQuest beginner dictionary](../../docs/BEGINNER_GLOSSARY.md) explains more terms.

| Short form | Full name and simple meaning |
|---|---|
| **AP** | **Access Point** — A device that provides Wi-Fi connectivity. |
| **BSSID** | **Basic Service Set Identifier** — The identifier of a particular Wi-Fi access point radio. |
| **CVE** | **Common Vulnerabilities and Exposures** — A public identifier assigned to a known cybersecurity vulnerability. |
| **CVSS** | **Common Vulnerability Scoring System** — A method for describing the technical severity of a vulnerability. |
| **IP** | **Internet Protocol** — The addressing system used to send data between computers and networks. |
| **NIST** | **National Institute of Standards and Technology** — A United States organisation that publishes technology and cybersecurity guidance. |
| **PCAP** | **Packet Capture** — A saved record of network packets that can be examined later. |
| **SHA-256** | **Secure Hash Algorithm 256-bit** — A hash function that produces a 256-bit result to help check whether data has changed. |
| **SOC** | **Security Operations Center** — The team that monitors activity and investigates security alerts. |
| **SP** | **Special Publication** — A type of NIST guidance document. |
| **SSID** | **Service Set Identifier** — The name shown for a Wi-Fi network. |
| **UTC** | **Coordinated Universal Time** — A common time reference used to compare events across locations. |
| **VM** | **Virtual Machine** — A computer created in software that runs inside another computer. |

## Learning outcomes

Explain the difference between vulnerability scanning and penetration testing, write a small rules-of-engagement record, distinguish passive from active testing, define a stop condition, preserve evidence and describe the limits of a finding.

## Technical model

A security assessment is a controlled experiment. You start with a question (for example, “can an unauthenticated user read another user's invoice?”), define the system and conditions under which the question may be tested, collect observations, change one variable at a time and decide whether the evidence supports the claim.

An asset's presence on a network does not grant permission to test it. Written authorisation should identify the owner, exact domains/IP ranges, applications, accounts, testing source addresses, dates/time windows, allowed methods, prohibited actions, data-handling rules, emergency contacts and who can approve a scope change. For wireless, identify the exact SSID/BSSID, AP owner, test client and physical test location.

A scanner finding is a hypothesis. A banner may be altered; a CVE may not affect a vendor-backported build; an exposed endpoint may require authentication; a proof-of-concept may not reproduce on the actual version. A defensible finding contains the observed condition, exact request/command, target and time, preconditions, result, impact, evidence, confidence, limitations, root cause and remediation.

Evidence should be reproducible but minimally invasive. Preserve original PCAP/log/export files, record SHA-256 hashes, work from copies where possible and note timezone/clock context. A screenshot is supporting material, not a substitute for the underlying request, log entry or packet capture.

## Lesson 1 — Plan a security test before you start

### Beginner checkpoint — identify your own test environment before writing scope

**Where:** Kali host, normal user, and no active probing yet. The first commands record your UTC time, timezone, computer identity and network interfaces. `date -u --iso-8601=seconds` prints the time in UTC; `timedatectl status` shows whether the clock is synchronised and what timezone is configured; `hostnamectl` identifies the analyst workstation; `ip -br addr` lists interfaces and addresses; `ip route` shows the routes used to reach other networks. These are read-only checks. Do not copy an example address into a scope record unless it is actually assigned to your lab.

The output is a baseline, not permission. A VM/DHCP inventory helps identify a target, but written authorisation and a specific stop condition determine what may be tested. If the route points through an unrelated home/work network, stop before any active command.

### First, what are you learning to do?

Imagine you own three computers. You want to check whether one of them has a security weakness. Before you touch anything, you need to write down exactly which computer you may check, what you are allowed to do, and when you must stop.

That is what this lesson teaches. **You are not scanning anything in this lesson.** You are preparing a written plan and looking at your own Kali computer's network information. The three commands below only display information; they do not scan another computer or change your settings.

### Important words in ordinary language

| Word used in cybersecurity | What it means |
|---|---|
| **Security test** | A planned check to find out whether a computer, website or network has a weakness. |
| **Objective** | The reason you are doing the test. What question are you trying to answer? |
| **Asset** | The thing being checked: for example, a computer, website, account or network. |
| **Asset owner** | The person or organisation responsible for that computer, website or network. The owner is the person who can give permission. |
| **Scope** | The exact things you have permission to test. Anything not clearly included is not automatically allowed. |
| **Test window** | The agreed start and finish times when the test may happen. |
| **Allowed technique** | The particular kind of test you have permission to perform. Permission to inspect a website does not automatically mean permission to try every possible attack against it. |
| **Exclusion** | A computer, website, person, service or activity that must be left alone. |
| **Prohibited action** | Something you are specifically not allowed to do, even if a tool makes it possible. |
| **Stop condition** | A situation that means you must stop the test immediately. |
| **Source computer** | The computer from which you will run the test. In this exercise, that is your Kali computer. |
| **Emergency contact** | The person you contact if something goes wrong or the test needs to stop. |

A simple way to remember scope is this: **permission to test one computer is not permission to test every computer connected to the same network.**

### Why do we write down what is NOT allowed?

A test plan must include forbidden actions because permission has limits. For example, an owner might allow you to check whether a website requires a password, but not allow you to delete records, interrupt the website, send fake messages to employees, or keep access after the test.

Writing down the forbidden actions prevents misunderstandings. It also protects the owner, the tester and other people who use the system. A professional tester does not decide that an action is acceptable merely because a tool can perform it.

For this beginner exercise, do not perform password guessing, denial-of-service (trying to make a service stop working for its users), phishing (sending fake messages to trick someone into revealing information or opening a harmful link), data deletion, persistence (leaving a way to get back into a computer later), or testing of computers outside your own named practice lab. You are learning how to write the rules first.

### What is NIST SP 800-115?

You may see this short form in professional lessons:

- **NIST** means the United States National Institute of Standards and Technology.
- **SP** means Special Publication.
- **800-115** is the number of the publication.
- Its title is *Technical Guide to Information Security Testing and Assessment*.

It describes how an organisation can plan a security test, carry it out, study the results and decide how to fix problems. It is a guide to the process. It does **not** give you permission to test a computer. Permission must come from the person or organisation responsible for that computer, and the test must follow the law.

### Worked example — one local practice website

CyberQuest uses a deliberately vulnerable training website called **OWASP Juice Shop**. OWASP stands for Open Worldwide Application Security Project, a community that creates application-security guidance and tools. Juice Shop is a practice website built to help learners understand how website security problems work. In this example, imagine it is running on your own computer at:

**http://127.0.0.1:3000**

Let's break that address down:

- **http** tells the browser which kind of website connection to use.
- **127.0.0.1** is a special address that means **this same computer**. It does not mean another computer on your home network.
- **3000** is the numbered connection point, called a **port**, where this example website is listening.

For this exercise, the permission note could say:

| Item | Example answer |
|---|---|
| Objective — why are you testing? | Learn how to check whether the local training website protects user accounts and information. |
| Owner — who is responsible? | Me, because this example website is running on my own computer. |
| Exact target — what may you test? | http://127.0.0.1:3000 only. |
| Source computer — where will the test come from? | My own Kali computer. |
| Allowed actions — what may you do? | Open the local website, use the browser and inspect requests sent to 127.0.0.1:3000. |
| Test window — when may you test? | Only during the time I write in my exercise record. |
| Exclusions — what must you leave alone? | Every other computer, website and network service. |
| Stop condition — when must you stop? | Stop if a request goes to another address, real personal information appears, or the website becomes unstable. |
| Emergency contact | My own contact details or the person responsible for the practice computer. |

**Important:** this is an example, not proof that Juice Shop is already running on your computer. Do not assume it is running. This lesson only shows you how to describe it in a plan.

### Command walkthrough — look at your own Kali computer

**Where to type:** open the Terminal application on your Kali computer.

**Which account:** use your normal user account. Do not add sudo to these commands.

A **terminal** is the text window where you type commands. A **command** is an instruction you give the computer.

We will run three commands. Type one command, press Enter, look at the result, and only then move to the next command.

#### Step 1 — Check the current time

Type:

~~~bash
date -u --iso-8601=seconds
~~~

**What this does:** it asks Kali to display the current time in a standard format.

- **date** is the program that displays the date and time.
- **-u** tells it to use UTC, which means Coordinated Universal Time. UTC gives everyone a common time reference.
- **--iso-8601=seconds** asks for a date-and-time format that includes seconds.

**Example of what you might see:**

~~~text
2026-12-30T08:15:42+00:00
~~~

Your time will be different. That is normal. The important thing is that you can see the date, time and +00:00 time offset.

**What to write down:** copy the time shown by your computer into your exercise notes. Do not copy the example time above.

#### Step 2 — See the network addresses on your Kali computer

Type:

~~~bash
ip -br addr
~~~

**What this does:** it lists the network connections on your own computer and shows their addresses in a short format.

- **ip** is the Linux tool for viewing and managing network information.
- **-br** means brief. It makes the display shorter.
- **addr** means address. Here, it asks for network addresses.

**Example of what you might see:**

~~~text
lo               UNKNOWN        127.0.0.1/8 ::1/128
eth0             UP             192.168.77.10/24
~~~

Your interface names and addresses may be different. For example, your network connection may be called enp0s3, wlan0 or something else.

How to read the example:

- **lo** is the computer's own internal network connection. 127.0.0.1 refers back to the same computer.
- **eth0** is an example name for a network connection.
- **UP** means that connection is enabled.
- **192.168.77.10/24** is an example network address. The /24 part tells Linux which range of addresses belongs to the local network.

**What to write down:** record the name of each connection and its address. Do not assume your address is 192.168.77.10; that number is only an example.

#### Step 3 — See where your computer sends network traffic

Type:

~~~bash
ip route
~~~

**What this does:** it shows the directions your computer uses when it needs to send information to another computer.

**Example of what you might see:**

~~~text
default via 192.168.1.1 dev wlan0
192.168.1.0/24 dev wlan0 proto kernel scope link
192.168.77.0/24 dev virbr77 proto kernel scope link src 192.168.77.1
~~~

How to read the example:

- **default** is the route used when there is no more specific route.
- **via 192.168.1.1** says to send ordinary outside traffic through that example router.
- **dev wlan0** says to use the Wi-Fi connection named wlan0.
- **192.168.1.0/24** is the example home network.
- **192.168.77.0/24** is a separate example private CyberQuest practice network. It has its own route and is not the default route to the internet.
- **virbr77** is an example virtual network connection created by the computer's virtual-machine software. Your name may be different or you may not have this network yet.

You may see different lines. You may even see an empty result on a computer with no active network connection. Do not change anything to make your output look like the example.

**What to write down:** record the lines that appear. If you do not understand a line, copy it into your notes and ask for an explanation rather than guessing.

### Now create your engagement record

An **engagement** is the agreed security-testing exercise. A **rules-of-engagement record** is the written list of what is allowed and what is not allowed during that exercise.

You do not need to run another security tool here. Open a text editor and create a file named **my-first-test-plan.txt** in a folder where you keep your CyberQuest study notes.

Copy this template and fill in the blanks:

~~~text
MY FIRST CYBERQUEST TEST PLAN

1. Why am I doing this test?
   I want to learn how to check __________________________.

2. Who owns the computer or website?
   The owner is __________________________________________.

3. What exact thing am I allowed to test?
   Computer name or website address: _____________________.
   Address/port, if known: ________________________________.

4. Which computer will I use to perform the test?
   I will use my _________________________________________.

5. When am I allowed to test?
   Start date and time: ___________________________________.
   Finish date and time: __________________________________.

6. What am I allowed to do?
   I am allowed to _______________________________________.

7. What must I NOT touch or do?
   a. Any computer that is not named above.
   b. My home router or other household devices.
   c. Work, school or public networks.
   d. Websites or cloud services belonging to other people.
   e. Delete data, interrupt services, or keep hidden access.

8. When must I stop?
   I will stop if ________________________________________.

9. Who do I contact if something goes wrong?
   Contact: _____________________________________________.
~~~

### What does a good stop condition look like?

A stop condition must describe something you can recognise. For example:

- **Unexpected computer:** your tool displays an address or computer name that is not in your written permission. Stop. Do not test it.
- **Website becomes unstable:** the training website stops responding or behaves differently after your test. Stop and report what happened.
- **Real information appears:** you see a real person's private information instead of made-up training information. Stop. Do not copy or explore it.
- **You are unsure:** you cannot tell whether the next action is allowed. Stop and ask the owner before continuing.

If you discover a new computer while working, you cannot add it to the test yourself. Write down what you found without testing it, ask the owner to approve the new computer in writing, and wait for that approval. Only then can it be added to the scope.

### Guided practical — complete the plan

Do these tasks in order:

1. Run the three commands above on your Kali computer.
2. Copy the actual time and network information into your notes.
3. Fill in the test-plan template. For this first exercise, use only your own computer and the local Juice Shop address as the example target. Do not test other devices.
4. Check that you have named at least five things you will not touch.
5. Read your stop conditions. Ask yourself: would I know exactly when to stop if one of these things happened?
6. Read the whole plan again. Could another beginner understand which one website is included and which computers are excluded?

**You have completed this practical when:** your text file is filled in, the three command results are recorded, and someone reading your plan can identify exactly what is included and what is forbidden.

### Independent task — what you should be able to do without copying

Write a second plan for your own isolated Linux practice virtual machine and your local Juice Shop website.

A **virtual machine (VM)** is a computer created in software that runs inside another computer. It behaves like a separate computer and is useful for safe practice.

For this task:
- give the Linux practice machine its exact name and address after you have checked them;
- write the exact local website address;
- state which tests you are allowed to perform;
- list at least five computers or actions that are excluded;
- explain what you will do if a new computer appears in the results.

Do not invent an address. Find the real details first, or leave the field blank until the practice machine has been created and checked.

### Defensive connection — why defenders need your plan

A **Security Operations Center (SOC)** is the team that watches computer activity and investigates security alerts.

When a permitted test is happening, the owner may tell the SOC the test time and the address of the tester's computer. This helps the team recognise the planned exercise. The SOC should still be allowed to see the activity and investigate it. Do not ask defenders to turn off all alerts; checking whether the security monitoring notices the test is part of learning.

### Quick check — can you explain these in your own words?

- **Objective:** why are you doing the test?
- **Owner:** who is responsible for the computer or website?
- **Scope:** exactly which computer or website may you test?
- **Test window:** when may you perform the test?
- **Exclusion:** what must you leave alone?
- **Stop condition:** what would make you stop immediately?

If you cannot explain one of these yet, return to the table at the start of this lesson. You are expected to learn these terms here; you are not expected to have known them before starting.

### Evidence and cleanup

Keep your test plan and the command results in your CyberQuest study folder. Do not save real passwords, login cookies, private customer details or personal information in the exercise file.

This lesson did not change your network settings or test another computer, so there is no system change to undo. Keep the plan because you will use it again in later practical exercises.

### Reference

- NIST Special Publication 800-115, *Technical Guide to Information Security Testing and Assessment*: https://csrc.nist.gov/pubs/sp/800/115/final

## Lesson 2 — Keep evidence safe and explain what it proves

### Beginner checkpoint — preserve evidence and prove whether a copy changed

**Where:** Kali host, normal user, inside the private evidence folder created in this lesson. `umask 077` makes new files private by default; `mkdir -p` creates the case directories; `printf` or `cat` creates the harmless sample file; `sha256sum` calculates its SHA-256 fingerprint; `stat` shows its size, owner and timestamps; `cp` creates a separate copy; and `cmp` compares the original and copy.

Immediately after copying, the two hashes should match. When the lesson deliberately changes the working copy, its hash should differ from the original. That is expected and demonstrates why original evidence must not be edited. A matching hash only shows the bytes matched at the time of hashing; it does not prove who created the source or whether the original collection was complete. Keep the original read-only, record the tool/command and remove only the named practice files after the exercise.

### First, what are you learning to do?

When you test a computer, you need to keep a record of what happened. Imagine taking a photograph of a receipt before writing notes on a copy. If you change the copy, you can still compare it with the original.

In this lesson, you will:
1. create a small practice text file;
2. calculate a special value called a hash for that file;
3. make a copy and change only the copy;
4. calculate the hash again and compare the two values;
5. write a simple explanation of what the comparison tells you.

You are working with harmless practice files. You are not changing system files or collecting information from another computer.

### Important words in ordinary language

| Word | What it means |
|---|---|
| **Evidence** | Information that helps show what happened. It could be a command result, a saved file, a log entry or a screenshot. |
| **Original** | The first copy of the evidence, kept unchanged. |
| **Working copy** | A separate copy that you are allowed to inspect or change while keeping the original safe. |
| **Hash** | A long string of letters and numbers calculated from a file. It acts like a digital fingerprint for the file's contents. |
| **SHA-256** | The name of one method for calculating a hash. It produces a 256-bit result. |
| **Digest** | Another name for the hash value that the program prints. |
| **Observation** | Something you directly saw, such as a command printing a particular message. |
| **Interpretation** | What you think the observation means. It may need more checking. |
| **Finding** | A security problem that you can explain and support with evidence. |
| **Limitation** | Something your test did not check or could not prove. |

A hash helps you check whether the contents of a file have changed. If two files have the same SHA-256 value, that is strong evidence that their contents are identical. If their values differ, the files are not identical.

A hash does **not** prove who created a file, where it came from, or whether the information was truthful when it was first collected. You still need to record where it came from and how you obtained it.

### Command walkthrough — make and compare practice files

**Where to type:** the Terminal on your Kali computer.

**Which account:** your normal user account. Do not use sudo.

Run the commands one at a time. The explanations below each step tell you what to look for.

#### Step 1 — Make a folder for practice evidence

Type:

~~~bash
mkdir -p ~/cyberquest-practice/evidence
~~~

What this means:

- **mkdir** means make directory. A directory is another word for a folder.
- **-p** tells Linux to create any missing parent folders too. It also avoids an error if the folder already exists.
- **~** is a shortcut for your own home folder.
- **cyberquest-practice/evidence** is the folder path we are creating.

**What you should see:** usually nothing. A command that succeeds often returns to the prompt without printing a success message.

**How to check:** type:

~~~bash
ls ~/cyberquest-practice
~~~

You should see a folder named evidence. If you see “No such file or directory”, check that you typed the first command correctly.

#### Step 2 — Move into the evidence folder

Type:

~~~bash
cd ~/cyberquest-practice/evidence
~~~

- **cd** means change directory. It moves your terminal into a different folder.
- The path tells it which folder to enter.

**What you should see:** normally no message. Your terminal prompt may change to show the new folder.

**How to check:** type:

~~~bash
pwd
~~~

You should see a path ending in:

~~~text
cyberquest-practice/evidence
~~~

If it ends with that folder name, you are in the correct place.

#### Step 3 — Create a small text file

Type:

~~~bash
printf 'CyberQuest evidence handling exercise\n' > observation.txt
~~~

What each part means:

- **printf** prints the text you provide.
- The words between the single quotation marks are the text to write.
- **\n** means add a new line at the end.
- **>** sends the printed text into a file instead of showing it on screen. If a file with that name already exists, this command replaces its contents.
- **observation.txt** is the name of the file we are creating.

**What you should see:** normally no message.

**How to check:** type:

~~~bash
cat observation.txt
~~~

You should see:

~~~text
CyberQuest evidence handling exercise
~~~

The cat command displays the contents of a file. Here it is safe because you are reading the practice file you just created.

#### Step 4 — Calculate the file's hash

Type:

~~~bash
sha256sum observation.txt
~~~

- **sha256sum** calculates a SHA-256 hash.
- **observation.txt** is the file you want it to check.

**Example of what you may see:**

~~~text
a long sequence of hexadecimal characters  observation.txt
~~~

Your actual sequence will be different from this description. It is normal for it to be long. The important part is that the program prints a long value followed by the filename.

**What to write down:** copy the complete long value and the filename into your notes. Do not invent or shorten the value.

#### Step 5 — See the file's size and date

Type:

~~~bash
stat -c '%n %s bytes %y' observation.txt
~~~

- **stat** displays information about a file.
- **-c** tells it to use the format that follows.
- **%n** means show the filename.
- **%s** means show the file size in bytes.
- **%y** means show the last modification date and time.
- **observation.txt** is the file to inspect.

**Example of what you may see:**

~~~text
observation.txt 39 bytes 2026-12-30 08:20:12.000000000 +0000
~~~

Your size and time may be different. This command helps you record which file you handled and when it was last changed.

#### Step 6 — Make a second copy

Type:

~~~bash
cp observation.txt working-copy.txt
~~~

- **cp** means copy.
- The first filename is the file to copy.
- The second filename is the new copy.

**What you should see:** normally no message.

Now calculate both hashes:

~~~bash
sha256sum observation.txt working-copy.txt
~~~

You should see two long hash values, one for each filename. **The two values should be exactly the same**, because the two files currently contain the same text.

That is your first important result: you made a copy, and the hash check shows that the copy currently has the same contents as the original.

#### Step 7 — Change only the copy

Type:

~~~bash
printf 'I changed this working copy\n' > working-copy.txt
~~~

This replaces the contents of working-copy.txt. It does not change observation.txt.

Calculate both hashes again:

~~~bash
sha256sum observation.txt working-copy.txt
~~~

**What you should see:** two different hash values.

The first value, for observation.txt, should be the same as the original value you recorded earlier. The second value, for working-copy.txt, should now be different.

This shows why analysts keep an original and work on a separate copy. You can experiment with the copy without changing the original evidence.

### A very important difference — what you saw versus what you think it means

Imagine a website returns the message “Access denied”.

- **Observation:** the website returned the words “Access denied” for this particular request.
- **Interpretation:** the website may be blocking access to the information.
- **What you have NOT proved yet:** that every user is blocked, that the information is safe, or that the whole website has correct security.

A professional report keeps observations and interpretations separate. Do not write a stronger conclusion than your evidence supports.

### Guided practical — complete the evidence check

1. Complete Steps 1 to 7 above.
2. Record the first hash value for observation.txt.
3. Record the two hash values before changing the copy.
4. Record the two hash values after changing the copy.
5. Explain in your own words why the two values first matched and later became different.
6. Explain why it was important not to change observation.txt.

**You have completed the practical when:** you have both files, the original still has its first hash, the working copy has a different hash after editing, and your notes explain why.

### Independent task — write one simple finding

Use this example:

- **What I did:** created a text file and calculated its hash.
- **What I observed:** the original and its copy had the same hash before the copy was edited.
- **What changed:** after I edited only the copy, its hash became different.
- **What this demonstrates:** the hash check can help detect a change to a file.
- **What it does not prove:** it does not prove who created the file or whether the original information was true.

Write your own five-part note using the same headings. This is the start of a professional finding.

### Defensive connection — why this matters to security teams

When a security team investigates a suspicious computer, it may need to keep copies of logs, files or network recordings. The team records where each item came from and calculates its hash. Later, another analyst can calculate the hash again and check whether the saved evidence has changed.

This helps people trust the investigation record. It does not make an incorrect collection process correct, so the source and collection steps must still be recorded.

### Evidence and cleanup

Keep your notes and the original hash value in your CyberQuest study folder. You can keep both practice files for later lessons.

When you no longer need the exercise, remove only the practice folder created in Step 1. Do not remove other folders from your home directory. If you are unsure which folder a command will affect, stop and ask before deleting anything.

## Lesson 3 — Choose safe tests and explain how serious a problem is

### Beginner checkpoint — choose the least intrusive check and justify priority

**Where:** this lesson is primarily planning and reasoning. Before selecting a tool, write the exact question you want answered, the asset/identity in scope, the expected side effect, the evidence required and the stop condition.

When comparing technical severity with business priority, do not invent a score if the required inputs are missing. A technical score describes a vulnerability's characteristics; business priority also depends on the system's importance, data, exposure, compensating controls and operational impact. For the controlled break/fix exercise, change only the named practice file, record its before state, apply the planned change, and verify the repair with the same test. The lesson is complete when you can explain why the chosen test answers the question, what the observed result proves, and what remains unknown.

### First, what are you learning to do?

A security tester could try many ways to check a computer. Some checks are gentle, while others may interrupt a service or change information. A good tester starts with the safest check that can answer the question.

In this lesson, you will practise:
1. writing a clear question that you want your test to answer;
2. choosing a low-risk way to check it;
3. deciding what result would count as evidence;
4. explaining how a problem could affect the owner;
5. writing a short explanation that a technical person and a non-technical manager can both understand.

You will plan and write. You will not launch a destructive test.

### Important words in ordinary language

| Word | What it means |
|---|---|
| **Hypothesis** | A question or idea you are going to check. Example: “Can one training user see another training user's record?” |
| **Test method** | The steps or tool you will use to check your question. |
| **Intrusive test** | A test that can change data, interrupt a service or affect other users. |
| **Read-only test** | A test that looks at information without trying to change it. |
| **Impact** | What could happen if someone used the weakness. |
| **Likelihood** | How easily or often the weakness could realistically be used. |
| **Severity** | How serious the technical problem appears to be. |
| **Business priority** | How important the problem is to the organisation, based on the systems and people affected. |
| **Remediation** | The action that fixes the cause of the problem. |
| **Retest** | Checking again after the fix to see whether the problem is gone. |

### Start with a question, not with a tool

A weak test plan says:

“I am going to run a scanner and see what I find.”

A clearer plan says:

“I want to check whether a normal training user can view another training user's order on the local practice website.”

The second statement tells you:
- what application you are checking;
- what type of user you are using;
- which security rule you are checking;
- what result you need to look for.

A test question should be narrow enough that you can explain whether the evidence supports it.

### Choose the gentlest check that can answer the question

Imagine you want to check whether a website blocks a user from viewing another user's training record.

A sensible order is:

1. Sign in using the first synthetic training account.
2. Open a record that belongs to that account.
3. Record what the website normally shows.
4. Sign in using the second synthetic training account.
5. Check whether the second account can access only its own record.
6. Stop if you see real personal information or anything outside the training data.

A **synthetic account** is a made-up training account that does not belong to a real person. A **synthetic record** is made-up information created for the exercise.

Do not delete, edit or download records you do not own. The aim is to find out whether the website checks permission correctly, not to collect other users' information.

### Understand technical severity and business priority

You may see a number or label next to a security problem. That number is not the whole story.

For example, the **Common Vulnerability Scoring System (CVSS)** is a method for describing the technical severity of a vulnerability. It considers factors such as how an attacker might reach the weakness, what access is needed, and what the weakness could affect.

CVSS does not know how important a particular computer is to your organisation. A medium technical weakness in a critical business system may need attention before a higher-scoring issue on an isolated training server. The system owner considers the business impact and other protections when deciding what to fix first.

Use these questions when writing your explanation:

- **Who could use the weakness?** Does the person need an account? What kind of account?
- **What could they reach?** One harmless training record, many records, or an important system?
- **What could happen?** Could information be seen, changed, deleted, or could a service become unavailable?
- **What evidence do you have?** Did you actually observe the result, or are you only guessing?
- **What remains unknown?** Did you test every account type and every part of the application? If not, say so.

### Worked example — describe a possible access-control problem

Suppose your local training website has two made-up users, Account A and Account B.

Account A can open its own training order. You then sign in as Account B and try to open Account A's order using the normal website feature.

There are two possible outcomes:

- **Safe result:** the website refuses Account B's request. This is evidence that the tested request was blocked.
- **Problem result:** the website shows Account A's order to Account B. This is evidence of a possible access-control weakness in this training application.

In either case, record the account used, the exact training record, the time and the response. Do not save passwords or session cookies in the report. Do not try other people's real records.

### Guided practical — write a safe test plan

Fill in this exercise:

~~~text
MY TEST QUESTION

1. What am I checking?
   I am checking whether ________________________________.

2. Which training application or computer is included?
   Exact name/address: __________________________________.

3. Which training account will I use?
   Synthetic account: ___________________________________.

4. What is the safest first check?
   I will first _________________________________________.

5. What result would show that the protection worked?
   I expect _____________________________________________.

6. What result would suggest a problem?
   I would be concerned if ______________________________.

7. When will I stop?
   I will stop if _______________________________________.

8. What will I save as evidence?
   I will save __________________________________________.

9. What did I NOT test?
   I did not test _______________________________________.
~~~

Read your answers again. If you cannot identify the exact application, account or expected result, the plan is not ready.

### Controlled break/fix — use the practice file only

In Lesson 2 you created observation.txt and working-copy.txt. This exercise changes only the practice copy.

First, check that you are in the evidence folder:

~~~bash
cd ~/cyberquest-practice/evidence
pwd
~~~

The displayed path should end with cyberquest-practice/evidence. If it does not, stop and check the folder path before continuing.

Now display the two files:

~~~bash
cat observation.txt
cat working-copy.txt
~~~

The original and the copy may have different text because you changed the copy in Lesson 2.

Calculate both hashes:

~~~bash
sha256sum observation.txt working-copy.txt
~~~

**What to look for:** the two values should be different if you changed the working copy. This is a harmless way to practise checking whether a file was changed.

Do not use this exercise to change real system files or application data.

### Write two versions of your finding

A professional report needs to speak to different readers.

**Technical explanation — example**

“The SHA-256 value for the original practice file remained unchanged after the separate working copy was edited. The hash of the working copy changed. This confirms that the two files no longer contain identical data. The test does not establish who created the original file or whether its contents were accurate at collection time.”

**Plain explanation — example**

“I kept one file unchanged and edited a separate copy. The computer produced a different digital fingerprint for the edited copy. This helps us check whether a saved file has changed.”

Now write your own technical explanation and plain explanation based on the test you actually performed.

### Independent task — assess a training weakness

Choose one harmless weakness from a CyberQuest training exercise that you have already completed. Do not invent a result.

Write:
1. the exact training computer or website;
2. the question you wanted to answer;
3. the action you performed;
4. what the computer actually showed;
5. why that result matters;
6. what you did not test;
7. the safest fix you would recommend;
8. how you would check that the fix worked.

If you have not completed a technical vulnerability exercise yet, use the file-hash example from Lesson 2. You can still practise explaining an observation and its limitations.

### Defensive connection — why security teams need clear reports

A security monitoring team needs to know what is confirmed and what is only suspected. A report that says “the server is compromised” when the evidence only shows one unusual login can cause unnecessary panic and the wrong response.

Be precise:
- write what you saw;
- explain what you think it means;
- state how sure you are;
- say what you did not check;
- recommend a sensible next step.

### Evidence and cleanup

Keep the test question, the command output, the hash comparison and both versions of your finding in your study notes. Do not include real passwords, private records or login tokens.

You have finished this module when you can explain the difference between a test question, an observation, an interpretation and a supported finding. You should also be able to explain why a test must stop when it leaves the approved scope.

