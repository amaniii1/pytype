# PyType ⌨️🐍

A touch-typing trainer for Python code and tech terms. You practise typing by typing real keywords, symbols and programs. **Learn mode** explains each term as you type it.

## How to use it

Open `index.html` in any web browser (Chrome, Edge, Firefox, Safari). It needs no install and no internet.

- Type the highlighted character. A wrong key turns red, and you continue by pressing the right one.
- The **on-screen keyboard** lights up the next key. Each colour shows which finger to use.
- Reach **90% accuracy** to unlock the next level.
- **Esc** restarts the round. **Enter** types a new line. **Tab** types an indent.
- **60-second sprint** mode: type as much as you can in one minute.
- **Your Own Text**: paste terms from your lectures or your own code. Write `term :: meaning` to add an explanation for Learn mode.

Progress and best scores are saved in your browser (`localStorage`).

## Levels

| # | Level | What you type |
|---|-------|---------------|
| 1 | Home Row Hacker | Short lowercase words: `def`, `for`, `len` |
| 2 | Keyword Cadet | All Python keywords: `lambda`, `yield`, `nonlocal` |
| 3 | Built-in Explorer | `print()`, `enumerate()`, `.append()` |
| 4 | Symbol Surgeon | `==`, `**kwargs`, `a[::-1]`, `f"{x}"` |
| 5 | Tech Vocabulary | algorithm, recursion, polymorphism, API |
| 6 | One-liner Ninja | Full lines of real Python |
| 7 | Snippet Builder | Short functions and classes |
| 8 | Boss Level | Binary search, bubble sort, classes |

## Project structure

```
index.html        page layout (menu, practice screen, pop-ups)
css/style.css     colours and layout (change the theme at the top)
data/levels.js    ALL the practice content. Edit this to add levels
js/keyboard.js    the on-screen keyboard and finger colours
js/app.js         typing engine, stats, levels, saving progress
```

## Add your own level

Open `data/levels.js` and add an object to the `LEVELS` list:

```js
{
  id: "datastructs",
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

## Ideas to build next

- Sound effects for key presses
- A chart of WPM over time
- More languages (JavaScript, SQL, C)
- A dark/light theme switch
