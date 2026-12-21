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
