# Scorecard

Six scores from 0 to 10, from Siam's brief ("make Sekai an 11/10 site for anxious, distracted minds"). Each score cites what was checked. Goal: every score 9 or above, then a test with a real person.

## Round 1, 21 December 2026

| Area | Score | Evidence |
|---|---|---|
| Calm | 7 | "Calm down now" starts five minutes of Sigh breathing in one tap, above the room (checked at 375 and 1440 px). Three mixes show by default, the rest sit behind "More sounds". The room dims and pauses its CSS motion while you breathe, but canvas rain still moves. No "Why this works" notes yet. |
| Explainers | 7 | Not re-audited this round. Guides open with a three-line gist (PR 63) and Quick read cards. |
| Learning | 7 | Learning thread (PRs 67 and 79): recall cards from every guide (352), answer before you look, gaps 1/3/7/21/60 days, 5 a day at most, /learn/ explains it with sources. 35+ unit tests and a two-day browser run. No real recall data yet, so not higher. |
| Confidence | 6 | Easy first question, hint after two misses, "say why" after three wins, sure/guessing calibration and before/after taps. No real users yet. |
| Healthy return | 7 | Today's three ends; weekly days instead of streaks; no push; reminder only as an opt-in calendar file; "Was this worth your time?" kept on device. |
| Safety | 4 live, 8 after PR 64 | Live site: Ask still shows Wikipedia to distressed questions. PR 64 adds the distress check (tests: 9 crisis phrases, 8 distress phrases, 10 everyday questions not caught) and help panels with numbers checked on providers' own sites for 7 countries; every other country links to Find A Helpline. Missing: Bangladesh numbers, a real person's test. |
| Trust | 5 | Privacy page rewritten in PR 64. Calm tools still make claims (for example about cyclic sighing) without a linked "Why this works" source on the page. |
| Craft | 6 | Tap targets raised to 44 px on calm controls, tabs wrap on phones, reduced motion skips smooth scrolling. Lighthouse and axe not run yet. |

Next round: "Why this works" notes with sources on each calm tool, Lighthouse and axe on /calm/ and /ask/, then the P2 and P3 items.

## Round 2, 21 December 2026

| Area | Score | Evidence |
|---|---|---|
| Calm | 7 | Unchanged from round 1. Reset adds "How are you right now?" with three answers, each one tap from a tool. |
| Learning | 7 | Reading trainer: five paragraphs, a line in your own words unlocks the next, a summary of your lines at the end. Tested on the mental health guide at 375 and 1440 px. |
| Trust | 6 | Every Reset tool has a "Why this works" note with its source and says plainly when evidence is mixed (task starter) or only shows a link (forgive and restart). The Mills mind-wandering figure (20 to 40%) comes from Siam's brief; the source page could not be re-opened this round, so it is unchecked. Calm breathing still has no on-page source. |
| Craft | 6 | Tracing works with mouse in tests (pointer events, so touch and pen use the same path); not yet tried on a real phone or stylus. Lighthouse and axe still not run. |

Explainers and Safety unchanged from round 1.

## Round 3, 21 December 2026

| Area | Score | Evidence |
|---|---|---|
| Craft | 7 | axe-core 4 (WCAG 2.2 AA) on /calm/, /reset/, /reset/#trace, the Ask help card, the mental health guide and /privacy/, 375 and 1440 px, light and dark. Only failures were site-wide: the unnamed phone menu button and grey text at 4.42:1; both fixed in PR 69, after which every page checked is clean. Lighthouse not run yet. |
| Safety | 8 once PR 64 is live | The help card and help panel pass axe. Still missing: Bangladesh numbers from an official source, and a test with a real person. |

Other scores unchanged. Before calling any area 9: run Lighthouse on a throttled phone profile, verify the Mills figure, add a sourced "Why this works" note to the Hideout breathing guide, and ask a real person to try Reset and the Ask help card.

## Round 4, 21 December 2026

| Area | Score | Evidence |
|---|---|---|
| Calm | 8 | During breathing only the breathing ring animates (Playwright count: 16 running animations before, 1 during). Hideout now has "Why these tools" notes (PR 77). |
| Explainers | 8 | Quick read cards now show on all 48 news articles as well as guides (PR 78, Playwright). Listen with saved speed was already on news. |
| Trust | 8 | Breathing cites Fincham 2023 (small, mixed effects) and Balban 2023; focus cites Smits, Wenzel and de Bruin 2025; Five senses and Let it go say there is little or no direct research. The Mills figure is checked and cited (Mills and others, 2020). |
| Craft | 8 | Lighthouse 12, mobile profile, local build (no text compression, so speed is a floor): accessibility 100 and SEO 100 on home, /calm/, /ask/, a news article, the mental health guide and /privacy/; best practices 96; performance 69 (/calm/, room painting is the LCP) to 93. CLS 0.045 or less everywhere. |
| Safety | 8 once PR 64 is live | Help links re-opened 21 Dec: Find A Helpline, Samaritans Ireland (116 123), WHO "Doing What Matters", Tele-MANAS (number from the PIB release). Bangladesh still has no checked number. |

Learning unchanged (the learning thread owns it). Nothing reaches 9 until a real person tries Reset, the Ask help card and Calm down now, and /calm/ loads faster on a phone.

Note, 22 December 2026: Siam said there is no need for distress help, so PR 64 (Ask distress check and help panels) was closed unmerged. Its branch `claude/help-safety` is kept. Safety stays at its live score until Siam decides otherwise.
