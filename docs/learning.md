# Learning, confidence and healthy return

Siam's learning prompt, 21 Dec 2026. Code: `src/lib/learn-core.ts` (rules), `src/lib/learn.ts` (storage), `src/lib/recall-ui.ts` (the check), `src/components/TodaysThree.astro`, `src/pages/saved.astro`, `src/pages/learn.astro`. Tests: `tests/learn.test.ts`.

## Audit before this work (gaps found)

| Feature | Gap |
|---|---|
| Due back (Stash) | One card per guide, "show the points" with no answer typed first; gaps 1/3/7/16/35 for every guide alike; no cap, so a long break piled up a grid of cards. |
| Say it back | Ticks only; no own-words explanation to compare. |
| Quick read and Check yourself | Multiple choice only (recognition, not recall); results never came back later. |
| Home | "Day N with Sekai" counted visits, not learning; "N guides are due back" line. No daily core with an end. |
| Data | No export, no delete. Confidence and "was it worth it" not asked anywhere. |

## Design notes (science point, then the acceptance test that was run)

1. **Due back** (practice testing + spacing, Dunlosky 2013): cards from guide gists, Check yourself questions and news "In short". Type or say first, then "fairly sure" or "guessing", then got it / partly / not yet. Gaps 1, 3, 7, 21, 60 days, per-card ease. Max 5 a day. Test: unit tests for gaps, ease, cap; browser run over two simulated days.
2. **Today's three** (spacing, mastery): story gist, the guide behind it, one recall question. Any order, ends with "Done for today". Test: browser run, done state survives reload.
3. **Built for confidence** (Bandura; Wilson 2019 85% as a starting aim): first question is the easy version; two misses bring a hint or choices; three wins ask "say why". Confidence taps before and after each guide; calibration shown on Stash. Teach it back with a key-point checklist. Test: unit tests for difficulty and calibration; browser run.
4. **What you know now**: only ideas recalled correctly, grouped by subject; monthly count vs the reader's own last month. Test: unit test for recalled-only.
5. **Reasons to return**: weekly days line, tomorrow's question peek (opt-in), calendar reminder file (off until added, neutral words). No push.
6. **Was it worth it**: one optional question at the end of Today's three and Due back, kept on device.

## Scores (0 to 10), 21 Dec 2026

Honest limit: Learning and Confidence are outcomes over 7 and 30 days, measured only on each reader's device. No one has used these features yet, so nothing below is an outcome score. It rates what is built and tested.

| Area | Built and tested | Outcome evidence | Score |
|---|---|---|---|
| Learning | Recall cards, spacing, cap, map | None yet (needs 30 days of real use) | 6 |
| Confidence | Easy start, hints, sure/guess calibration, before/after taps, teach it back | None yet | 6 |
| Healthy return | Ends, no streaks, no push, worth-it question, opt-in reminder | None yet | 7 |

To reach 9: at 30 days, read the worth-it answers on our own devices, fix whatever gets "no", and only if Siam approves add opt-in anonymous counts after updating the privacy page.

## Not done yet

- Daily shared puzzle and Night Owl tied to the day's topic (relatedness).
- Cards for the 56 guides without Check yourself questions are gist-only; adding 2 to 3 short-answer questions per guide would give more and better cards.
