---
title: "Anacron backdoor: a secret door sat in some Linux systems for a year"
seoTitle: "Anacron backdoor in Debian, Ubuntu 26.10 and Kali explained"
illustration: clock-trapdoor
description: "Google found a hidden backdoor in Anacron, a small Linux tool. It reached Ubuntu 26.10 and Kali. Who is affected, how to check, and how it got in."
pubDate: 2026-12-27T05:16:00Z
category: technology
tags: ["Linux", "Debian", "Ubuntu", "Kali Linux", "Open source", "Cybersecurity"]
region: Global
takeaways:
  - "Google researchers found code in Anacron, a small Linux scheduling tool, that would run a hidden attacker's file with full control of the computer."
  - "It was added on 18 December 2025 and removed on 24 December 2026, a day after Google reported it to Debian."
  - "Ubuntu 26.10 and Kali Linux had the bad version. The current stable Debian 13 and Ubuntu 26.04 LTS did not."
  - "An attacker needed to be on the computer already. Nobody has shown that it was used, and nobody has ruled it out."
sources:
  - title: "Google finds year-old Anacron backdoor affecting Debian, Ubuntu, Kali Linux"
    publisher: "BleepingComputer"
    url: "https://www.bleepingcomputer.com/news/security/google-finds-year-old-anacron-backdoor-affecting-debian-ubuntu-kali-linux"
    date: 2026-12-26
  - title: "Backdoor in anacron (message to the oss-security mailing list)"
    publisher: "Google Security via Openwall"
    url: "https://www.openwall.com/lists/oss-security/2026/12/24/12"
    date: 2026-12-24
  - title: "CVE-2026-159651: Google uncovers hidden root backdoor in Linux Anacron"
    publisher: "Security Affairs"
    url: "https://securityaffairs.com/206448/security/cve-2026-159651-google-uncovers-hidden-root-backdoor-in-linux-anacron.html"
    date: 2026-12-26
  - title: "Anacron root backdoor: which Debian and Ubuntu packages are affected?"
    publisher: "Corgea"
    url: "https://corgea.com/research/anacron-root-backdoor-cve-2026-159651-december-2026"
    date: 2026-12-26
  - title: "CVE-2026-159651"
    publisher: "Ubuntu"
    url: "https://ubuntu.com/security/CVE-2026-159651"
    date: 2026-12-25
  - title: "XZ Utils backdoor"
    publisher: "Wikipedia"
    url: "https://en.wikipedia.org/wiki/XZ_Utils_backdoor"
basics: ["git-basics-for-beginners", "online-privacy-basics"]
---

Somebody offered an improvement to a small tool used by Linux computers. A secret way in was hidden inside it, and it stayed there for a year.

A researcher at Google found the hidden code while checking software packages from **Debian**, a free Linux system that many others are built on. Debian took it out the next day, 24 December.

The reports name only the Linux systems below. If you use Windows, a Mac or a phone, there is nothing to do.

## Only some versions of Linux had it

| System | Had the bad version? | What to do |
| --- | --- | --- |
| Debian 13, the stable release | No | Nothing |
| Debian testing and unstable | Yes | Update to 2.3-53.1 or later |
| Ubuntu 26.04 LTS and older | No | Nothing |
| Ubuntu 26.10 | Yes | Update to 2.3-50ubuntu1.1 or later |
| Kali Linux | Yes | Update; fixed on 25 December |

The affected versions of Anacron run from 2.3-46 to 2.3-53. Whether other Linux systems copied them is not yet clear.

To check, refresh your list of updates, then open a terminal and type `apt-cache policy anacron`. Read the line that starts with "Installed". If it says "none", you do not have the tool at all.

Updating closes the door. It cannot tell you whether anyone used it while it was open, so anyone who ran an affected version on an important computer should look for signs of a break-in too.

## Anacron is an alarm clock for chores

Computers have routine jobs, such as tidying old files. **Anacron** makes sure they get done even if the computer was switched off when they were due.

To do that, it runs as **root**, the account that is allowed to change anything. That makes a small, dull tool a useful place to hide something.

## The door opened only for one exact file

The hidden code watched for a file in the shared temporary folder. The file had to have a certain kind of name and be exactly 4 kilobytes long. It also had to match a **hash**, which is a fingerprint worked out from every byte in a file.

If it matched, Anacron ran it with full control.

Two things follow from that:

- **You could not get in from the internet with this alone.** An attacker first needed some access to the computer. The door turned a little access into total access.
- **Only the person who made the file could use it.** Google has the fingerprint but not the file, so nobody outside knows what it was meant to do. The researchers suspect it was a first step that would have run more code.

The expected fingerprint was tucked inside what looked like an ordinary error message.

## It arrived as a helpful bug fix

According to Security Affairs, a person using the name "Henri P" reported a problem and also wrote the solution. The change was meant to check that scheduled jobs had not been tampered with. Debian accepted it, and it went out on 18 December 2025.

Nobody has said publicly who Henri P is. A name in a change log can be false or borrowed, so it proves little.

Linux people have seen this before. In March 2024 a Microsoft developer, Andres Freund, noticed that logging in to a test computer was using more processor power than it should. He followed the clue to a backdoor in **XZ Utils**, a compression tool. That attacker had spent more than two years becoming a trusted helper.

## Being open is how it got in, and how it was caught

**Open source** means that anyone can read a program's code and offer changes. Some of these tools, XZ Utils among them, have been looked after by very few people.

- That openness let a stranger send in a bad change.
- It also let a researcher at another organisation read the code, spot the problem and explain it in public.

Our reading: the review step is the weak point. A change that does what it promises gets less scrutiny than one that fails. If you want to see how changes are proposed and recorded, our guide to [Git for beginners](/basics/git-basics-for-beginners/) shows the system most projects use.

For everyone else the lesson is short. Install updates when they arrive. They are how a problem like this gets fixed on your machine, usually before you hear about it. Our [online privacy guide](/basics/online-privacy-basics/) has more habits that cost nothing.

## What to watch next

- **The missing file.** If somebody finds it, we will learn what the attacker planned.
- **Other changes by the same name.** Projects will be checking what else that person sent in.
- **Signs of use.** So far no victim has been identified.
