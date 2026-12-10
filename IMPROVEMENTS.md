# Improvements log

A dated log of reader-experience improvements: shipped, proposed and rejected. The daily improvement run reads this first so ideas are never repeated.

## Shipped

- **2026-12-10: Motion pass ("drawn in ink, not faded in").** Page-to-page view transitions with the tapped picture travelling into the article and back (dynamic `view-transition-name` in Base.astro, only for pictures on screen) plus speculation-rules prefetch; an article's main picture draws itself once (outlines in drawing order, fill washes in behind, src/lib/ink.ts); the quiz cat watches answers, hops on right, tilts on wrong; Save fills and Learned draws its tick. All under 0.6 s except the drawing, all off with reduced motion. Source: the AI Motion Design Starter Kit Siam shared (anidoodle principles: strokes grow, nothing fades in; mascot reacting to interactions; respect reduced motion).
- **2026-12-10: "Check yourself" quiz on basics guides.** 3 to 4 multiple-choice questions after a guide, each with a one-line reason, a score, "Try again" and a best score kept in the browser (localStorage `pw-quiz`). Added to 8 guides (knots, vaccines, first aid, phishing, money, internet, inflation, sleep); AUTOPILOT now asks for a quiz on every new guide and one backfill per run. Why: answering from memory (retrieval practice) helps people remember far more than re-reading, and quizzes are a recommended way to engage readers in health-literacy guidance. Research: [CMU Eberly Center, retrieval practice](https://www.cmu.edu/teaching/resources/instructionalstrategies/activelearningstrategies/retrievalpractice/), [Health Literacy Online, Engage users](https://health.gov/healthliteracyonline/engage/full), [Karpicke 2025 review](https://learninglab.psych.purdue.edu/downloads/2025/2025_Karpicke_Retrieval_Based_Learning_Review.pdf).

## Proposed

- "Explain this word" pop-ups: tap a bold key term in a guide to see its one-line meaning from the guide's "Key words" list.
- Unit converter tool (cooking, distance, temperature) linked from relevant guides.
- Revisit reminder: on a guide you marked as learned, offer its quiz again after a few days (spaced repetition).

## Rejected

