---
name: animation-tools
description: "Choose a free animation, canvas, 3D, particle or GIF library for a web page, with its real page weight. Use before adding any such library."
---

# Animation tools

From Siam's list of 18 repos (2026-12-13). This picks the tool. `animate` and `choreograph` decide how the motion should feel.

## Order of choice

1. No library: CSS transitions and keyframes, View Transitions, `element.animate()`, plain canvas. Most motion on a reading site stops here.
2. One small library from the table, when step 1 gets long or fragile.
3. A heavy library only for a page that is about it, such as a game or a 3D scene.

## Approved

Sizes are minified and gzipped, measured with esbuild on 2026-12-13 for the import named. All are MIT.

| Need | Tool (npm) | Adds |
|---|---|---|
| A number that glides to its target, such as following the pointer | `ola` | 0.9 KB |
| One or two animations with playback control | `motion/mini` | 3 KB |
| Save a canvas as a GIF, in the page or in a script | `gifenc` | 4 KB |
| A sequence with many steps, stagger, SVG lines that draw themselves | `animejs` (timeline and stagger) | 19 KB |
| Hundreds of particles with forces | `proton-engine` | 17 KB |
| Layout, scroll and in-view effects together | `motion` | 33 KB |
| Playing a Lottie file we made ourselves | `lottie-web/build/player/lottie_light` | 48 KB |
| Many moving 2D vector shapes | `two.js` | 54 KB |
| A canvas where people drag, drop and edit things | `konva` | 60 KB |
| Real 3D | `three` | 130 KB or more |

## Rules

- One animation library per page. Do not mix `motion` and `animejs`.
- Over 20 KB: load it with `import()` only when the visitor reaches or taps that part, with a still picture in its place until then.
- Install from npm with a pinned version and bundle it. No CDN links.
- `prefers-reduced-motion`: show the finished state and move nothing. Pause canvas loops when the tab is hidden or the canvas is off screen.
- Lottie files from the web have their own licences. Use only ones we made.
- After adding one, check phone and desktop, and compare page weight before and after.

## Not for web pages

- **Shifty, TweenJS:** Anime.js covers both. TweenJS's repo has had no updates since 2023.
- **LUME:** still an alpha, and version 0.3.0-alpha.46 failed to build in our test.
- **Babylon.js:** a full 3D engine. Three.js is enough.
- **Motion Canvas, Manim, Remotion:** they make videos. Use `hyperframes` for video. Manim is worth another look for a maths-heavy video; Remotion has its own skill on Siam's PC.
- **Blender, Godot:** large desktop apps. Ask Siam before installing either.
