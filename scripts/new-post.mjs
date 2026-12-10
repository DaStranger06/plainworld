#!/usr/bin/env node
// Scaffold a new article: npm run new:news -- "Title here"   |   npm run new:basics -- "Title here"
import { writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { DIRS } from './lib.mjs';

const [kind, ...rest] = process.argv.slice(2);
const title = rest.join(' ').trim();
if (!['news', 'basics'].includes(kind) || !title) {
  console.error('Usage: node scripts/new-post.mjs <news|basics> "Title of the article"');
  process.exit(1);
}
const slug = title.toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 70).replace(/-$/, '');
const file = join(DIRS[kind], `${slug}.md`);
if (existsSync(file)) { console.error(`Already exists: ${file}`); process.exit(1); }
const now = new Date().toISOString().replace(/\.\d+Z$/, 'Z');
const q = JSON.stringify(title);

const news = `---
title: ${q}
description: "ONE OR TWO SENTENCES, 50-170 CHARACTERS, SAYING WHAT HAPPENED AND WHY IT MATTERS."
pubDate: ${now}
category: world # world | politics | economy | technology | gadgets | science | climate | health | culture | sport
tags: ["Tag one", "Tag two"]
region: Global
takeaways:
  - "Key point one, a full sentence with the most important fact."
  - "Key point two."
  - "Key point three."
sources:
  - title: "Headline of source article"
    publisher: "Publisher name"
    url: "https://example.com/article"
    date: ${now.slice(0, 10)}
  - title: "Headline of second, independent source"
    publisher: "Different publisher"
    url: "https://example.org/article"
    date: ${now.slice(0, 10)}
basics: [] # slugs of related guides in src/content/basics
draft: true
---

Opening paragraph: the news itself, with the one fact a reader anywhere needs first. No preview of the sections.

## NAME THE EVENT (e.g. "Elected on the second ballot")

## NAME THE CONSEQUENCE (e.g. "Nothing changes during a 60-day review")

## Background: NAME IT

## What to watch next
`;

const basics = `---
title: ${q}
description: "ONE OR TWO SENTENCES, 50-170 CHARACTERS, SAYING WHAT THE READER WILL BE ABLE TO DO OR UNDERSTAND."
pubDate: ${now.slice(0, 10)}
category: home-and-practical # tech-and-coding | money | health-and-safety | home-and-practical | science-and-nature | society-and-world
tags: ["Tag one"]
level: Beginner
timeToLearn: "15 minutes"
youWillLearn:
  - "First thing"
  - "Second thing"
  - "Third thing"
sources:
  - title: "Authoritative reference"
    publisher: "Publisher"
    url: "https://example.com/"
related: []
draft: true
---

Opening paragraph: what this is and what the reader will be able to do.

## The core idea

## Step by step

## Common mistakes

## Key words to remember
`;

writeFileSync(file, kind === 'news' ? news : basics);
console.log(`Created ${file}\nIt is marked draft: true. Remove that line when it is ready.`);
