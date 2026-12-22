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

## Round 2 (21 Dec, evening)

- Every guide now has short-answer recall questions: 3 each for the 56 guides that had no Check yourself quiz (`recall:` in front matter, answers taken from the guide's own text). 352 cards in all.
- A guide's cards come back one a day (day 1, 2, 3...) instead of all at once.
- News articles have "Ask me later", so any article can become a recall card, not only the one in Today's three.
- Relatedness without comparison: Night Owl shows tonight's topic (the same guide as Today's three) on its board, and Today's three ends by pointing to it and to the Arcade's shared daily puzzles.

## Round 3 (22 Dec)

- Stash draws "Felt sure" against "Got right" week by week (last 8 weeks, weeks with 3+ rated checks), one 0-100% axis, direct labels, circle vs square markers, a table view, colours run through the dataviz colour-blind validator on both backgrounds.

## Round 4 (22 Dec): the Arcade against this prompt

- Found and removed: countdowns to the next puzzle, running clocks, time penalties, a five-second limit, a lost round in Quartets, "in a row" counts.
- First move is easy and on the page itself (guaranteed first success). Misses say "not quite" with the answer and why. Nothing plays by itself.

## Decided against (for now)

- Arcade puzzles whose content changes with the day's topic. The puzzle pools are not tagged by topic, so it would need new puzzle content written every day. Today's three already links to the shared daily puzzles and Night Owl's board carries the topic, which meets the prompt's "relatedness without comparison" line.
