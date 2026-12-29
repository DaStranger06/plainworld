# Product roadmap

Sorted by value to visitors, then cost. The daily improvement run takes the top "Act now" item that is not blocked.

## Act now
0. **Poster print rebuild (20 Dec).** Home done (layered flat print, quote between plates, sun at its real height, fact slip). Next, one page per PR, each with its own print and no repeated motif: Cheat Codes (drop the colour pills), The Pulse (drop the chip row), Rabbit Hole, Stash, articles. Arcade was rebuilt on 22 Dec as playable colour fields. Matchday was rebuilt on 22 Dec around one match in both teams' colours (`src/lib/matchday.ts`); ideas left: a favourite team that always comes first, and rules guides for cricket and basketball to link from it.
0b. **Hands-on guides (22 Dec).** A guide with a working model opens with it, straight after the title. Done: running toilet, loans, map and compass, chess, photography, music theory, taxes, electricity, knots (bowline, 23 Dec; the other five knots could use the same rope), numbers in the news (26 Dec), encryption (agree a secret in paint, 26 Dec), social media algorithms (a feed that times you, 28 Dec). Next idea: draw the voting areas in how-elections-work so the same votes give a different winner. Only where doing teaches better than reading; health and first aid wait for Siam's review.
0c. **About, privacy, 404 (22 Dec).** About opens with a sentence you finish ("I have 5 minutes and I want to calm down"; answers in `src/data/pick.ts`, update them when a page is added or renamed). Privacy lists every outside service: update it in the same PR as any new one.
1. **Menu rebuilt from scratch.** Rejected twice. Grow it from the trigger or push the page aside; instant, light. Show Siam 2 to 3 short clips before it goes live (promised 14 Dec).
2. **Hideout remake (PR 47) and Night Owl.** PR 47 passed QA on 14 Dec and still waits for a merge; Night Owl: play-along band and six new records done 22 Dec; next music batch in January, when 1926 recordings become public domain in the US.
3. **Daily posts gap.** No articles since 13 Dec; catch up per AUTOPILOT.
4. **Type-scale audit.** Count font sizes per page; get to 3 or 4.

## Experiment
- Page transitions with a clear choreography (clip reveal or colour stack) on top of View Transitions.
- One shader-driven room in the Hideout (vgpu or plain WebGL) with a static fallback.
- First-visit preloader under 1.5 s.
- Footer as a reveal.
- Daily space card from NASA's free API (picture of the day, asteroids passing Earth).

## Monitor
- Free UI sound packs for the Arcade.
- TokenEconomizer for cheaper daily runs.

## Rejected
- React component libraries in Sekai (stack mismatch).
- awesome-design-md, Qwen-SVG (copying, no licence).
