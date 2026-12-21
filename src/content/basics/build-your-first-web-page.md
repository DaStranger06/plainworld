---
title: "Build your first web page with HTML and CSS in an afternoon"
seoTitle: "Build your first web page with HTML and CSS"
illustration: code-window
description: "Make a real web page on your own computer using only a text editor and a browser. Learn what HTML and CSS do, write both, and see your page change as you go."
gist:
  - "You only need a text editor and a browser."
  - "HTML is what is on the page; CSS is how it looks."
  - "Save, refresh, see the change. Repeat."
pubDate: 2026-12-08
category: tech-and-coding
tags: ["Coding", "Web design", "HTML", "CSS"]
level: Beginner
timeToLearn: "1 to 2 hours"
youWillLearn:
  - "What HTML and CSS are and how a browser uses them"
  - "How to create and open a web page on your own computer"
  - "The ten HTML tags you will use most"
  - "How to add colour, fonts and spacing with CSS"
  - "Where to go next once your page works"
sources:
  - title: "Learn web development"
    publisher: "MDN Web Docs (Mozilla)"
    url: "https://developer.mozilla.org/en-US/docs/Learn"
  - title: "HTML: Creating the content"
    publisher: "MDN Web Docs (Mozilla)"
    url: "https://developer.mozilla.org/en-US/docs/Learn/Getting_started_with_the_web/HTML_basics"
  - title: "Learn web development (Web Education Community Group)"
    publisher: "W3C"
    url: "https://w3.org/community/webed/wiki/Main_Page"
related: ["start-coding-from-zero", "how-the-internet-works", "git-basics-for-beginners"]
recall:
  - q: "What is the difference between HTML and CSS?"
    a: "HTML is what is on the page; CSS is how it looks."
  - q: "Why name your first file index.html?"
    a: "Web servers open the file called index by default."
  - q: "Something looks wrong on your page. Name two things to check first."
    a: "Every opening tag has a closing tag, and every CSS declaration ends with a semicolon."
---

Every website you have ever visited is built on two simple languages. **HTML** says what is on the page: a heading, a paragraph, a picture, a link. **CSS** says how it looks: colours, fonts, spacing and layout. You can write both with tools you already have, and you do not need to install anything or pay for anything.

## What you need

- A plain text editor. Notepad on Windows or TextEdit on a Mac (switch it to plain text in Format, Make Plain Text) both work. A free code editor such as VS Code is nicer because it colours your code.
- A web browser, such as Chrome, Firefox, Safari or Edge.

That is it. The page lives on your computer, so nobody else can see it until you choose to publish it.

## Step 1: make a folder and a file

1. Create a folder called `my-site` on your desktop.
2. In your editor, create a new file and save it inside that folder as `index.html`. The name `index` is the one web servers open by default.
3. Paste in this starter code and save:

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>My first page</title>
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <h1>Hello, world</h1>
  <p>This is my first web page.</p>
</body>
</html>
```

4. Double-click `index.html`. It opens in your browser. You have made a web page.

## Step 2: understand what you wrote

HTML is made of **elements**. Most have an opening tag like `<p>` and a closing tag like `</p>`, with content in between. The `<head>` holds information about the page, such as its title in the browser tab. The `<body>` holds everything people actually see.

The tags you will use most:

| Tag | What it is for |
|---|---|
| `<h1>` to `<h3>` | Headings, from biggest to smaller |
| `<p>` | A paragraph |
| `<a href="...">` | A link to another page |
| `<img src="..." alt="...">` | An image, with a text description for people who cannot see it |
| `<ul>` and `<li>` | A bulleted list and its items |
| `<strong>` and `<em>` | Important and emphasised text |
| `<header>`, `<main>`, `<footer>` | The main areas of a page |

Try adding a list of three favourite things and a link to a site you like. Save, then refresh the browser to see the change.

## Step 3: add style with CSS

Create a second file in the same folder called `style.css`. The `<link>` line in your HTML already points to it. Paste this in:

```css
body {
  font-family: Georgia, serif;
  max-width: 40rem;
  margin: 2rem auto;
  padding: 0 1rem;
  line-height: 1.6;
  background: #fffaf0;
  color: #222;
}
h1 { color: #d9480f; }
a { color: #3b2bd0; }
```

Refresh. The page now has a readable column, a warm background and a coloured heading.

Each CSS **rule** has a **selector** (which elements to style, such as `h1`) and **declarations** inside curly brackets (what to change, such as `color: #d9480f;`). Change a value, save and refresh. Making small changes and checking the result is how professionals work too.

## Step 4: fix things when they break

Nothing breaks permanently. If something looks wrong:

- Check every opening tag has a closing tag.
- Check every CSS declaration ends with a semicolon.
- Right-click the page and choose **Inspect**. The browser's developer tools show the HTML and which CSS rules apply to each element. You can even edit them live to experiment.

## Step 5: put it online (when you are ready)

To share your page, you upload the folder to a web host. Several services host simple sites like this for free, for example GitHub Pages, Cloudflare Pages or Netlify. You will need an account, and the page becomes public, so only publish what you are happy for anyone to see.

## Where to go next

- Add a second page, `about.html`, and link the two together.
- Learn **Flexbox** and **Grid**, the two CSS tools for layout.
- Learn a little **JavaScript** to make pages interactive. Our [coding from zero guide](/basics/start-coding-from-zero/) is a good start.
- Use version control so you can undo mistakes. See [Git basics](/basics/git-basics-for-beginners/).

MDN Web Docs, run by Mozilla, has free, thorough tutorials for every step and is the reference most web developers use every day.
