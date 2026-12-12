# Games page design (2026-12-11)

## Intent
Siam called the Hangout's trivia, memory and darts games "trash, not unique" and asked for a Games page with original games that build knowledge and attention, plus more interactivity across the site. Siam said "surprise me", so the concept calls below are Claude's.

## Goals
- Five games, each with a mechanic you can't get from a generic quiz kit, each teaching something true and sourced.
- Touch-first: every game is played with drags, holds and swipes on a phone; keyboard works too.
- Same puzzles for everyone on a given day (seeded by UTC date), best scores kept in this browser (localStorage `pw-games`).
- Light enough to read: no near-black screens. Night sky is a twilight blue, Lighthouse a dusk sea.

## Non-goals and anti-goals
- No multiple-choice trivia, no card-matching memory, no Simon clone, no accounts, no server state.
- No generic rounded-card grid for the hub. No confetti.

## Approaches considered
1. One page with all games in tabs. Rejected: heavy page, poor SEO, one game's script slows the others.
2. **Hub + one page per game (chosen).** Each game is its own URL with its own script; the hub is a hand-drawn shelf of objects.
3. Canvas game engine. Rejected: SVG + DOM keeps the site's ink style, crisp text and accessibility.

## The games
- Night sky (/games/night-sky/): real star positions (RA/Dec, projected), see the figure 5 s, redraw edges by dragging star to star. Score = right edges minus wrong ones.
- Ballpark (/games/ballpark/): log-scale tape measure you scrub with inertia; score by how many times off you were.
- Flicker (/games/flicker/): site illustrations; one element changes (hidden or recoloured) between frames with a blank in between (change blindness flicker paradigm). Tap the change. Timed.
- Lighthouse (/games/lighthouse/): Morse by the Koch method: read flashes, unlock letters at 90%; Send mode: hold the lamp.
- Myth or fact (/games/myth-or-fact/): a throwable card deck; every card reveals the truth and a source.

## Site-wide
- Select text in an article to Ask about it, copy it or share it.
- Scores: pick a winner for upcoming fixtures; picks are checked against results later (local only).
- Games link after Hangout in the nav (Hangout thread owns nav order).
