---
title: "Git basics: save, undo and share your code"
seoTitle: "Git basics for beginners: commits, branches and undo"
illustration: git-branch
description: "Git keeps a history of every change to your project so you can undo mistakes, try ideas safely and work with others. Learn the core ideas and the eight commands you need."
gist:
  - "Git saves snapshots, so you can always go back."
  - "Commit small changes with clear messages."
  - "Branches let you try ideas without breaking the main work."
pubDate: 2026-12-08
category: tech-and-coding
tags: ["Coding", "Git", "Version control"]
level: Beginner
timeToLearn: "45 minutes"
youWillLearn:
  - "What version control is and why every developer uses it"
  - "The three places your files live in Git"
  - "The eight commands that cover daily use"
  - "How branches let you try ideas without breaking anything"
  - "The difference between Git and GitHub"
sources:
  - title: "Getting Started: What is Git?"
    publisher: "Pro Git book (git-scm.com)"
    url: "https://git-scm.com/book/en/v2/Getting-Started-What-is-Git%3F"
  - title: "Getting Started: About Version Control"
    publisher: "Pro Git book (git-scm.com)"
    url: "https://git-scm.com/book/en/v2/Getting-Started-About-Version-Control"
  - title: "Git Basics: Getting a Git Repository"
    publisher: "Pro Git book (git-scm.com)"
    url: "https://git-scm.com/book/en/v2/Git-Basics-Getting-a-Git-Repository"
related: ["start-coding-from-zero", "build-your-first-web-page"]
quiz:
  - q: "You have edited a file and want it in the next commit. What comes first?"
    options: ["git push", "git add", "git merge"]
    answer: 1
    why: "git add moves the change to the staging area. git commit then saves it in the history."
  - q: "You want to try a risky idea without touching your main project. What do you use?"
    options: ["A branch", "A second laptop", "git revert"]
    answer: 0
    why: "A branch is a separate line of work. Merge it if the idea is good, delete it if not."
  - q: "Two branches changed the same line in different ways. What does Git do?"
    options: ["It keeps the newest", "It deletes both", "It stops and asks you to choose"]
    answer: 2
    why: "This is a merge conflict. You pick the version you want, then stage and commit."
  - q: "What is GitHub?"
    options: ["The company that wrote Git", "A website that hosts Git projects", "Another name for Git"]
    answer: 1
    why: "Git is the tool on your computer. GitHub is one of several websites that store Git projects online."
recall:
  - q: "What is a commit?"
    a: "A snapshot of your tracked files, plus a short message explaining the change."
  - q: "Why use a branch?"
    a: "To try an idea on a separate line of work without breaking main; merge it if it works."
  - q: "How do you undo a commit that you have already shared?"
    a: "git revert, which adds a new commit that undoes it."
---

If you have ever saved files called `essay-final.doc`, `essay-final-2.doc` and `essay-REALLY-final.doc`, you already understand the problem Git solves. **Git** is a version control system: it records snapshots of your project over time, so you can see what changed, when and why, and go back to any earlier point.

Git was created in 2005 by Linus Torvalds to manage the Linux kernel. Today it is used by almost every software team in the world, and it works just as well for a one-person hobby project.

## The big idea: snapshots

Every time you tell Git to save, it takes a **commit**: a snapshot of all the tracked files, plus a short message you write explaining the change. Commits link together into a history. Because Git keeps every snapshot, nothing you commit is ever truly lost.

Git is also **distributed**. Every copy of a project, on your laptop or a colleague's, contains the full history. You can work offline and sync later.

## The three places your files live

This is the part that confuses beginners, so take it slowly. Git thinks of your work in three areas:

1. **Working directory**: the files as they are on your disk right now, including unsaved experiments.
2. **Staging area**: a waiting room where you put the changes you want in the next snapshot.
3. **Repository**: the permanent history of commits, stored in a hidden `.git` folder.

The daily rhythm is: edit files, **stage** the changes you are happy with, then **commit** them.

<img src="/diagrams/git-three-areas.svg" alt="Diagram: files move from your working folder to the staging area with git add, then into the repository with git commit" width="790" height="270" loading="lazy" decoding="async">

## The eight commands you need

Install Git from git-scm.com, open a terminal in your project folder and try these in order:

| Command | What it does |
|---|---|
| `git init` | Turns the current folder into a Git repository |
| `git status` | Shows what has changed and what is staged |
| `git add file.txt` | Stages a file (use `git add .` for everything) |
| `git commit -m "Add homepage"` | Saves a snapshot with a message |
| `git log --oneline` | Lists the history, newest first |
| `git diff` | Shows exactly which lines changed |
| `git switch -c new-idea` | Creates a branch and moves to it |
| `git merge new-idea` | Brings a branch's changes into the current one |

The first time you commit, Git will ask who you are. Set it once with `git config --global user.name "Your Name"` and `git config --global user.email "you@example.com"`.

## Writing good commit messages

A good message finishes the sentence "This commit will...". For example: "Fix broken link in footer" or "Add contact form". Small commits with clear messages make the history a useful diary instead of a mess.

## Branches: try ideas safely

A **branch** is a separate line of development. The main line is usually called `main`. When you want to try something, create a branch, work there and commit as often as you like. If the idea works, merge it into `main`. If it does not, switch back and delete the branch. Your main project was never touched.

Sometimes two branches change the same line differently. Git then stops and asks you to choose, which is called a **merge conflict**. Open the file, keep the version you want, remove the markers Git added, then stage and commit.

## Undoing things

- Changed a file and want the last committed version back: `git restore file.txt`.
- Staged something by mistake: `git restore --staged file.txt`.
- Want to undo a commit that is already shared: `git revert <commit-id>` creates a new commit that reverses it, which is safe for shared history.

Be careful with commands that rewrite history, such as `git reset --hard`. They can throw away uncommitted work.

## Git is not GitHub

**Git** is the tool on your computer. **GitHub**, GitLab and Bitbucket are websites that host Git repositories online so you can back them up, share them and collaborate. You connect your local repository to one with `git remote add origin <url>`, then send commits with `git push` and fetch others' work with `git pull`.

## Next steps

Make a practice repository today, even for a shopping list, and commit a few changes. The free *Pro Git* book at git-scm.com covers everything else, from rebasing to collaboration, in plain language.
