---
title: "A brainless slime mould solves a classic route puzzle, and its pulse gives away the answer early"
seoTitle: "Slime mould solves travelling salesperson puzzle, study finds"
illustration: slime-mold
description: "Howard University researchers found that a slime mould's pulsing branches reveal which route it will pick in the travelling salesperson problem, long before it settles."
pubDate: 2026-12-12T21:15:00Z
category: curious
tags: ["Slime mould", "Physarum", "Biology", "Algorithms", "Travelling salesperson problem", "Biocomputing"]
region: Global
takeaways:
  - "A yellow slime mould, Physarum polycephalum, has no brain or nerve cells, yet it can find short routes in the travelling salesperson problem, a classic puzzle in computer science."
  - "A Howard University team found that the branches forming the final route pulse in step with each other, more slowly and more strongly than the rest."
  - "By halfway through each experiment, that rhythm predicted the route the slime mould kept in every one of 41 successful trials."
  - "The tests used only 4 to 8 cities, and the authors say the physical mechanism behind the pulsing is still an open question."
sources:
  - title: "Howard University researchers discover how slime molds solve complex optimization problems without a brain"
    publisher: "Howard University via EurekAlert!"
    url: "https://www.eurekalert.org/news-releases/1154738"
    date: 2026-12-11
  - title: "A Slime Mold's Pulse Shows Its Route Before the Run Is Over"
    publisher: "ALLATRA Media"
    url: "https://allatra.media/news/science-physarum-tsp-synchronization"
    date: 2026-12-12
  - title: "Howard University team shows slime mold predicts TSP optimal route"
    publisher: "Archyde"
    url: "https://www.archyde.com/howard-university-team-shows-slime-mold-predicts-tsp-optimal-route/"
    date: 2026-12-12
  - title: "Slime mold mimics Tokyo rail network (AAAS release on Tero et al., Science, 2010)"
    publisher: "ScienceDaily"
    url: "https://www.sciencedaily.com/releases/2010/01/100121141051.htm"
    date: 2010-01-21
basics: ["start-coding-from-zero", "read-a-scientific-study"]
---

A salesperson has to visit several cities once each and come home. What is the shortest round trip? This is the **travelling salesperson problem**, and it gets hard fast: every city you add multiplies the number of possible routes. Delivery firms and bus planners face versions of it every day.

A blob of yellow slime with no brain can find good answers to it. A new study shows how you can watch the slime "make up its mind".

## The slime mould in the experiment

*Physarum polycephalum* is a slime mould: a single cell that spreads as a network of tubes. It has no neurons at all. It moves food and fluid around by rhythmically squeezing its tubes, a pulse that repeats every one to two minutes.

In a well-known 2010 study, researchers in Japan put oat flakes on a wet surface where cities around Tokyo would be. The slime mould grew tubes between them that came close to the real Tokyo rail network in efficiency, reliability and cost, according to the AAAS release published by ScienceDaily.

## Light as a guide, a computer as the referee

The new work, published in *Science Advances* and announced on 11 December, comes from **Suyash Bajpai** and **Philip Kurian** of Howard University's Quantum Biology Laboratory in Washington, DC, with **Masashi Aono** of Amoeba Energy in Tokyo.

They placed the slime mould in a star-shaped chip with lanes for it to grow into, where the lanes it occupied could be read as a route between the cities. A projector shone patterns of light on the lanes, which made the slime mould pull back or extend its branches. A modified **Hopfield network**, a simple type of artificial neural network, decided which lanes to light, updating the pattern every few seconds. Over time the slime mould settled into a set of lanes that made up a complete route.

The puzzles had 4 to 8 cities. ALLATRA Media reported 41 trials that reached a valid answer.

## The winning branches pulse together

The team tracked how each branch of the slime mould pulsed. According to Howard University's release:

- Branches that ended up forming the final route **pulsed in sync** with each other more closely than the other branches did.
- Their rhythm shifted to **lower frequencies**, and they carried more power at those slow frequencies.
- By the midpoint of the period when the lights were still being adjusted, the synchronisation signal **predicted the final route in every experiment**.
- More synchrony and more slow-frequency power went with routes closer to the shortest possible one.
- As the number of cities grew, the shift in frequency grew in step, and the extra power grew faster still, roughly with the square of the number of cities.

In plain terms, the slime mould's choice shows up in its rhythm well before you can see it in its shape.

## What it does and does not show

Analysis: the result does not mean slime moulds will replace computers for logistics. Eight cities is a small puzzle that an ordinary laptop solves instantly, and the authors have not shown how the method scales. The authors also say they do not yet know the physical mechanism. They point to an old physics idea, linked to the physicist Herbert Fröhlich, in which energy gathers in slow vibrations, but Howard's release describes the link as "reminiscent", not proven.

The interest is in how a single cell without a brain can solve a problem we usually hand to algorithms. Toshiyuki Nakagaki of Hokkaido University, who was not involved, called the work a milestone in slime mould research, according to Archyde's report on the study.

If you have never written a program, the puzzle is a good way into how computers search for answers. Our guide to [starting coding from zero](/basics/start-coding-from-zero/) is a gentle first step, and our guide to [reading a scientific study](/basics/read-a-scientific-study/) helps you judge claims like these.

## What to watch next

The team wants to test bigger puzzles and work out what drives the synchronised pulsing. Other groups may try to use the rhythm as an early read-out in "biocomputing", where living cells do part of a calculation.
