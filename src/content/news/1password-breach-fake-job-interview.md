---
title: "1Password breach: how a fake job interview reached its production servers"
seoTitle: "1Password breach: how a fake job interview led to stolen data"
illustration: job-offer-bug
description: "1Password says a fake LinkedIn recruiter's coding test let an attacker push code to production and copy customer records. What was taken, and what users should do."
pubDate: 2026-12-21T20:40:00Z
category: technology
tags: ["1Password", "Data breach", "Cybersecurity", "Fake job interview", "GitHub", "Software supply chain"]
region: Global
takeaways:
  - "A 1Password developer ran a malicious 'coding challenge' from a fake LinkedIn recruiter on a personal computer on 14 November, and the attacker used it to reach the company's code and release system."
  - "On 19 November the attacker shipped code to 1Password's production servers that copied some customer account records; it ran for 24 minutes before being rolled back."
  - "Names, email addresses, login-protocol data called SRP verifiers, and invitation and recovery tokens for some 1Password.com users were taken; 1Password says no vault contents were accessed."
  - "1Password says the stolen data cannot open accounts or vaults, but users should expect convincing phishing emails that mention the breach."
sources:
  - title: "1Password links November security breach to fake job interview"
    publisher: "BleepingComputer"
    url: "https://bleepingcomputer.com/news/security/1password-links-november-security-breach-to-fake-job-interview"
    date: 2026-12-18
  - title: "Fake job interview led to 1Password data breach"
    publisher: "SecurityWeek"
    url: "https://securityweek.com/fake-job-interview-led-to-1password-data-breach"
    date: 2026-12-18
  - title: "1Password retires corporate Linux devices after fake recruiter breach"
    publisher: "Crypto Briefing"
    url: "https://cryptobriefing.com/1password-retires-linux-devices-after-breach/"
    date: 2026-12-18
basics: ["spot-phishing-scams", "strong-passwords-and-two-factor", "git-basics-for-beginners"]
---

The password manager **1Password** has published how attackers got into its systems in November, and the way in was a job interview. A developer accepted a "live coding challenge" from someone posing as a recruiter, and five days later the attacker's code was running on 1Password's production servers. BleepingComputer and SecurityWeek reported the company's findings on 18 December.

The company stresses that encrypted vaults, where customers keep their passwords, were not touched. Still, the chain of events shows how one personal laptop can lead to a company's most sensitive systems.

## Five days from coding test to production

These dates come from 1Password's root cause report, as summarised by BleepingComputer and SecurityWeek:

1. **Early November**: a "recruiter" contacts a 1Password developer on LinkedIn about a backend job at a large European fintech company.
2. **14 November**: as part of the interview, the developer downloads a code repository to a personal computer and runs it. The repository contains malicious code.
3. Through an SSH connection that was already open between the two machines (SSH is a tool for controlling one computer from another), the attacker moves from the personal computer to the developer's work laptop, which runs Linux and "only had partial security tooling deployed", according to BleepingComputer. From there the attacker steals a login token for 1Password's internal GitHub, the service where its code is stored.
4. **17 November**: the attacker uses the token to look around and download private code. A password for an Amazon Web Services account was written directly into one of the stolen files, and the attacker used it to list files in a test storage area, SecurityWeek reported.
5. **19 November**: the attacker pushes new code and labels it as a release. Because the release labels were not protected, the company's automatic release system deployed it to production without the human review that ordinary changes needed.

The planted code copied some rows from two customer tables, saved them as files in the storage used for customer file attachments, and created 24-hour download links. The attacker then downloaded the files through 1Password's own content delivery network, so it never had to log into the database or the storage directly. 1Password rolled the service back **24 minutes** after the malicious version went live, SecurityWeek reported.

## What was taken, and what was not

According to BleepingComputer and SecurityWeek, the attacker copied, for a subset of users of the US service (1Password.com):

- names and email addresses,
- account and user IDs and other account details,
- **SRP verifiers**, data used by the Secure Remote Password login protocol,
- invitation, setup and account recovery tokens.

The attacker also took 1Password source code and secret keys used by its build system. The Canadian and European services (1Password.ca and 1Password.eu) were not affected, and neither the reports nor the company gave the number of affected users.

1Password said: "This data cannot give someone access to your account or vault data," according to BleepingComputer. Crypto Briefing reported that affected customers had been told by 1 December and that the company hired the security firm CrowdStrike to check its findings.

## The attack may have been run with AI help

SecurityWeek reported that 1Password suspects the attacker used an AI coding assistant, pointing to the speed of the attack, unusually descriptive commit messages, one IP address, repeated failed attempts, and a browser signature linked to the OpenCode tool. When responders revoked the stolen GitHub token, the attacker switched to stolen GitHub App keys and tried to reactivate one app eleven times in under two minutes.

1Password says it now requires its full security software on any Linux device that can reach sensitive systems, and only its release automation can create release labels. Crypto Briefing reported that the company is removing Linux computers from its internal fleet altogether.

None of the reports name who was behind the attack.

## What 1Password users should do

The biggest risk now is phishing that uses the breach as bait. 1Password and BleepingComputer advise:

- Distrust any email telling you to "secure your account", reset your password or confirm details because of the breach.
- Do not click links in such emails. Open the 1Password app or type its address yourself.
- Never share your account password, Secret Key or verification codes with anyone.

Our guide to [spotting phishing scams](/basics/spot-phishing-scams/) shows the usual signs of a fake security email, and [strong passwords and two-factor login](/basics/strong-passwords-and-two-factor/) covers how to lock down an account.

## What to watch next

- Whether 1Password says how many users were affected.
- Any phishing campaign that targets 1Password customers by name.
- Whether other companies change their rules on personal devices and open remote connections to work laptops.
