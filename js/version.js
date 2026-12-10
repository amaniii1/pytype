/*
 * PyType version number and change history
 * ========================================
 * Every time you publish a new copy of the app, add a new entry at the TOP of
 * CHANGELOG and change APP_VERSION to match it. Also add it to CHANGELOG.md.
 *
 * Version numbers have three parts: MAJOR.MINOR.PATCH, for example 2.1.3
 *   MAJOR  a big change (new design, or old saved progress might not fit)
 *   MINOR  new features or new lessons
 *   PATCH  small fixes (a typo, a colour, a bug)
 */
const APP_VERSION = "2.0.1";

const CHANGELOG = [
  {
    version: "2.0.1",
    date: "2026-12-10",
    title: "New home on GitHub",
    changes: ["PyType moved to Amani's GitHub account. The new address is amaniii1.github.io/pytype."],
  },
  {
    version: "2.0.0",
    date: "2026-12-10",
    title: "A complete learning app",
    changes: [
      "New professional design with a sidebar, light and dark themes, and four accent colours.",
      "Home dashboard with a daily goal, practice calendar, streak and word of the day.",
      "Every lesson is open: practise in any order.",
      "Code Lab: 23 step-by-step exercises. Type the code, guess the output, then see the real result.",
      "Playground: write and run real Python in the browser.",
      "New AI & Machine Learning lessons, and all-Python typing lessons.",
      "Arabic explanations for every word, lesson and exercise.",
      "Python Dictionary page: search every term in English and Arabic.",
      "Settings for text size, round length, daily goal and your name.",
      "Version number and this What's new list.",
    ],
  },
  {
    version: "1.4.0",
    date: "2026-12-09",
    title: "Ready to share",
    changes: [
      "Share button with a link preview, and Install as an app (works offline).",
      "Progress codes to move your stars and stats to another computer.",
      "Automatic checks that run on GitHub after every change.",
    ],
  },
  {
    version: "1.3.0",
    date: "2026-12-09",
    title: "Cute pastel colours",
    changes: ["New pink pastel colour theme with polka dots, and a purple night theme."],
  },
  {
    version: "1.2.0",
    date: "2026-12-09",
    title: "Tech words only",
    changes: ["Every practice item is now a real tech or coding term."],
  },
  {
    version: "1.1.0",
    date: "2026-12-09",
    title: "Like the big typing sites",
    changes: [
      "Keyboard basics lessons, stars, badges, streaks and a stats page.",
      "Smart Practice for your weakest keys, speed charts and a key heatmap.",
    ],
  },
  {
    version: "1.0.0",
    date: "2026-12-09",
    title: "First version",
    changes: ["8 Python typing levels with live speed and accuracy."],
  },
];
