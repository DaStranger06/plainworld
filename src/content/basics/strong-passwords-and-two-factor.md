---
title: "Strong passwords and two-factor authentication, made simple"
seoTitle: "Strong passwords and two-factor login for beginners"
illustration: key-password
description: "How accounts get broken into, and the three habits that stop most attacks: long passwords from three random words, a password manager and two-step login."
gist:
  - "Use three random words for a strong password."
  - "One password per account, kept in a password manager."
  - "Turn on two-factor login everywhere you can."
pubDate: 2026-12-08
category: tech-and-coding
tags: ["Cybersecurity", "Passwords", "Privacy", "Online safety"]
level: Beginner
timeToLearn: "30 minutes, plus an hour to update key accounts"
youWillLearn:
  - "How attackers actually guess or steal passwords"
  - "How to make a strong password you can remember"
  - "Why reusing passwords is the biggest risk"
  - "How password managers and passkeys help"
  - "How to turn on two-factor authentication, starting with email"
sources:
  - title: "Three random words or #thinkrandom"
    publisher: "UK National Cyber Security Centre"
    url: "https://www.ncsc.gov.uk/blog-post/three-random-words-or-thinkrandom-0"
  - title: "Turn on MFA"
    publisher: "US Cybersecurity and Infrastructure Security Agency (CISA)"
    url: "https://www.cisa.gov/secure-our-world/turn-mfa"
  - title: "More than a password"
    publisher: "US Cybersecurity and Infrastructure Security Agency (CISA)"
    url: "https://www.cisa.gov/MFA"
related: ["spot-phishing-scams", "how-encryption-works", "how-the-internet-works"]
quiz:
  - q: "Why is using the same password twice so risky?"
    options: ["Websites do not allow it", "One leak can open every account that shares it", "It makes the password shorter"]
    answer: 1
    why: "Attackers automatically try leaked email and password pairs on other sites."
  - q: "Which account should you protect first?"
    options: ["Your email", "A shopping site", "A game"]
    answer: 0
    why: "Email can be used to reset your other accounts."
  - q: "Which second step holds up best against fake login pages?"
    options: ["A code by text message", "A code from an authenticator app", "A security key or passkey"]
    answer: 2
    why: "It checks the website's real address before it works."
  - q: "What should you do with backup codes?"
    options: ["Delete them", "Send them to a friend", "Save them somewhere safe and offline"]
    answer: 2
    why: "They let you back in if you lose your phone."
recall:
  - q: "How does the UK's cyber security centre suggest making a strong password?"
    a: "Join three random words."
  - q: "Why is reusing passwords the biggest risk?"
    a: "One leak then unlocks every account that shares it."
  - q: "What does two-factor authentication add?"
    a: "A second check after your password, so a stolen password alone isn't enough."
---

Most people imagine hackers cracking passwords with clever tricks. In reality, most account break-ins are boring: a password was guessed because it was common, or it leaked from one website and was then tried on others. A few habits block the great majority of these attacks.

## How passwords get broken

- **Guessing common passwords.** Attackers try lists of the most popular passwords, such as `123456`, `password` and `qwerty`, against many accounts at once.
- **Credential stuffing.** When a website is breached, email and password pairs end up on criminal forums. Attackers feed them into other sites automatically. If you reused the password, they are in.
- **Phishing.** A fake login page tricks you into typing your password yourself. See our guide to [spotting phishing scams](/basics/spot-phishing-scams/).
- **Personal details.** Pet names, birthdays and football teams are easy to find on social media.

Notice that "complex" passwords like `Pa55word!` do not help much. They follow patterns attackers know, and people struggle to remember them, so they reuse them.

## Habit 1: use three random words

The UK National Cyber Security Centre recommends joining **three random words** to make a password, for example `coffeetrainfish` (do not use that one; it is now public). Length makes a password hard to guess, and words make it easy to remember.

- Pick words that are random, not a phrase or song lyric.
- Avoid personal details.
- Add numbers or symbols if a website insists, but length matters more.

## Habit 2: one password per account

Reusing passwords is the single biggest risk, because one leak unlocks everything. Give your **email** account its own strong, unique password above all, because email can reset every other account.

## Habit 3: let a password manager remember them

A **password manager** stores all your passwords in an encrypted vault, unlocked by one strong main password. It can create long random passwords for every site and fill them in for you. Good options are built into Apple, Google and Microsoft devices and browsers, and there are standalone apps too. Because it fills passwords only on the genuine website, it also helps protect you from fake login pages.

## Habit 4: turn on two-factor authentication

**Two-factor** or **multifactor authentication** (2FA or MFA) adds a second check after your password, so a stolen password alone is not enough. The US Cybersecurity and Infrastructure Security Agency (CISA) advises turning it on for every account that offers it, starting with email. Common second factors, from good to best:

1. **A code by text message.** Much better than nothing, but texts can sometimes be intercepted or a phone number hijacked.
2. **An authenticator app**, which shows a new six-digit code every 30 seconds.
3. **A security key or passkey**, which is resistant to phishing because it checks the website's real address before it works.

To switch it on, go to the account's settings, look for "security", "two-step verification" or "two-factor", and follow the steps. Save the **backup codes** it gives you somewhere safe, offline, in case you lose your phone.

## What about passkeys?

**Passkeys** are a newer replacement for passwords supported by major platforms. Your device creates a pair of cryptographic keys; the website keeps only the public half, and you unlock the private half with your fingerprint, face or PIN. There is nothing to remember, reuse or type into a fake site. Where a service offers passkeys, they are an excellent choice.

## A 60-minute security upgrade

1. Give your email account a new three-random-words password and turn on 2FA.
2. Do the same for your bank, phone account and main social media.
3. Install or switch on a password manager and let it save new passwords as you log in.
4. Check whether your email has appeared in known breaches using a reputable service such as Have I Been Pwned, and change any reused passwords it flags.

You do not need to be perfect. Unique passwords on your important accounts plus two-factor login puts you far ahead of most targets.
