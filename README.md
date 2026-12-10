# PyType ⌨️🐍

A pastel touch-typing trainer where everything you type is a real tech or coding term: Python keywords, code and computer science vocabulary. It's inspired by the best typing sites:

- **Stars, badges and a hands guide**, like TypingClub
- **Per-key stats and adaptive practice of your weak keys**, like Keybr
- **A speed graph and progress history**, like Monkeytype
- **Real code with symbols and indentation**, like typing.io and SpeedCoder

**▶ Use it here: https://waleedibrahim888.github.io/pytype/**

## How to use it

Open the link above in any web browser (Chrome, Edge, Firefox, Safari). You can also download this folder and open `index.html`.

- Type the highlighted character. A wrong key turns pink, and you continue by pressing the right one.
- The **keyboard** lights up the next key, and the **hands** show which finger to use. Each finger has its own colour.
- **Pass** a level with 90% accuracy. Earn **3 stars** with 97% accuracy at the level's target speed.
- **Esc** restarts the round. **Enter** types a new line. **Tab** types an indent.
- **60-second sprint**: type as much as you can in one minute.
- **Smart Practice** builds rounds from the keys you miss or type slowly.
- **Your Own Text**: paste terms from your lectures or your own code. Write `term :: meaning` to add an explanation for Learn mode.
- **Stats** shows speed over time, a key heatmap, your weakest keys, streaks and badges.
- Open **Settings** to turn Learn mode, the keyboard, hands, auto-indent and sounds on or off.

Progress is saved in your browser (`localStorage`). The night theme switches on automatically when your device is in dark mode.

## Share it, install it, use it on another computer

- **Share:** click **Share** at the top to copy the link. Pasting it in WhatsApp, Discord or Teams shows a preview picture.
- **Install as an app:** in Chrome or Edge, click **Install app** at the top, or the install icon in the address bar. PyType gets its own window and icon, and it **works offline**.
- **Move your progress:** progress is saved per browser. On the **Stats** page, click **Copy my progress code**, send it to yourself, and paste it into PyType on the other computer.

## Levels

**Track 1: Touch Typing Basics**

| # | Level | Keys |
|---|-------|------|
| 1 | Home Row | A S D F, J K L ; |
| 2 | Top Row | + Q W E R T Y U I O P |
| 3 | Bottom Row | + Z X C V B N M , . / |
| 4 | Numbers & Shift | Capitals, digits, symbols |

**Track 2: Python & Tech**

| # | Level | What you type |
|---|-------|---------------|
| 1 | Python Warm-up | `def`, `for`, `len` |
| 2 | Keyword Cadet | All Python keywords |
| 3 | Built-in Explorer | `print()`, `enumerate()`, `.append()` |
| 4 | Symbol Surgeon | `==`, `**kwargs`, `a[::-1]`, `f"{x}"` |
| 5 | Tech Vocabulary | algorithm, recursion, polymorphism, API |
| 6 | One-liner Ninja | Full lines of real Python |
| 7 | Snippet Builder | Short functions and classes |
| 8 | Boss Level | Binary search, bubble sort, classes |

## Project structure

```
index.html             page layout (levels, practice, stats, pop-ups)
css/style.css          colour theme. All colours are variables at the top
data/levels.js         ALL the practice content. Edit this to add levels
js/app.js              typing engine, scoring, stats, sharing, saving progress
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

The `tests` folder has small programs that check PyType still works. For example, they check that every word has an explanation, that the Basics levels only use keys taught so far, and that stars are given correctly.

- **On GitHub:** they run by themselves after every change. Open the **Actions** tab to see a ✔ (all good) or ✖ (something broke).
- **On your computer:** install [Node.js](https://nodejs.org), open a terminal in this folder and run `npm test`.

If you add a new file to the app, also add it to the `FILES` list in `sw.js` and change `VERSION` there, so the offline copy stays up to date.

## Add your own level

Open `data/levels.js` and add an object to the `LEVELS` list:

```js
{
  id: "datastructs",
  track: "python",            // "basics" or "python"
  targetWpm: 25,              // speed needed for 3 stars
  name: "Data Structures",
  description: "Terms from my DSA module.",
  type: "words",              // "words", "lines" or "snippets"
  items: [
    ["heap", "A tree where each parent is smaller than its children."],
    ["trie", "A tree used to store strings by their prefixes."],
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
},
```

Save the file and refresh the browser.

## Change the colours

All colours are CSS variables at the top of `css/style.css`. For example, change `--lavender` or `--mint` to try a different pastel.

## Ideas to build next

- More languages (JavaScript, SQL, C)
- More tech vocabulary levels (networking, databases, AI)
- Typing games, such as falling words
