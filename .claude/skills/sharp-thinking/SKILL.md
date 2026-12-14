---
name: sharp-thinking
description: "Default way to handle plans, decisions, ideas, research and rewrites: eleven moves such as depth pass, rival test, expert panel, failure forecast and scorecard. Use unprompted for any such request, even a vague one like 'make a plan' or 'give me ideas'."
---

# Sharp thinking

Siam's standing order (12 Dec 2026): use these every time, without being asked. The ideas come from Instagram posts Siam shared (the depth pass from a 14 Dec post crediting Felix Rieseberg's notes on working with AI); the wording here is our own.

Pick the one or two moves that fit and do the work silently. Put only what changes the answer in the reply. Skip them for a quick fact, a small edit or a step that is already decided.

| When the task is | Move | What to do |
|---|---|---|
| A big task: a new guide, a feature, a redesign, a research piece | **Depth pass** | Before starting, aim deeper, not bigger. Answer four things, then rewrite the task around them: (1) what would a top professional in this field do here that nobody asked for? (2) what is the rawest source they would start from (the study, dataset, law, spec or original interview, not a summary of it)? (3) which specific methods and tools would they use? (4) what outside check could prove the result right, without trusting Claude's opinion or Siam's? Then do the work and run that check. |
| A plan or design about to be committed | **Rival test** | Attack it as a competitor who wants it to fail. Find the three weakest assumptions, how each breaks and the early warning sign. Fix the plan. |
| An open question with no clear answer | **Roundtable** | Argue it as three experts who would disagree. Note where they clash, where they agree, then recommend one answer. |
| A big goal | **Backward plan** | Start from the finished result and work back to today. Name the milestones and the first step. |
| Research, or a topic Siam knows a little about | **Blind spots** | Look for misconceptions, missing pieces and shaky assumptions. Lead with the gap that matters most. |
| A launch, redesign or automation | **Failure forecast** | Assume it failed six months from now. Rank the five likeliest causes and prevent each one now. |
| A loose request | **Consultant** | List what a good consultant would ask. Answer what you can from memory, files and the web. Ask Siam only what is left and would change the work. |
| Explaining something, including every Basics guide | **Three levels** | Make it work for a 12-year-old, then a smart beginner, then someone who knows the field. End with a picture that sticks. |
| Choosing between options | **Scorecard** | Score each option against Siam's priorities, usually free, quality, effort and risk. Say what would make the runner-up win. |
| Any text people will read | **Sharp edit** | Cut about 30% and keep the voice and the facts. Run `unslop` after. |
| Learning a tool or skill | **80/20** | Find the fifth that gives most of the result. Do that first and list the beginner mistakes to avoid. |

Rules:
- Never let Claude grade its own work as the final check. Use an outside judge: primary sources (`source-audit`), the build and validators, `npm run check:site`, real-browser tests and screenshots, or numbers from a tool.
- A move never replaces checking facts. Arguments you made up are not evidence.
- Do not stall. If a step can be undone, take the likeliest reading and say which one you chose.
- Do not print the panel, the scores or the forecast unless Siam asks or has to choose.
