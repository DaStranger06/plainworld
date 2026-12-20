---
title: "GPT-6.3 Astra guessed hidden phone PINs from video in a small test: what it proves"
seoTitle: "GPT-6.3 Astra phone PIN test: what it shows and what it doesn't"
illustration: hidden-keypad
description: "A startup says OpenAI's GPT-6.3 Astra guessed four-digit phone PINs from thumb movements in 4 of 5 videos. How the test worked, its limits and what it means for you."
pubDate: 2026-12-20T02:30:00Z
category: technology
tags: ["GPT-6.3 Astra", "OpenAI", "Phone security", "PIN", "Privacy", "AI models"]
region: Global
takeaways:
  - "The startup Intelligence says OpenAI's GPT-6.3 Astra listed the right four-digit PIN among its top 10 guesses in 4 of 5 webcam videos where the phone screen was hidden."
  - "Google's Gemini 4 Neon managed 1 of 5, and Anthropic's Claude Opus 5.5 refused the task, according to the startup."
  - "The test used five clips of one person, included sound, and has not been published or repeated by anyone else, so it is a demonstration, not a measured success rate."
  - "Ten random guesses would contain a given four-digit PIN only about 0.1% of the time, which is why outlets say the video must have given the model real information."
  - "Intelligence did not test six-digit or alphanumeric passcodes, and phones lock or slow down after a few wrong tries."
sources:
  - title: "OpenAI's GPT-6.3 Astra guesses iPhone PINs from videos of thumb movements"
    publisher: "The Register"
    url: "https://www.theregister.com/security/2026/12/17/openais-gpt-63-astra-guesses-iphone-pins-from-videos-of-thumb-movements/5317387"
    date: 2026-12-17
  - title: "We got new details about GPT-6.3 Astra's viral phone PIN-guessing trick"
    publisher: "Android Authority"
    url: "https://androidauthority.com/gpt-6-3-astra-phone-pin-guessing-intelligence-interview-3747449"
    date: 2026-12-16
  - title: "GPT-6.3 Astra Guessed Hidden Phone PINs in Four of Five Clips, Startup Says"
    publisher: "GadgetReview"
    url: "https://www.gadgetreview.com/gpt-6-3-astra-guessed-hidden-phone-pins-in-four-of-five-clips-startup-says"
    date: 2026-12-17
basics: ["strong-passwords-and-two-factor", "how-generative-ai-works"]
---

An AI benchmarking startup called **Intelligence** says OpenAI's newest model, **GPT-6.3 Astra**, worked out phone passcodes from webcam videos in which the phone's screen could not be seen at all. The model watched a thumb move and, in **4 of 5** clips, put the correct four-digit PIN somewhere in its list of 10 guesses. The claim spread quickly after Intelligence posted it on X on 16 December. Three outlets that looked into it, The Register, Android Authority and GadgetReview, agree the result is striking and also agree it is far from proven.

## Four of five clips, from a test of five

John Fish, a member of Intelligence's technical staff, explained the set-up to Android Authority:

- **The codes** were four-digit PINs made with a random number generator, so nothing obvious like 1234.
- **The videos** were five clips filmed on a 2024 MacBook Pro webcam. Fish sat or stood and filmed the phone from the front, the left and the right, entering each code "as I naturally would on my phone". The screen was fully covered.
- **The models** got the same prompt and the same tools, including the ability to run code, which let them pull single frames out of the video. Each returned one ranked list of 10 codes, with no feedback between guesses.

The results, as Intelligence reported them:

| Model | Maker | Right PIN in top 10 guesses |
| --- | --- | --- |
| GPT-6.3 Astra | OpenAI | 4 of 5 clips (3 of them within the first four guesses) |
| Gemini 4 Neon | Google | 1 of 5 |
| Claude Opus 5.5 | Anthropic | Refused all five; a later run found none |

The Register asked OpenAI whether it knew of this use of its model. OpenAI did not respond.

## Why luck does not explain it

A four-digit PIN has 10,000 possible values. Android Authority pointed out that a list of 10 random guesses has about a **0.1% chance** of containing the right one, so hitting 4 out of 5 by chance is practically impossible. Something in the videos carried real information.

What that something was is less clear. The clips **included sound**, and no silent versions were tested. Intelligence told Android Authority that the models' working notes show they examined the audio but did not use it to find the PIN. Android Authority said that cannot be fully trusted: keypad taps or vibration could still have helped. A separate viral claim the week before, that Astra could read typed text from video, turned out on inspection to lean mainly on the sound, according to an analysis Android Authority cited.

## The limits are large

All three outlets list the same weaknesses:

- **Five clips is a tiny sample.** It cannot give a reliable success rate.
- **One person, one phone.** Every clip shows Fish entering their own PINs on their own phone, so we do not know how it works on other hands, angles or cameras.
- **Nothing is public.** Intelligence has not released its prompt, method or videos, so nobody else can repeat the test. It told Android Authority it was unsure whether it would run a larger one.
- **Guesses on paper, not on a phone.** The models wrote lists; nobody typed them into a device. The Register noted that iPhones add delays after wrong attempts, which the test did not touch.
- **Short codes only.** Intelligence did not test six-digit PINs or passcodes with letters, The Register reported.

GadgetReview noted that earlier academic work points the same way: a 2023 paper at the USENIX Security conference described a system that infers keystrokes from ordinary camera video. Researchers have known for years that video of hands can leak what they type. The change is that a general-purpose AI model may now do it without a purpose-built system.

## What it means for your phone

Fish told The Register that a clip like his could be recorded in public or on a video call "without being noticed". The test's own gaps point to the simplest defences, which are the same as for any shoulder-surfer:

- **Use a longer passcode.** The test covered four digits only. Six digits gives 1,000,000 combinations instead of 10,000, and a passcode with letters gives far more. Our guide to [strong passwords and two-factor login](/basics/strong-passwords-and-two-factor/) explains why length matters most.
- **Prefer face or fingerprint unlock in public**, so the code is typed less often where cameras can see it.
- **Cover your hand** when typing a code on a video call or near a camera.

Some phone software already goes further. The Register noted that GrapheneOS, a privacy-focused version of Android, has offered an option to scramble the PIN keypad since 2020, so the same thumb movement does not mean the same digit each time.

## What to watch next

- **Whether Intelligence publishes its method and videos**, or someone else repeats the test with more people and silent clips.
- **Any response from OpenAI** on whether it limits this kind of request.
- **Phone makers' reaction**, for example wider support for scrambled keypads.

For how models like Astra learn to spot patterns in images and sound in the first place, see [how generative AI works](/basics/how-generative-ai-works/).
