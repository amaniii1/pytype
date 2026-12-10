# PyType ⌨️🐍

**Learn Python and touch typing together.** PyType is a free learning app with typing lessons made of real Python and AI words, a Code Lab where you type a program and see what it prints, and a Playground that runs real Python in your browser. Every word and exercise is explained in **English and Arabic**.

Made by **Amani Waleed** · Version **2.0.0** (see [CHANGELOG.md](CHANGELOG.md))

**▶ Use it here: https://waleedibrahim888.github.io/pytype/**

## What's inside

| Page | What it does |
|------|--------------|
| **Home** | Daily goal ring, streak, practice calendar, word of the day, and "continue where you left off" |
| **Typing Lessons** | 16 lessons in 3 topics: Keyboard Basics, Python, and AI & Machine Learning. All lessons are open, so practise in any order |
| **Code Lab** | 23 step-by-step exercises: **read** the idea, **type** the code, **guess** what it prints, then **see** the real output and an explanation |
| **Playground** | Write and run real Python (it even supports `input()`, numpy, pandas and scikit-learn). Errors come with a plain-language explanation |
| **Dictionary** | Every word from the lessons, searchable in English or Arabic, with a button to practise the words you found |
| **Statistics** | Speed chart, practice calendar, progress per topic, key heatmap, weakest keys, badges, and the progress code |

**While typing:**
- Type the highlighted character. A wrong key turns red, and you continue by pressing the right one.
- The **keyboard** lights up the next key, and the **hands** show which finger to use.
- **Pass** a lesson with 90% accuracy. Earn **3 stars** with 97% accuracy at the lesson's target speed.
- **Esc** restarts. **Enter** types a new line. **Tab** types an indent.
- **Learn mode** explains each word as you type it.

**Settings:** your name, light/dark theme, 4 accent colours, text size, explanation language (English, Arabic or both), daily goal (5–30 minutes), round length, and typing helpers.

## Share it, install it, use it on another computer

- **Share:** click **Share** in the sidebar to copy the link. Pasting it in WhatsApp, Discord or Teams shows a preview picture.
- **Install as an app:** in Chrome or Edge, click **Install app** in the sidebar. PyType gets its own window and icon, and the typing lessons **work offline**. (The Playground needs the internet the first time, to download Python.)
- **Move your progress:** progress is saved per browser. On the **Statistics** page, click **Copy my progress code**, send it to yourself, and paste it into PyType on the other computer.

## Version numbers

Every published copy has a version number, shown in the sidebar, at the bottom of each page and in **Settings**. Click **What's new** to see what changed in each version.

Version numbers have three parts, **MAJOR.MINOR.PATCH** (for example `2.1.3`):

- **MAJOR**: a big change, like a new design
- **MINOR**: new features or new lessons
- **PATCH**: small fixes, like a typo or a colour

**When you publish a new version:**
1. Change `APP_VERSION` in `js/version.js`, and add an entry at the top of `CHANGELOG` in the same file.
2. Add the same entry at the top of `CHANGELOG.md`.
3. Save (commit) your changes. The offline copy updates automatically, because its name comes from the version number.

## Project structure

```
index.html             the page layout: sidebar, all pages and pop-ups
css/style.css          the look. All colours are variables at the top
data/levels.js         typing lessons. Edit this to add words or lessons
data/codelab.js        Code Lab exercises
js/version.js          version number and the What's new list
js/app.js              pages, typing engine, scoring, statistics, settings
js/lab.js              Code Lab and Playground
js/py-worker.js        runs Python in the background (using Pyodide)
js/store.js            saving progress and progress codes
js/keyboard.js         on-screen keyboard, hands guide and heatmap
js/stats.js            stars, badges, streaks, weak keys, charts
js/sound.js            key click sounds (made in code, no audio files)
manifest.webmanifest   app name, icons and colours for installing
sw.js                  service worker: makes PyType work offline
icons/                 app icons and the link preview picture (og.png)
tests/                 automatic checks (see below)
.github/workflows/     runs the checks on GitHub after every change
```

## Automatic checks (tests)

The `tests` folder has small programs that check PyType still works. For example, they check that every word has an English and Arabic explanation, that the keyboard lessons only use keys taught so far, and that stars are given correctly. They even **run every Code Lab exercise with real Python** to make sure the output shown in the app is exactly right.

- **On GitHub:** they run by themselves after every change. Open the **Actions** tab to see a ✔ (all good) or ✖ (something broke).
- **On your computer:** install [Node.js](https://nodejs.org) and Python, open a terminal in this folder and run `npm test`.

If you add a new file to the app, also add it to the `FILES` list in `sw.js`, so the offline copy includes it.

## Add your own lesson

Open `data/levels.js` and add an object to the `LEVELS` list:

```js
{
  id: "datastructs",          // a unique name; don't change it later
  track: "python",            // "keyboard", "python" or "ai"
  targetWpm: 25,              // speed needed for 3 stars
  name: "Data Structures",
  description: "Terms from my DSA module.",
  type: "words",              // "words", "lines" or "snippets"
  items: [
    // [what to type, English explanation, Arabic explanation]
    ["heap", "A tree where each parent is smaller than its children.", "شجرة يكون فيها كل أب أصغر من أبنائه."],
    ["stack", "Last in, first out: like a pile of plates.", "آخر من يدخل أول من يخرج، مثل كومة الأطباق."],
  ],
},
```

For multi-line code, use the `code` helper. It removes the extra indentation for you:

```js
{
  text: code`
    def hello():
        print("hi")
  `,
  info: "A tiny function.",
  ar: "دالة صغيرة.",
},
```

Save the file and refresh the browser. The new words also appear in the Dictionary.

## Add a Code Lab exercise

Open `data/codelab.js` and copy one of the exercises. The most important fields are `code` (what to type) and `output` (exactly what it prints). Run `npm test` to check the output is right: the test runs your code with real Python.

## Change the colours

All colours are CSS variables at the top of `css/style.css`. The four accent colours are in the `[data-accent=...]` lines just below.

## Ideas to build next

- More Code Lab units (classes and objects, files, recursion)
- A falling-words typing game
- Lessons for other languages (JavaScript, SQL, C)
- Charts in the Playground (matplotlib)
