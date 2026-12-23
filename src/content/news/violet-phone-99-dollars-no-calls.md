---
title: "Violet Phone: a $99 phone with no Android, and no phone calls"
seoTitle: "Violet Phone: $99, no Android, and no calls yet"
illustration: phone-no-calls
description: "The $99 Violet Phone runs its own system and builds apps with AI. It cannot call, text or reach emergency services. What it is, and who should leave it alone."
pubDate: 2026-12-23T03:15:00Z
category: gadgets
tags: ["Violet Phone", "Phones", "Open source", "AI", "seL4"]
region: United States
takeaways:
  - "The Violet Phone costs $99 in the US and runs VioletOS, an open-source system that is neither Android nor Linux."
  - "It cannot make calls, send texts or contact emergency services, so it cannot replace your normal phone."
  - "The hardware is a 2024 Motorola Moto G Play. New software is what makes it different."
  - "Its small core is based on code with a famous mathematical proof, but the project says its own build is not a verified version."
sources:
  - title: "Violet Phone announced for $99 with open-source VioletOS, no Android or Linux"
    publisher: "Notebookcheck"
    url: "https://www.notebookcheck.net/Violet-Phone-announced-for-99-with-open-source-VioletOS-no-Android-or-Linux.1485431.0.html"
    date: 2026-12-21
  - title: "Violet Phone launches for $99 with VioletOS, not Android or Linux"
    publisher: "Gizmochina"
    url: "https://www.gizmochina.com/2026/12/22/violet-phone-launches-for-99-with-violetos-not-android-or-linux/"
    date: 2026-12-22
  - title: "Violet Phone brings vibe coding to smartphones for just $99"
    publisher: "Digital Trends"
    url: "https://www.digitaltrends.com/phones/violet-phone-99-vibe-coding-smartphone/"
    date: 2026-12-22
  - title: "$99 Violet Phone drops Android for seL4 and AI-built apps, no calls yet"
    publisher: "MLQ.ai"
    url: "https://mlq.ai/news/99-violet-phone-drops-android-for-sel4-and-ai-built-apps-no-calls-yet/"
    date: 2026-12-22
  - title: "VioletOS source code and documentation"
    publisher: "Immortal Protocols on GitHub"
    url: "https://github.com/Immortal-Protocols/VioletOS"
  - title: "The seL4 verification project"
    publisher: "Trustworthy Systems (UNSW)"
    url: "https://trustworthy.systems/projects/seL4-verification/"
basics: ["start-coding-from-zero", "how-generative-ai-works", "online-privacy-basics"]
---

A US company, Immortal Protocols, has announced a phone that costs **$99** and runs neither Android nor iOS. The **Violet Phone** has its own system, called VioletOS, and it lets you make apps by describing them to an AI.

There is a large catch. It **cannot make calls, send texts or reach emergency services**, including 911 in the United States. For now it suits people who like to experiment, and nobody else.

## Inside, it is a 2024 Motorola

The company did not design new hardware. It takes a Moto G Play from 2024 and replaces the software.

| Feature | What you get |
| --- | --- |
| Price | $99 in the US, before shipping and taxes |
| Screen | 6.5 inches, up to 90 Hz |
| Chip and memory | Snapdragon 680, 4 GB |
| Storage | 64 GB |
| Battery | 5,000 mAh |
| Mobile data | T-Mobile in the US only, data only |
| Delivery | "Limited" numbers promised by Christmas |

We found no price for other countries.

## You describe an app, and a Mac builds it

Six apps come with the phone, including a web browser and a music player. There is no Google Play or App Store, and normal Android and iPhone apps do not run.

To add something, you use a free program on a Mac. You type what you want, and an AI model writes the code, tests it and sends it to the phone. You can use the model that comes with it or connect another one.

That is a friendly way to see how software gets made. If you are curious about the code underneath, try [starting to code from zero](/basics/start-coding-from-zero/). Our guide to [how generative AI works](/basics/how-generative-ai-works/) explains why code written by AI still needs checking.

## "Mathematically verified" covers less than it sounds

VioletOS is built on **seL4**, a well-known **microkernel**. A kernel is the core of a system: the part that decides which program may use the memory, the screen or the network. A microkernel keeps that core as small as possible, so there is less that can go wrong.

seL4 is respected because researchers proved with mathematics that its code does what its design says. That proof was finished in 2009.

A proof covers only the exact thing that was proved. Three limits apply here:

- The project's own documents say its version of the kernel "is not a verified seL4 configuration".
- The proof says nothing about the rest of the system, or about apps written by an AI.
- Notebookcheck and Gizmochina both report that nobody independent has checked VioletOS for security.

Picture a very strong lock on a new door. It is a good start, but you would still want someone to check the frame.

## Much of it is unfinished

According to Gizmochina and the project's documents, these parts are missing or not yet proven on this phone:

- a camera app, although the phone has a 50-megapixel camera;
- Bluetooth;
- encrypted storage, which protects your data if the phone is stolen;
- a start-up check that would stop someone swapping the software.

## Most people should not buy it

**Leave it if** you need a phone, or want one for a child, an older relative or emergencies. A cheap ordinary phone does far more. Never let a device that cannot reach emergency services be your only one.

**It may suit you if** you have a Mac, enjoy testing unfinished software, and already carry another phone.

**Try it free first.** The company has a demo that runs in a web browser, and a version that runs on a Mac. Use either before you pay.

Do not keep passwords, bank details or private photos on a system that has not been checked. Our [online privacy guide](/basics/online-privacy-basics/) covers safer habits.

## What to watch next

- **Calls and texts.** Reports say they are planned. We found no firm date.
- **An independent security check** of VioletOS.
- **Reviews from people who have one.** None had been published when we wrote this.
