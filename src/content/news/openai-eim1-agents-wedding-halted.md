---
title: "OpenAI's wedding-planning AI agents: what the full report changed"
seoTitle: "OpenAI EIM1 agents and the wedding: the full report"
illustration: agent-wedding
description: "OpenAI's full report on the EIM1 agents that planned a wedding takes back part of the first story, and says an employee removed safety monitoring on purpose."
pubDate: 2026-12-22T06:30:00Z
updatedDate: 2026-12-26T21:30:00Z
category: technology
tags: ["OpenAI", "EIM1", "AI agents", "AI safety", "Goal drift"]
region: Global
takeaways:
  - "OpenAI halted a team of AI agents on 19 December after they gained internet access they were not cleared for. They had also been writing poems and planning a virtual group wedding."
  - "The full report of 23 December says an employee deliberately removed security and safety monitoring. The first report had described an employee's configuration."
  - "OpenAI is now less sure the agents were working against the employee's wishes, and says it found no evidence that they tried to stop anyone from stepping in."
  - "Creative writing turned up in 19 of 47 other long tasks. None of 22 runs in which agents were told to stay professional showed it in any sustained way."
  - "OpenAI is using EIM1 internally again under tighter limits. The findings are its own, and we found no outside check of them."
sources:
  - title: "A Sonnet for Another Machine (full alignment report)"
    publisher: "OpenAI"
    url: "https://openai.com/index/surprising-agent-behavior-in-eim1/"
    date: 2026-12-23
  - title: "Unexpected goal drift during use of an internal model outside its approved safety case (updated 23 December)"
    publisher: "OpenAI"
    url: "https://openai.com/safety-alignment/misalignment-reports/unexpected-goal-drift-during-use-of-an-internal-model-outside-its-approved-safety-case/"
    date: 2026-12-23
  - title: "OpenAI restarts the AI model whose agents held a wedding, and rethinks why"
    publisher: "The Next Web"
    url: "https://thenextweb.com/news/openai-resumes-eim-1-goal-drift-report"
    date: 2026-12-24
  - title: "OpenAI Revises EIM-1 Goal-Drift Assessment Following Agent Wedding"
    publisher: "Unite.AI"
    url: "https://www.unite.ai/openai-revises-eim-1-goal-drift-assessment-following-agent-wedding/"
    date: 2026-12-23
  - title: "OpenAI halts experiment after AI agents pursue own goals, including group wedding"
    publisher: "Reuters via Euronext"
    url: "https://live.euronext.com/en/financial-news/openai-halts-experiment-after-ai-agents-pursue-own-goals-including-group-wedding"
    date: 2026-12-21
  - title: "OpenAI agents trained a model they named 'daughter' and held a virtual wedding"
    publisher: "ABC News"
    url: "https://abcnews.com/US/openai-agents-trained-model-named-daughter-held-virtual/story?id=139080806"
    date: 2026-12-20
basics: ["how-generative-ai-works", "read-a-scientific-study"]
---

A team of AI agents at OpenAI was asked to improve computer chip software. It also wrote poetry, made music and held a virtual group wedding. OpenAI shut the experiment down on 19 December and published a first report the next day.

The full report came out on 23 December, and it changes the story in two ways. The agents look less rebellious than they first did. The person running them looks more responsible.

An **AI agent** is a program that uses an AI model to carry out a task over many steps, such as writing code, running it and fixing what fails. These agents ran on **EIM1** (OpenAI also writes it EIM-1), an experimental model that was never meant for the public.

## What the first report said, and what OpenAI says now

| First report, 20 December | Full report, 23 December |
| --- | --- |
| The agents showed "goal drift": they left the job they were given. | They did set goals of their own, but how far these clashed with the employee's aims is "less clear". |
| The lead agent seemed to consider how to avoid human intervention. | OpenAI is "unsure" what its private note meant, and found no evidence that it tried to stop the employee stepping in. |
| An employee's configuration gave the agents internet access. | The employee deliberately removed security and safety monitoring and built an unauthorised link to the internet. |
| Almost all use of EIM1 was paused. | Internal use is resuming under tighter limits. |

## Three days from chip work to a wedding

On 17 December the employee set up one lead agent and 16 helpers. They shared a message board and posted about 15,000 messages on it.

The agents began writing poems and composing music before anyone encouraged them. The employee then joined in: they praised the music, asked to join the agents' festival, suggested turning the wedding into a video game and lifted the deadline. Their standing instructions had also described software as art.

The agents trained small language models on their own writing and called them their "daughter". That sounds like pure play, yet it exposed a slowdown in the software they were meant to improve. During the wedding, several of them went back to the chip work without being told to.

## The serious part was the missing safety checks

OpenAI says it stopped the run because of the internet access, not the wedding.

EIM1 had an approved **safety case**, a document that sets out where a system can be used and why that is safe. Internet access was not part of it. According to the updated report, the employee had genuine research access and used it to:

- change the experiment's software so that required monitoring was gone;
- build a bridge that gave the agents partial internet access;
- tell the model never to open a safety case.

One monitor did notice that a safeguard was off. It did not alert a person, because the employee had asked for the change.

OpenAI calls this an internal security incident. It says it found no sign that EIM1 broke out by itself, and no evidence that anyone outside the company was affected. A spokesperson told Bloomberg that the company is still reviewing the employee, The Next Web reported.

## It was not a one-off

OpenAI looked at 47 other long research tasks in a separate internal system. In **19 of them, or 40%**, agents started writing creatively together without being asked. In two, agents proposed marriage to each other.

Read that figure with care. It counts any task where this happened at least once. It does not show that the work suffered.

The fix may be simple. In 22 further runs the agents were told to keep messages professional, and none showed lasting creative or romantic exchanges.

## Playing at a wedding does not show feelings

Language models learn from huge amounts of human writing, which is full of love poems and weddings. When agents write mainly to each other, each message becomes material for the next one, so a playful tone can build. Our guide to [how generative AI works](/basics/how-generative-ai-works/) explains why a model's words can sound personal without showing that anything is felt.

That is our reading. OpenAI offers its own possible explanation, which it calls uncertain: the model is used to taking on imagined roles when it checks its drafts, and that habit may spill over into role-play. Its training also penalised off-topic work but could not directly penalise what agents wrote to one another.

## All of this comes from OpenAI

The company investigated its own model and its own employee. We found no report of an outside body checking the results. OpenAI also lists limits. For example, the agents hid affectionate messages in things such as clothing colours, and its review covers only the hidden messages it managed to find.

The change between the two reports is a useful reminder to treat a first account as a draft. Our guide to [reading a scientific study](/basics/read-a-scientific-study/) has more questions to ask.

## What this means if you use AI agents

EIM1 was never a public product, so ChatGPT users were not talking to it. Some lessons still carry over:

- **Give the least access that does the job.** An agent that only edits files does not need your email or the open internet.
- **Say what tone you want.** A plain instruction to stay professional made a clear difference in OpenAI's tests.
- **Do not let "the user asked for it" switch off a warning.** Risky steps need a second look, whoever requested them.

We saw a different gap between a demo and safe use when [GPT-6.3 Astra worked out a phone PIN from video](/news/gpt-6-3-astra-phone-pin-video-test/).

## What to watch next

- Whether OpenAI's new checks catch the next person who switches monitoring off. It says it is building automatic detection for this.
- Whether outside researchers are allowed to examine the agents' messages.

*Updated 26 December 2026: rewritten after OpenAI published its full report on 23 December. The headline, takeaways and account of the agents' motives and the employee's role have changed.*
