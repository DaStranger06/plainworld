---
title: "How encryption works: keys, locks and the quantum question"
seoTitle: "How encryption works, and why quantum matters"
illustration: lock
description: "A plain-English guide to encryption: symmetric and public-key systems, how HTTPS protects you, and why the world is moving to post-quantum cryptography."
gist:
  - "Encryption scrambles data so only a key unlocks it."
  - "Public-key: anyone can lock, only you can unlock."
  - "The padlock in your browser means HTTPS is on."
pubDate: 2026-12-08
updatedDate: 2026-12-26
category: tech-and-coding
tags: ["Encryption", "Cybersecurity", "Internet", "Quantum computing"]
level: Beginner
timeToLearn: "15 minutes"
youWillLearn:
  - "What encryption is and the two main kinds"
  - "How your browser sets up a secure connection with a stranger's server"
  - "Why quantum computers, and now AI, worry cryptographers"
  - "What post-quantum cryptography is"
  - "Simple steps that keep your own data safe"
sources:
  - title: "Post-Quantum Cryptography project"
    publisher: "US National Institute of Standards and Technology (NIST)"
    url: "https://csrc.nist.gov/projects/post-quantum-cryptography"
  - title: "Public-key cryptography"
    publisher: "Wikipedia"
    url: "https://en.wikipedia.org/wiki/Public-key_cryptography"
  - title: "Advanced Encryption Standard"
    publisher: "Wikipedia"
    url: "https://en.wikipedia.org/wiki/Advanced_Encryption_Standard"
  - title: "A detailed look at RFC 8446 (TLS 1.3)"
    publisher: "Cloudflare"
    url: "https://blog.cloudflare.com/rfc-8446-aka-tls-1-3/"
related: ["how-the-internet-works", "how-generative-ai-works"]
recall:
  - q: "In public-key encryption, which key locks and which unlocks?"
    a: "Anyone can lock with your public key; only your private key unlocks."
  - q: "How is hashing different from encryption?"
    a: "A hash is a one-way fingerprint that can't be reversed; encryption can be unlocked with a key."
  - q: "What does the padlock in your browser mean?"
    a: "The site uses HTTPS, so the connection is encrypted."
  - q: "How can two strangers agree a key while someone listens?"
    a: "Each mixes a private number into a public one and swaps the results. Adding their own number again gives both the same key."
---

Every time you send a message, pay online or log in to an account, encryption is quietly working in the background. It is the reason a stranger on the same café Wi-Fi cannot read your bank password. This guide explains how it works without any maths.

## The core idea: scrambling with a key

**Encryption** turns readable information (called *plaintext*) into scrambled nonsense (called *ciphertext*) using a recipe (an *algorithm*) and a secret value (a *key*). Only someone with the right key can turn it back. That reverse step is **decryption**.

The algorithm is usually public. Security comes from the key, not from keeping the recipe secret. This is an old principle in cryptography: assume the enemy knows how your lock is built, and make sure they still cannot open it without the key.

A modern key is just a very large number. A 256-bit key has about 10<sup>77</sup> possible values, roughly the number of atoms in the observable universe within a few powers of ten. Trying every key one by one (a *brute-force attack*) is hopeless with today's computers.

## Kind 1: symmetric encryption (one shared key)

In **symmetric encryption**, the same key locks and unlocks the data. Think of a house key that you copy for a friend.

- It is very fast, so it is used to encrypt large amounts of data: your files, your video calls, the web pages you load.
- The most widely used symmetric algorithm is **AES** (the Advanced Encryption Standard), adopted by the US government in 2001 and now used worldwide.

The weakness is obvious: how do you give your friend the key in the first place, if someone might be listening? You cannot just send it in the open.

## Kind 2: public-key encryption (a padlock anyone can close)

**Public-key** (or *asymmetric*) cryptography solves that problem with a pair of linked keys:

- A **public key**, which you can share with the whole world. Think of it as an open padlock.
- A **private key**, which you never share. It is the only thing that opens that padlock.

Anyone can snap your padlock shut on a box and send it to you. Only you can open it. Nobody had to exchange a secret beforehand.

The same idea works in reverse for **digital signatures**. You "sign" something with your private key, and anyone can use your public key to check that the signature really came from you and that the content was not changed.

The two famous public-key families are:

| Family | Rests on the difficulty of... | Where you meet it |
| --- | --- | --- |
| **RSA** | Splitting a huge number back into the two prime numbers multiplied to make it | Older certificates, email, software signing |
| **Elliptic curve cryptography (ECC)** | A hard problem about points on a special curve | Most modern websites, messaging apps, cryptocurrencies such as Bitcoin |

Both are safe only because these maths problems take ordinary computers an impossibly long time to solve.

## Putting it together: what happens when you see the padlock

When you visit a site starting with `https://`, your browser and the server run a short conversation called a **TLS handshake**:

1. The server shows a **certificate**: its public key plus a digital signature from a trusted *certificate authority* vouching that the key really belongs to that website.
2. Your browser checks the signature. If it does not check out, you get a big warning page.
3. The two sides use public-key maths to agree on a fresh, random **symmetric key** without ever sending it in the open, like the paint at the top of this page. The method is called **Diffie-Hellman key exchange**.
4. Everything after that is encrypted with fast symmetric encryption (usually AES or a similar cipher).

So the web uses both kinds: public-key cryptography to meet safely, and symmetric cryptography to talk quickly.

## Hashing: a fingerprint, not a lock

A related tool is the **hash function**. It turns any input into a short, fixed-length fingerprint, and it cannot be reversed. Websites store a hash of your password, not the password itself. When you log in, they hash what you typed and compare fingerprints. Hashing is not encryption, because there is no key and no way back, but it is part of the same toolbox.

## The quantum question

In 1994 the mathematician Peter Shor showed that a large enough **quantum computer** could solve the problems behind RSA and elliptic curves quickly. Such a machine does not exist yet, but it changed long-term planning. Symmetric encryption like AES is much less affected: doubling the key length is enough.

There is also a sneaky threat called **"harvest now, decrypt later"**. An attacker can record encrypted traffic today and simply wait until they can break it. For secrets that must stay secret for decades, that is a present-day problem.

### Post-quantum cryptography

**Post-quantum cryptography (PQC)** uses new public-key algorithms built on different maths problems (many use structures called *lattices*) that neither ordinary nor quantum computers are known to solve efficiently. After an eight-year public competition, the US National Institute of Standards and Technology (NIST) published its first three post-quantum standards in August 2024:

- **ML-KEM** (FIPS 203), for agreeing on keys.
- **ML-DSA** (FIPS 204), for digital signatures.
- **SLH-DSA** (FIPS 205), a backup signature scheme based on hash functions.

Browsers and messaging apps have already started combining classic and post-quantum methods, so a connection stays safe even if one of the two is broken.

In late 2026, governments added a new reason to hurry: AI companies reported that their models had found weaknesses in some widely used cryptography. Read [what the warning means](/news/nsa-ai-encryption-warning-explained/).

## What you can do

You cannot change the algorithms your bank uses, but you control a lot:

- **Keep software updated.** Browser, phone and app updates are how new cryptography reaches you.
- **Use a password manager** and a different password for every account.
- **Turn on two-step verification or passkeys.** Passkeys are themselves built on public-key cryptography, and the private key never leaves your device.
- **Prefer end-to-end encrypted messaging** for private conversations, where only you and the recipient hold the keys.
- **Take browser warnings seriously.** A certificate warning means the handshake failed its checks.

## Key words to remember

- **Plaintext / ciphertext**: readable data / scrambled data.
- **Symmetric**: one shared key; fast.
- **Public key / private key**: a pair; share one, guard the other.
- **TLS / HTTPS**: the protocol that secures web traffic.
- **Post-quantum**: new algorithms designed to resist quantum computers.
