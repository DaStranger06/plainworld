# Lessons learned

Siam's corrections and the principle behind each. Read before any Sekai task.

| Date | What happened | Principle |
|---|---|---|
| 2026-12-13 | Quote-first landing page was dropped in a redesign | Re-read Siam's standing layout asks before any redesign: quote and strange fact first, news lower |
| 2026-12-13 | Kite flyer standing in night water; odd fireflies | Every scene must make real-world sense; ask "would this happen?" |
| 2026-12-13 | Theme showed Bangladesh seasons to a UK visitor | Location features follow the visitor, not the builder |
| 2026-12-14 | "Light mode fix" shipped with dark text on a dark sky | Check contrast in the real browser in every theme before claiming a fix |
| 2026-12-14 | Menu animation rejected twice | When Siam rejects something, change the approach, not the parameters |
| 2026-12-10 | Music offered in the prayer room | Research what fits a context before adding features to it |
| 2026-12-14 | "Never blindly put everything the video says" | Take the principle from a reference, check it is needed, skip the rest |
| 2026-12-19 | Daily runs blamed on a bug | They stopped because the usage limit ran out; check the cause before reporting one |
| 2026-12-20 | Old global `.hero-quote blockquote p` rule silently shrank the new poster quote to 31px | When restyling, delete the superseded rules in global.css, then measure computed sizes in the browser |
| 2026-12-20 | Playwright's click lands off target on a 3D-flipped card (rotateY 180) | Test flipped faces with page.mouse.click at the element's rect centre; real pointers hit correctly |
| 2026-12-20 | Hideout rooms called "the same old design" (thick-outline cartoon SVG) | Paint the room as one picture (art/cozy.js, day and night) and lay only the moving parts over it as flat, outline-free shapes; tap targets are transparent shapes on top |
| 2026-12-20 | A tap test aimed at a group's centre landed between the two curtains | Aim each tap at a real shape inside the button, not the group's bounding box |
| 2026-12-20 | Study tap test: after the to-do note scrolled the page, later taps in the same run missed | Test each object in a fresh page, or re-measure after any tap that scrolls |
| 2026-12-22 | Rabbit Hole answered "How do I stop procrastinating?" with an app called Stop Procrastinating, and "Thinking…" hid an unticked human check | Match meaning, not words, before showing a source; every waiting state must say what it is waiting for |
| 2026-12-22 | Hideout rooms opened over a half-loaded painting on slow connections | A room's door stays shut until its painting has decoded; test room switching with the paintings held back |
| 2026-12-22 | Dragging things in a room scrolled the page on phones | Browsers ignore touch-action on parts of an SVG; block the scroll from the room element (src/lib/calm-drag.ts) |
| 2026-12-22 | Stretching a copy of the painted curtains to close them also stretched the picture frame, and they never met | When a painted thing has to change shape, draw it live from the same shape the painting uses (src/lib/cozy.ts) |
| 2026-12-22 | Circling the singing bowl with the arrow keys also walked the visitor out of the room | A thing that uses arrow keys must stop them reaching the page; run every keyboard test to the end and look at the last screenshot |
| 2026-12-22 | Arcade called boring: a list of still icons, then rules and a Start button before any play | Let the index be the first move: put one real, touchable question on it, and open games mid-play |
| 2026-12-22 | Matchday listed every game with pick buttons under each one; Siam: "boring and too much info" | Show one thing large and five at most beside it; fold the rest. Let one drawing carry the meaning (the line between the colours is the score and the pick) |
| 2026-12-22 | Colour names that flip with the mode were used on surfaces that do not (cream links on the ochre menu slab) | A fixed-colour surface needs fixed ink; check the open menu and pop-ups in both modes, not just the pages |
| 2026-12-22 | Quick read cards showed fragments ("and", "Do not", first aid steps without the back blows) because bullets kept only their bold words | Text cut by code must be read as a reader sees it, on every page: keep whole sentences, never drop a step, and let check:site fail on a broken card |
| 2026-12-22 | On the chess board a moving piece slid behind the squares; it only showed in a screenshot taken mid-move | Take one screenshot while a thing is moving, not only when it has settled |
| 2026-12-22 | On a weak connection the hands-on guides showed dead buttons, an empty board and a compass in the wrong corner until the script came | Put the first picture in the HTML, hide controls until they work, and offer Try again. Test with scripts late and scripts dropped |
| 2026-12-22 | Siam: "you removed any interactivity from the landing page". Every button still worked, but on a phone the sun was cropped out of the scene and the layers only moved for a mouse, so there was nothing to touch | Judge a page on a phone, by day, in clear weather: name the one thing a thumb can move in the first screen. The home page now has a sun you pull through the day (src/lib/sun-drag.ts) |
| 2026-12-22 | The Night train's "Pebble Bay" note stayed on screen in the next room | Anything said in one room must go when the visitor leaves it; in tests, leave each room while its note is showing |
| 2026-12-22 | Sheep never answered a tap (a hidden cat caught it) and the deer leapt into the sky (it turned about the picture's corner) | An unexpected "false" in a test is a finding, not noise. Tap each thing and check that thing moved. Animated SVG parts need transform-box: fill-box |
| 2026-12-22 | "Another fact" on the back of the slip swapped in the explanation of a fact the reader had never seen | When one button changes two faces, show the face that has to be read first; play the whole loop, not one click |
| 2026-12-22 | Siam still met the same questions after two earlier "never repeats" fixes. Each fix covered a second round in one sitting, not a reload, the Arcade page, the front page or an emptied pool | Test repeats the way a person meets them: answer half, reload, come back tomorrow, and play until the pool is empty. Record an answer when it is given, not when the round ends |
| 2026-12-22 | A build failed at random because one Quartets board was asked for with a single try | Anything random at build time needs retries, and a loop of a few thousand runs before it ships |
| 2026-12-23 | A strand passed through another for the last frame of the knot being pulled tight; the eye missed it, a test that works out the knot did not | When a drawing claims to be a real thing (a knot, a circuit, a chess move), test the thing itself at every step, not just the look |
| 2026-12-26 | On a phone the button sat below the crowd it changes, so the answer played out off screen; every scripted check still passed | Look at the screen straight after each tap, at phone height: the thing that changes must be in view |
| 2026-12-26 | Stamping a guide learned did not clear its saved place: the new listener ran before the button's own one had saved the stamp | When two scripts answer the same tap, let the second wait its turn (setTimeout 0), and test the result in storage, not only on screen |
| 2026-12-27 | Menu words went teal on claret on the Atlas page, and claret on brown on hover in dark mode: the menu borrowed colours that dark mode and the game worlds repaint | A fixed-colour surface gets its own colours, and a test checks that nothing repaints them. Check hover too, and count opacity when measuring contrast |
