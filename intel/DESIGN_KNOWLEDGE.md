# Design knowledge

Principles that held up, with where they came from. Tools live in TECHNOLOGY_RADAR. Dated sources are kept off the repo, on Siam's PC.

## Composition and type
- 3 font sizes across the site, 4 at most. (kopp, 2026-12)
- No eyebrow label above every heading; cut any hero text that does not say what the page is. (kopp)
- Spread headline, body and action across the screen instead of stacking them in one centred block. (kopp)
- Each pattern can be fine alone; the pile-up is what reads as AI. Run hallmark's sloplint and antialgorithm's check before shipping. (jonahwest.ai)

## Motion
- One showpiece moving thing per page (a shader, a 3D object, a living scene). Everything else stays quiet. (thebotfather, rananjay.ai comment)
- Hovers and presses use springs or eased curves, never linear. Layout-shift check last. (thebotfather)
- Page transitions: the old and new page move together with a choreography (clip reveal, colour stack, cover). Sekai already has View Transitions; build on that. (kopp)
- Menus should grow out of what you tapped or push the page aside, never a plain list fading in. Siam has rejected the menu twice (13 and 14 Dec). (kopp)
- A theme change is an event the visitor watches, not a flip. (codemure)
- Preloader only on first visit, under ~1.5 s, ending in the hero reveal. (kopp)

## Colour
- Sanzo Wada's combinations (1918 to 1933): use the pairings as ideas, re-tune values by eye. The HEX sheet Siam shared over-saturates them.

## Research habit
- Before a design task, save about ten references and write one line on why each works. (thedesignshop)
- Replace one component at a time and tell the agent to keep everything else exactly as it is. (ianbradley.ai)

## Siam's stated taste (from their feedback, Dec 2026)
- Interactive, cozy, alive; Cowboy Bebop jazz-bar mood for Night Owl; Pinterest and Siam's references are the bar, inspiration only, never copied.
- Hates: AI slop, cheap look, unreadable contrast, the current menu animation, scenes that make no real-world sense, music in the prayer room.
