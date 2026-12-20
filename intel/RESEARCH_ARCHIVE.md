# Research archive

One line per source: what it is, what it teaches, verdict. Newest batch first. "Read" means the caption, README or page was actually opened; "Not read" says why.

## Batch 2026-12-20: links Siam sent on 19 to 20 December ("Use these")

| Source | What it teaches | Verdict |
|---|---|---|
| [lostandlucky: icm-architect](https://www.instagram.com/reel/DhJdxBWBgH4/) → [RinDig/icm-architect](https://github.com/RinDig/icm-architect), MIT | Folder structure as agent architecture: one folder one job, small routing file, a contract per working folder, a check at the end of every step, load only what the step needs | Installed. Use it to audit `intel/` and the Shorts studio folders |
| [nsaraev.hq: second brain repos](https://www.instagram.com/reel/DhIRacroxgD/) | Obsidian Web Clipper, QMD (local search over notes), Beads (tracks unfinished agent work), Skill Creator, Hookify, Superpowers, Promptfoo | Skill Creator, Hookify, Superpowers already installed. QMD, Beads, Promptfoo not researched yet: Monitor |
| [tutorialseu: Karpathy skills](https://www.instagram.com/p/Dg_MgVayj_3/) | One CLAUDE.md with four coding principles | Already rejected 13 Dec (no licence file); ponytail covers it |
| [softwarewithnick: free NASA API](https://www.instagram.com/p/Dg_mFxph554/) | api.nasa.gov (APOD, Mars photos, near-Earth objects), free with a key | Sekai idea: a daily space picture or "what's passing Earth today" card. Roadmap: Experiment |
| [julianames.ai: 20-point launch check](https://www.instagram.com/reel/DhGoJJCqIb_/) | Legal/launch checklist (contents behind a comment-for-link) | Principle: Sekai needs a privacy page and cookie check before analytics; checklist itself not read |
| [Enterprise engineering habits](https://github.com/ChiefGyk3D/Clouds-Against-Humanity/blob/main/docs/wiki/Enterprise-Engineering-Habits.md) | Everything as reviewed code, the checker never holds the power to change, least privilege, default deny, written threat model, small staged changes, runbooks | Adopt: one PR per change with a why, scheduled runs get the narrowest tokens, write down what we accept |

## Batch 2026-12-19: what Siam sent on 14 to 16 December

Read in a logged-out browser on 2026-12-19. Instagram shows captions without login; carousel slides past the first one sit behind a login wall, so for list posts only the caption was read.

### Design references (Instagram)

| Source | What it teaches | Verdict |
|---|---|---|
| [kopp: 10 hero un-slop steps](https://www.instagram.com/p/DgqhvlxoEa1/) | Drop the eyebrow label, cut dead text, 3 to 4 font sizes site-wide, full-bleed imagery, spread headline/body/button across the screen, short preloader then text reveal | Adopt the type-scale and eyebrow rules; see DESIGN_KNOWLEDGE |
| [kopp: 10 navigations](https://www.instagram.com/p/DgbTe9aIbU8/) | Menus that morph from the trigger, push the page aside, layered drawers, page-drop | Directly answers Siam's menu complaint (14 Dec); roadmap |
| [kopp: 7 page transitions](https://www.instagram.com/p/Dg0tPH4Il5C/) | Clip reveal, colour stack, logo cover: the choreography of old and new page together is what sells it | Trial with View Transitions (already in Base.astro) |
| [kopp: 7 footers](https://www.instagram.com/p/DgtEFA2ItQ-/) | Footer as a reveal (page slides off it, letters stretch, logo half-hidden) | Experiment |
| [kopp: 7 preloaders](https://www.instagram.com/p/Dg56ZEFozcK/) | Short (under ~1.5 s), tied to the brand, ends by revealing the hero | Experiment, only on first visit |
| [kopp: 7 hero references](https://www.instagram.com/p/DggL9gwqxbW/) | Logo reveal into site, shrinking hero on scroll, frame growing into hero | Reference |
| [kopp: $500 vs $20k details](https://www.instagram.com/p/DgyHS1KIh2X/) | Section and page transitions, subtle parallax, scroll entrances, cursor response, media entrances, micro-interactions | Checklist for every page |
| [kopp: 11 buttons](https://www.instagram.com/p/DgkwWD4CILu/) | Arrow shift, liquid, rollover, dock, pixel dissolve (live sites named, e.g. details.so/vault) | Reference for button states |
| [jonahwest.ai: AI-slop tells](https://www.instagram.com/p/Dg5lRaaoje1/) | Each pattern is fine alone; the pile-up reads as AI (commenters add em dashes, "Today's") | Matches hallmark's lint |
| [juli_fella: section transition](https://www.instagram.com/p/Df7b-WcolXt/) | Gradient wipe between sections | Reference |
| [codemure: theme switch](https://www.instagram.com/reel/Dfi-rt5Jt_R/) | Theme toggle as an animated event, not a flip | Fits Sekai's sky/theme system |
| [ux.amish: 7 libraries](https://www.instagram.com/p/DgPhdl4liTC/) | horizonx, beui, boardui, originkit, bencho, transitions.dev, affectui | Mostly React; see TECHNOLOGY_RADAR |
| [craftwork: 9 component libraries](https://www.instagram.com/p/DgdDvT-DSzm/) | Craftwork, unstill, 21st.dev, shadcn, Untitled UI, ReUI, Intent UI, Kibo, Animate UI | React; look only |
| [griffinwooldridge: 6 libraries](https://www.instagram.com/p/DgasK1njUq6/) | BoardUI, Bencho, React Bits, Animate UI, Skiper UI, affectUI | React; look only |
| [ianbradley.ai](https://www.instagram.com/p/Dg5xG1Xtjr6/) | Swap one component at a time: "keep the page exactly as it is, replace X, match our type and colours" | Adopt as prompt habit |
| [iamraj4u_: reactbits + motionsites](https://www.instagram.com/p/Dg6YyQ-hDxW/) | Component and motion libraries | React; look only |
| [rananjay.ai: 10 WebGL libs](https://www.instagram.com/p/DgxRHKUgOiv/) | Names only in video; top comment: one interactive hero, rest restrained | Principle adopted |
| [thebotfather: motion layers](https://www.instagram.com/p/DgRw-OnkTab/) and [part 2](https://www.instagram.com/p/Df4kU6KD4ft/) | One moving thing in the hero (shader or 3D), springs for hovers, layout-shift check last | Adopt |
| [thedesignshop: 6 research tabs](https://www.instagram.com/p/Dgm4Zi8k6DZ/) | A1 Gallery, Generative Fonts, 60fps.design, Lummi, Cosmos, Grainient; save 10 refs and write one line on why each works | Adopt the habit |
| [uixwithcoffee: 8 resources](https://www.instagram.com/p/DgxQTKNiJPp/), [okaashish: AI sites](https://www.instagram.com/p/Dg7Jx0xIx5H/), [growupgen: SEO repos](https://www.instagram.com/p/Dg7nqueoWl9/) | Not read: names are on slides behind Instagram's login wall | Open while logged in if wanted |
| [kalypsodesigns: free UI sounds](https://www.instagram.com/p/Dg4gKlEElxs/) | Octave (raisedbeaches.com/octave), cuelume.dev and others, read from slides 1 to 4 | Check licences before use in Arcade/Hideout |
| [thechriscordero: 10 animation styles](https://www.instagram.com/p/De1tVRIjr2c/), [ericdoestech: 20 art styles](https://www.instagram.com/p/DgKZVf-B0fN/) | Named style vocabularies (risograph, ligne claire, ukiyo-e...) for image prompts | Use as vocabulary for art direction |
| [kaithevibecoder](https://www.instagram.com/reel/DdiYr7wOmsE/) | Caption has no content ("3 years of knowledge in 30 seconds", an ad) | Nothing to take |
| [unique_zeniix](https://www.instagram.com/reel/Dg-v6FITtAD/) | A comedy clip, unrelated | Probably sent by mistake |

### Skills and tools

| Source | What it is | Verdict |
|---|---|---|
| [humanizer-stack](https://github.com/NulightJens/humanizer-stack) (reel [Dg8XuvFhqmx](https://www.instagram.com/reel/Dg8XuvFhqmx/)), MIT | Two-pass de-AI writing: words, then structure (StoryScope study) | Installed `structural-humanizer` only; pass 1 duplicates `unslop` |
| [antialgorithm](https://github.com/mankidev/antialgorithm) (reel [Dg7kVGohINU](https://www.instagram.com/reel/Dg7kVGohINU/)), MIT | Avoids the average first pick in any open creative choice | Installed |
| [scroll-craft](https://github.com/nateherkai/scroll-craft) (reel [DgHbEX-yNA_](https://www.instagram.com/reel/DgHbEX-yNA_/)), MIT | Scroll-driven landing page pipeline | Not installed: built for brand landing pages, its assets need paid kie.ai, and it is a third design pipeline next to impeccable and hallmark. Its `references/devices.md`, `uniqueness.md`, `hero-depth.md` are kept in D:\Claude\kits\incoming\scroll-craft to read |
| [cristiancruz: Hallmark, Astryx, Unslop, 21st, Hairline](https://www.instagram.com/p/Dg5mtnzqVb7/) | Already handled 13 Dec: hallmark, unslop, hairline installed; Astryx and 21st left out (React) | No change |
| Astryx (Meta, MIT, React + StyleX) | Design system, 90 to 150+ components | Still rejected: Sekai is Astro without React |
| [vgpu.sh](https://vgpu.sh/) | One WGSL shader for browser, PNG, MP4 and CI snapshot tests; WebGPU | Trial for one hero/room shader; WebGPU needs a fallback |
| [headroom](https://github.com/headroomlabs-ai/headroom), Apache-2.0 | Proxy that compresses tool output before it reaches the model | Hold: it sits between Claude and the API and ships a telemetry beacon; ask Siam |
| [TokenEconomizer](https://github.com/microsoft/TokenEconomizer), MIT | Learns repo facts, prunes unused tools, breaks failure loops; 18 to 31% lower cost on SWE-Bench | Trial candidate: it edits agent settings, so test on one repo first |
| [NullMotion](https://github.com/blixvip/NullMotion), MIT | Plays a finished motion ad over its HyperFrames drafts | For the Shorts studio, not Sekai |
| [Ratchet](https://github.com/itsthecsguy/ratchet) | Turns CLAUDE.md rules into hooks | Hold: needs Rust toolchain; licence not checked |
| [Qwen-SVG](https://www.instagram.com/reel/Dg2wT3oClfe/) | Images, animation and sound as one SVG | Reject for now: repo has no licence |
| [Freecomputeruse](https://www.instagram.com/reel/Dg-mPTYIszx/) | Records computer-use runs into reusable automations | Monitor |
| [archieauburn reel](https://www.instagram.com/reel/Dgyc_asowpL/) | Unnamed web effect driven by a small local LLM | Not identifiable from the caption |
| [techviz: fastest-growing repos](https://www.instagram.com/reel/Dg_gR7pzRDA/) | awesome-design-md, Stitch Skills, Blender Skills, ffmpeg-skill | awesome-design-md copies real brands: look only |
| [cindiezhu](https://www.instagram.com/p/DdrK2xeJY15/) | Check licence, maintenance and framework first, lift the smallest effect into a throwaway branch | Matches our install rule |
| [craftwork: design skills part 3](https://www.instagram.com/p/Df2lli9oZaQ/) | HyperFrames, Archify, pixelfx (we have these), Oil UI, auteur, UI Craft, Effective HTML | UI Craft (52 checks with a score) worth a look |
| Pixelcore, Ratchet, Make the film, Clara, Inkworks, Session Reels (text list, 14 Dec) | Only Ratchet looked up | Rest not researched yet |
| ui-ux-pro-max | Already installed 13 Dec (lookup only) | No change |
| [Boris Cherny: practical Claude Code tips (YouTube)](https://www.youtube.com/watch?v=M8HuXu_bOco) | Title and description read; video not watched | Watch with the watch skill if needed |

### Files

| File | What it is | Verdict |
|---|---|---|
| 16941.jpg | Screenshot about Anthropic's "Prompting 101" talk (structure, XML tags, examples, prefill, fewer hallucinations) | Goes to the instruction-engineering work |
| 16954.jpg | Screenshot of the GitHub repo icm-architect | Identified 2026-12-20 as RinDig/icm-architect; see batch above |
| Sanzo Wada colour PDF | Third-party 11-page sheet of Wada's combinations converted CMYK to HEX | The HEX values look far more saturated than Wada's muted printed colours (naive conversion). Use pairings as ideas only, re-tune by eye; don't publish the PDF |
