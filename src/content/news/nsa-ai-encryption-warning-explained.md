---
title: "AI found cracks in encryption. What the NSA warning means for you"
seoTitle: "The NSA's AI encryption warning, explained"
illustration: cracked-lock
description: "AI labs found weaknesses in some widely used cryptography and the NSA urged an immediate switch to post-quantum encryption. What is known, what isn't, and what to do."
pubDate: 2026-12-08T09:00:00Z
updatedDate: 2026-12-09T05:00:00Z
category: technology
tags: ["Encryption", "Cybersecurity", "Artificial intelligence", "Quantum computing"]
region: Global
takeaways:
  - "On 2 December the US National Security Agency said discoveries reported by frontier AI companies pose \"a significant threat\" to some cryptographic systems, and told national security systems to speed up the move to post-quantum cryptography."
  - "OpenAI and Anthropic later confirmed that their unreleased models found the weaknesses, and said they are not an immediate public threat and do not affect NIST's post-quantum standards."
  - "The labs have not officially named the affected algorithms, but Chrome and Edge now plan to stop trusting certificate authorities that use P-256 keys by March 2027 (updated 9 December)."
  - "For ordinary users nothing changes overnight: keep devices updated, because that is how new encryption reaches you."
sources:
  - title: "NSA and Big Tech sound alarm over AI threat to encryption"
    publisher: "Reuters, via The Spokesman-Review"
    url: "https://www.spokesman.com/stories/2026/dec/02/nsa-and-big-tech-sound-alarm-over-ai-threat-to-enc/"
    date: 2026-12-02
  - title: "OpenAI and Anthropic confirm their AI found the flaws behind NSA warning"
    publisher: "The Next Web"
    url: "https://thenextweb.com/news/openai-anthropic-cryptography-weaknesses-joint-statement"
    date: 2026-12-06
  - title: "Google, OpenAI and Anthropic reportedly froze AI encryption research at the NSA's request"
    publisher: "CoinDesk"
    url: "https://www.coindesk.com/tech/2026/12/07/google-openai-and-anthropic-reportedly-froze-ai-encryption-research-at-the-nsa-s-request"
    date: 2026-12-07
  - title: "Post-Quantum Cryptography project"
    publisher: "NIST"
    url: "https://csrc.nist.gov/projects/post-quantum-cryptography"
  - title: "OpenAI, Anthropic confirm cryptographic flaws as browsers move away from P-256"
    publisher: "SecurityWeek"
    url: "https://www.securityweek.com/openai-anthropic-confirm-cryptographic-flaws-as-browsers-move-away-from-p-256/"
    date: 2026-12-07
basics: ["how-encryption-works", "how-generative-ai-works", "how-the-internet-works"]
---

For decades the main long-term worry about encryption was the quantum computer: a machine that, once big enough, could break the maths protecting most of the internet. This month a different worry jumped the queue. AI models, it turns out, may be able to find cracks on their own.

## The NSA's warning

On **2 December**, the US National Security Agency (NSA) said that frontier AI companies had reported discoveries amounting to "a significant threat to cryptographic systems protecting sensitive information". It advised owners and operators of US national security systems "to immediately accelerate the transition to post-quantum cryptography", according to Reuters.

The same day, the White House Office of the National Cyber Director and the Cybersecurity and Infrastructure Security Agency (CISA) issued a calmer joint message: their "current assessment" is that the advances "do not present an immediate and widespread threat". The US standards agency NIST told organisations to "aggressively accelerate" the switch, starting with high-risk and critical systems.

Several of the world's biggest technology companies, including OpenAI, Anthropic, Apple, Google, Oracle and Cloudflare, put out near-identical messages urging a move to post-quantum cryptography "as soon as possible". Cloudflare's chief executive Matthew Prince first wrote on X: "Do not ignore this. Do not underestimate it." He later deleted some posts and added: "We're not doomed, the researchers have been responsible and we have time before any potential techniques are released."

On **5 December**, OpenAI and Anthropic confirmed in a joint statement that each had separately found the weaknesses while testing unreleased models, and had reported them to the US government, as The Next Web reported. They said the flaws lie in the underlying mathematics and have always existed, are not an immediate public threat and do not affect NIST's post-quantum standards. Both said they will not publish their methods and are adding safeguards so their models cannot help build attacks.

## Update, 9 December: browsers start dropping P-256

The first concrete fallout has arrived, and it points at one specific algorithm. According to SecurityWeek, Google plans to change Chrome's default trust rules by **March 2027**, so that websites whose certificate chains rely on certificate authorities using **ECDSA P-256** keys will show warnings. P-256 is a widely used elliptic curve that helps secure web connections and create digital signatures. Microsoft plans the same change for its Edge browser, and separately plans to stop trusting P-256 root certificates in Windows in February 2027.

Eight certificate authority operators are affected. About a quarter of unexpired certificates trusted by Chrome relied on them as of 2 December, but more than 99% of those were due to expire before March anyway, SecurityWeek reported. Mozilla, which makes Firefox, said it is considering stronger classical algorithms or a focus on post-quantum ones. Cloudflare brought its own post-quantum deadline forward from 2029 to the end of 2027.

The companies themselves have still not officially named the affected algorithms, so treat P-256 as the first confirmed casualty rather than the full list. For ordinary users the advice below does not change: keep your browser updated, and the switch will happen for you.

## What we still don't know

This is the most important part of the story, and it is a long list. The companies and agencies have not said:

- **Which algorithms are affected.** Reuters reported that RSA was reportedly *not* affected. Cloudflare's Prince, by contrast, posted that people should assume "anything that uses RSA or Elliptic Curve cryptography" is affected, according to CoinDesk. Both cannot be fully right, and the gap has not been explained publicly.
- **Whether an attack would need a quantum computer**, or how much ordinary computing power it would take.
- **When the flaws were found.**

The UK's National Cyber Security Centre, quoted by The Next Web, said the discovery was "new" and "valid" but posed no immediate threat. Former NSA cybersecurity director Rob Joyce described the moment as a strategic call to action rather than a tactical emergency.

## Why AI changes the picture

Modern [public-key encryption](/basics/how-encryption-works/) rests on maths problems that are believed to be extremely hard. "Believed" is the key word: there is no proof that a clever shortcut does not exist. Human mathematicians have hunted for such shortcuts for decades. The news suggests AI systems can now search that space too, and quickly.

That has two consequences. First, a weakness found by one lab could be found by others, including hostile governments or criminals using their own models. Second, it changes the politics of AI research. According to Reuters, as reported by CoinDesk, the NSA asked Google, OpenAI and Anthropic to pause AI work on finding holes in encryption, and all three complied. The agency is reportedly weighing broader rules, such as requiring security clearances for staff on sensitive work and getting first look at major code-breaking discoveries.

## Why "post-quantum" is the answer to an AI problem

Post-quantum cryptography is a newer family of algorithms built on different maths, chiefly *lattice* problems, that were designed to resist quantum computers. NIST published the first three standards in August 2024. The labs say those standards are not affected by what they found. So the same migration that governments already planned for the quantum threat now doubles as the defence against this one, just on a faster timetable. OpenAI and Anthropic say they plan to move their own systems over by mid-2027.

## Should you worry?

Not about your bank account this week. Officials on both sides of the Atlantic stress there is no immediate, widespread threat, and the people who found the weaknesses have not released them. The real work falls on software makers, banks, governments and the companies that run the internet's infrastructure.

What you can do is simple and useful whatever happens next:

- **Install updates promptly** for your phone, computer, browser and apps. New cryptography arrives through updates.
- **Use passkeys or two-step verification** where offered.
- **Be wary of scams** that exploit the headlines, such as messages telling you to "move your crypto" or "re-verify your bank" because "encryption is broken".

## What to watch next

- Whether the affected algorithms are named once fixes are ready.
- How fast browsers, messaging apps and banks switch on post-quantum protection by default.
- Whether the US turns its informal pause on AI code-breaking research into formal rules, and whether other countries follow.
