/*
 * PyType main app: pages, typing engine, scoring, statistics and settings.
 *
 *   data/levels.js   typing lessons (edit this to add words)
 *   data/codelab.js  Code Lab exercises
 *   js/lab.js        Code Lab and Playground
 *   js/store.js      saving progress
 *   js/stats.js      stars, badges, streaks, charts
 *   js/keyboard.js   on-screen keyboard and hands
 *   js/version.js    version number and What's new
 */
(() => {
  const $ = (id) => document.getElementById(id);

  // ---------------- rules ----------------
  const PASS_ACCURACY = 90;    // % needed to pass a lesson
  const SPRINT_SECONDS = 60;   // length of a sprint
  const ROUND_SIZE = { words: 20, lines: 4, snippets: 1 }; // items in a normal round
  const LENGTH = { short: 0.5, normal: 1, long: 2 };       // the "Round length" setting

  let progress = Store.load();
  const save = () => Store.save(progress);

  // ---------------- helpers ----------------
  const normItem = (it) => (Array.isArray(it) ? { text: it[0], info: it[1] || "", ar: it[2] || "" } : { ar: "", info: "", ...it });
  const trackLevels = (track) => LEVELS.filter((l) => l.track === track);
  const trackOf = (id) => TRACKS.find((t) => t.id === id);
  const starsOf = (id) => (progress.best[id] ? progress.best[id].stars || 0 : 0);
  const totalStars = () => LEVELS.reduce((s, l) => s + starsOf(l.id), 0);
  const keyName = (ch) => (ch === " " ? "space" : ch === "\n" ? "Enter" : ch === "\t" ? "Tab" : ch);
  const todaySeconds = () => progress.daySeconds[Stats.today()] || 0;
  const plural = (n, word) => `${n} ${word}${n === 1 ? "" : "s"}`;

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function fmtTime(sec) {
    sec = Math.max(0, Math.round(sec));
    return `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, "0")}`;
  }
  function fmtDuration(sec) {
    const m = Math.round(sec / 60);
    return m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${m % 60} min`;
  }
  function timeAgo(t) {
    const s = (Date.now() - t) / 1000;
    if (s < 60) return "just now";
    if (s < 3600) return `${Math.floor(s / 60)} min ago`;
    if (s < 86400) return `${Math.floor(s / 3600)} h ago`;
    const d = Math.floor(s / 86400);
    return d === 1 ? "yesterday" : `${d} days ago`;
  }
  const starHTML = (n) => [1, 2, 3].map((i) => `<span class="star ${i <= n ? "on" : ""}">★</span>`).join("");

  /** Make an element from an HTML template, then fill in text safely with fill(). */
  function el(html) {
    const t = document.createElement("template");
    t.innerHTML = html.trim();
    return t.content.firstElementChild;
  }
  function fill(root, map) {
    for (const [sel, text] of Object.entries(map)) {
      const node = root.querySelector(sel);
      if (node) node.textContent = text;
    }
    return root;
  }

  function levelName(id) {
    const l = LEVELS.find((x) => x.id === id);
    if (l) return l.name;
    if (id && id.startsWith("lab-")) {
      const ex = CODELAB.find((e) => "lab-" + e.id === id);
      return ex ? `Code Lab: ${ex.title}` : "Code Lab";
    }
    return { smart: "Smart Practice", mix: "Random Mix", custom: "Your Own Text", dict: "Dictionary words" }[id] || id;
  }

  // ---------------- special lessons ----------------
  function customLevel() {
    const items = progress.custom
      .split("\n")
      .map((l) => l.trimEnd())
      .filter((l) => l.trim())
      .map((l) => {
        const [text, info] = l.split(" :: ");
        return [text, info || ""];
      });
    return { id: "custom", name: "Your Own Text", type: "lines", targetWpm: 25, description: "Your lecture terms or code, one item per line.", items };
  }

  /** Smart Practice: a round full of the keys you miss or type slowly (like keybr). */
  function smartLevel() {
    const weak = Stats.weakKeys(progress.keys, 4).map((w) => w.ch);
    const pool = [];
    for (const lvl of LEVELS) {
      if (lvl.type === "snippets") continue;
      for (const raw of lvl.items) {
        const it = normItem(raw);
        const hits = weak.filter((c) => it.text.includes(c)).length;
        for (let i = 0; i < hits; i++) pool.push(raw); // more weak keys = more likely
      }
    }
    return {
      id: "smart", name: "Smart Practice", type: "words", targetWpm: 25, weak,
      description: weak.length ? `Focus keys: ${weak.map(keyName).join("  ")}` : "", items: pool,
    };
  }

  /** Random Mix: words from every lesson, shuffled together. */
  function mixLevel() {
    const items = LEVELS.filter((l) => l.type === "words").flatMap((l) => l.items);
    return { id: "mix", name: "Random Mix", type: "words", targetWpm: 24, description: "Words from every lesson, mixed together.", items };
  }

  // ---------------- dictionary entries (every word from the word lessons) ----------------
  const DICT = (() => {
    const seen = new Set();
    const list = [];
    for (const lvl of LEVELS.filter((l) => l.type === "words")) {
      for (const raw of lvl.items) {
        const it = normItem(raw);
        const key = it.text.toLowerCase();
        if (seen.has(key)) continue;
        seen.add(key);
        list.push({ text: it.text, en: it.info, ar: it.ar, track: lvl.track, lesson: lvl.name });
      }
    }
    // words that start with a letter first (A to Z), then symbols
    const isWord = (t) => /^[a-z_]/i.test(t);
    return list.sort((a, b) => (isWord(b.text) - isWord(a.text)) || a.text.localeCompare(b.text, "en", { sensitivity: "base" }));
  })();

  // =========================================================
  // APPEARANCE
  // =========================================================
  const darkQuery = matchMedia("(prefers-color-scheme: dark)");
  function applyAppearance() {
    const s = progress.settings;
    const root = document.documentElement;
    root.dataset.theme = s.theme === "system" ? (darkQuery.matches ? "dark" : "light") : s.theme;
    root.dataset.accent = s.accent;
    root.dataset.size = s.size;
    root.dataset.lang = s.lang;
    $("keyboard").hidden = !s.keyboard;
    $("hands").hidden = !s.hands;
  }
  darkQuery.addEventListener("change", applyAppearance);

  // =========================================================
  // NAVIGATION
  // =========================================================
  const VIEWS = ["home", "lessons", "lab", "play", "dict", "stats", "practice"];
  let view = "home";
  let returnTo = "lessons"; // where the Back button in practice goes

  function go(name, { fromHash = false } = {}) {
    if (!VIEWS.includes(name) || (name === "practice" && !state)) name = "home";
    if (state) stopTimer();
    if (name !== "practice") state = null;
    view = name;
    for (const v of VIEWS) $(v + "View").hidden = v !== name;
    for (const o of ["resultsOverlay"]) $(o).hidden = true;
    document.querySelectorAll(".nav-item").forEach((b) => b.classList.toggle("active", b.dataset.go === (name === "practice" ? returnTo : name)));
    if (name === "home") renderHome();
    if (name === "lessons") renderLessons();
    if (name === "lab") Lab.render();
    if (name === "dict") renderDict();
    if (name === "stats") renderStats();
    if (name === "play") setTimeout(() => $("playCode").focus(), 0);
    renderStreak();
    if (name !== "practice" && !fromHash && location.hash.slice(1) !== name) {
      history.pushState(null, "", "#" + name);
    }
    window.scrollTo(0, 0);
  }
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-go]");
    if (b) go(b.dataset.go);
  });
  window.addEventListener("popstate", () => go(location.hash.slice(1) || "home", { fromHash: true }));

  function renderStreak() {
    const s = Stats.streak(progress.days);
    $("streakPill").innerHTML = `<span class="flame">${s ? "🔥" : "✨"}</span><span></span>`;
    $("streakPill").lastChild.textContent = s ? `${plural(s, "day")} streak` : "Start a streak today";
    $("streakPill").classList.toggle("on", s > 0);
  }

  // =========================================================
  // HOME
  // =========================================================
  function recentAvg(n = 10) {
    const h = progress.history.slice(-n);
    if (!h.length) return null;
    return {
      wpm: Math.round(h.reduce((s, r) => s + r.wpm, 0) / h.length),
      acc: Math.round(h.reduce((s, r) => s + r.acc, 0) / h.length),
    };
  }

  function ringSVG(fraction) {
    const r = 34, c = 2 * Math.PI * r, f = Math.max(0, Math.min(1, fraction));
    return `<svg viewBox="0 0 84 84" class="ring-svg"><circle class="ring-bg" cx="42" cy="42" r="${r}"/>${f > 0 ? `<circle class="ring-fg" cx="42" cy="42" r="${r}" stroke-dasharray="${c * f} ${c}" transform="rotate(-90 42 42)"/>` : ""}</svg><span class="ring-num">${Math.round(f * 100)}%</span>`;
  }

  /** A grid of days, like GitHub's contribution graph. Colour = minutes vs. daily goal. */
  function renderCalendar(box, weeks) {
    const today = new Date();
    const start = new Date(today);
    start.setDate(start.getDate() - start.getDay() - (weeks - 1) * 7); // a Sunday
    const goal = progress.settings.goal * 60;
    const days = new Set(progress.days);
    let html = "";
    for (const d = new Date(start); d <= today; d.setDate(d.getDate() + 1)) {
      const key = Stats.today(d);
      const secs = progress.daySeconds[key] || (days.has(key) ? 30 : 0);
      const r = secs / goal;
      const lvl = !secs ? 0 : r >= 1 ? 4 : r >= 0.66 ? 3 : r >= 0.33 ? 2 : 1;
      const label = `${d.toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short" })}: ${secs ? fmtDuration(Math.max(60, secs)) : "no practice"}`;
      html += `<i class="c${lvl}${key === Stats.today() ? " today" : ""}" title="${label}"></i>`;
    }
    box.innerHTML = html;
  }

  function renderHome() {
    const now = new Date();
    $("homeDate").textContent = now.toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "long" });
    const name = progress.settings.name.trim();
    const hour = now.getHours();
    const hello = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
    $("homeGreeting").textContent = progress.rounds ? `${hello}${name ? ", " + name : ""}` : `Welcome to PyType${name ? ", " + name : ""}`;

    // daily goal
    const goal = progress.settings.goal * 60;
    const done = todaySeconds();
    $("goalRing").innerHTML = ringSVG(done / goal);
    $("goalText").textContent = done >= goal
      ? `Goal reached: ${fmtDuration(done)} today. Well done!`
      : `${fmtDuration(done)} of ${progress.settings.goal} min today. ${fmtDuration(goal - done)} to go.`;

    const streak = Stats.streak(progress.days);
    $("dashStreak").textContent = streak;
    $("dashStreakSub").textContent = streak === 1 ? "day in a row" : "days in a row";
    const avg = recentAvg();
    $("dashWpm").textContent = avg ? avg.wpm : "–";
    $("dashAcc").textContent = avg ? avg.acc + "%" : "–";

    // continue / start
    const card = $("continueCard");
    const last = LEVELS.find((l) => l.id === progress.lastLesson);
    const suggested = LEVELS.find((l) => !starsOf(l.id));
    if (!progress.rounds) {
      card.innerHTML = "";
      card.append(el(`<div><p class="eyebrow">New here? Start with the basics</p><h2>Home Row</h2>
        <p class="muted">Put your fingers on <kbd>A</kbd><kbd>S</kbd><kbd>D</kbd><kbd>F</kbd> and <kbd>J</kbd><kbd>K</kbd><kbd>L</kbd><kbd>;</kbd>. The keyboard on screen shows which finger to use. Already know the keyboard? Jump straight to Python.</p>
        <div class="row-btns"><button class="btn primary" data-start="homerow">Start Home Row</button><button class="btn" data-start="basics">Python Warm-up</button></div></div>`));
    } else {
      const lesson = last || suggested || LEVELS[0];
      const best = progress.best[lesson.id];
      card.innerHTML = "";
      const c = el(`<div><p class="eyebrow">Continue where you left off</p><h2></h2><p class="muted desc"></p>
        <p class="best"><span class="stars"></span> <span class="muted best-text"></span></p>
        <div class="row-btns"><button class="btn primary">Continue</button></div></div>`);
      fill(c, { "h2": lesson.name, ".desc": lesson.description, ".best-text": best ? `best ${best.wpm} WPM · ${best.acc}%` : "not passed yet" });
      c.querySelector(".stars").innerHTML = starHTML(starsOf(lesson.id));
      c.querySelector(".btn").dataset.start = lesson.id;
      if (suggested && suggested !== lesson) {
        const b = el(`<button class="btn"></button>`);
        b.textContent = `Next: ${suggested.name}`;
        b.dataset.start = suggested.id;
        c.querySelector(".row-btns").append(b);
      }
      card.append(c);
    }

    // word of the day: the same word all day, a new one tomorrow
    const dayNum = Math.floor(new Date(now.getFullYear(), now.getMonth(), now.getDate()) / 86400000);
    const w = DICT[(dayNum * 7919) % DICT.length];
    const wd = $("wordOfDay");
    wd.innerHTML = "";
    wd.append(fill(el(`<div><p class="eyebrow">Word of the day</p><code class="wotd-term"></code><p class="en"></p><p class="ar" dir="rtl" lang="ar"></p><p class="muted small from"></p></div>`),
      { ".wotd-term": w.text, ".en": w.en, ".ar": w.ar, ".from": `From the lesson "${w.lesson}"` }));

    // quick start
    const q = $("quickGrid");
    q.innerHTML = "";
    const smart = smartLevel();
    const smartReady = smart.weak.length > 0 && smart.items.length > 0;
    const nextEx = Lab.nextExercise();
    const quick = [
      { icon: "🧪", title: "Code Lab", text: nextEx ? `Next: ${nextEx.title}` : "All exercises done. Try them again!", go: () => Lab.open(nextEx || CODELAB[0]) },
      { icon: "▶", title: "Playground", text: "Write and run your own Python code.", go: () => go("play") },
      { icon: "🎯", title: "Smart Practice", text: smartReady ? `Drills your weakest keys: ${smart.weak.map(keyName).join(" ")}` : "Play a few rounds first, then this drills your weakest keys.", go: () => startLevel(smartLevel()), off: !smartReady },
      { icon: "🔀", title: "Random Mix", text: "Words from every lesson, mixed together.", go: () => startLevel(mixLevel()) },
      { icon: "✍", title: "Your Own Text", text: "Practise terms from your lectures.", go: openCustom },
    ];
    for (const item of quick) {
      const b = fill(el(`<button class="quick-card"><span class="q-icon"></span><b></b><small></small></button>`), { ".q-icon": item.icon, "b": item.title, "small": item.text });
      b.disabled = !!item.off;
      b.onclick = item.go;
      q.append(b);
    }

    renderCalendar($("homeCalendar"), 18);
    const activeDays = Object.keys(progress.daySeconds).length || progress.days.length;
    $("calendarNote").textContent = activeDays ? `You've practised on ${plural(activeDays, "day")}. Darker squares mean more practice.` : "Each square is a day. Practise to fill them in!";

    const recent = progress.history.slice(-5).reverse();
    $("recentList").innerHTML = recent.length ? "" : `<p class="empty">Your finished rounds will appear here.</p>`;
    for (const r of recent) {
      $("recentList").append(fill(el(`<div class="recent-row"><span class="r-name"></span><span class="r-num"></span><span class="muted r-when"></span></div>`),
        { ".r-name": levelName(r.level), ".r-num": `${r.wpm} WPM · ${r.acc}%`, ".r-when": timeAgo(r.t) }));
    }
  }
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-start]");
    if (!b) return;
    const lvl = LEVELS.find((l) => l.id === b.dataset.start);
    if (lvl) startLevel(lvl);
  });
  $("goalChange").onclick = () => openSettings();

  // =========================================================
  // LESSONS
  // =========================================================
  let trackFilter = "all";
  function renderLessons() {
    const chips = $("trackFilter");
    chips.innerHTML = "";
    for (const t of [{ id: "all", name: "All topics" }, ...TRACKS]) {
      const b = el(`<button class="chip"></button>`);
      b.textContent = t.name;
      b.classList.toggle("active", t.id === trackFilter);
      b.onclick = () => { trackFilter = t.id; renderLessons(); };
      chips.append(b);
    }
    document.querySelectorAll("#lessonsView .segmented button").forEach((b) => b.classList.toggle("active", b.dataset.mode === progress.mode));

    const query = $("lessonSearch").value.trim().toLowerCase();
    const matches = (l) => !query || [l.name, l.description, ...l.items.map((i) => normItem(i).text)].some((s) => s.toLowerCase().includes(query));
    const box = $("tracks");
    box.innerHTML = "";
    const typeLabel = { words: "Words", lines: "Lines of code", snippets: "Programs" };
    for (const track of TRACKS) {
      if (trackFilter !== "all" && trackFilter !== track.id) continue;
      const list = trackLevels(track.id).filter(matches);
      if (!list.length) continue;
      const all = trackLevels(track.id);
      const sec = fill(el(`<section class="track"><div class="track-head"><div><h2></h2><span class="ar" dir="rtl" lang="ar"></span></div><span class="muted track-meta"></span></div><p class="muted track-desc"></p><div class="lesson-grid"></div></section>`),
        { "h2": track.name, ".ar": track.ar, ".track-meta": `${all.filter((l) => starsOf(l.id)).length}/${all.length} passed · ${all.reduce((s, l) => s + starsOf(l.id), 0)}/${all.length * 3} stars`, ".track-desc": track.desc });
      const grid = sec.querySelector(".lesson-grid");
      for (const lvl of list) {
        const best = progress.best[lvl.id];
        grid.append(lessonCard({
          tag: `${all.indexOf(lvl) + 1} · ${typeLabel[lvl.type]}`, name: lvl.name, desc: lvl.description,
          foot: best ? `best ${best.wpm} WPM · ${best.acc}%` : `${lvl.items.length} items`,
          stars: starsOf(lvl.id), track: lvl.track, onClick: () => startLevel(lvl),
        }));
      }
      box.append(sec);
    }
    if (!box.children.length) box.innerHTML = `<p class="empty">No lessons match "${query.replace(/[<>&"]/g, "")}".</p>`;

    const extra = $("extraGrid");
    extra.innerHTML = "";
    const smart = smartLevel();
    const smartReady = smart.weak.length > 0 && smart.items.length > 0;
    extra.append(lessonCard({
      tag: "Adaptive", name: "Smart Practice", track: "extra",
      desc: smartReady ? `Drills the keys you find hardest right now: ${smart.weak.map(keyName).join(" ")}` : "Play a couple of rounds first. Then this drills the keys you miss most.",
      foot: progress.best.smart ? `best ${progress.best.smart.wpm} WPM` : "learns from your typing", off: !smartReady,
      onClick: () => startLevel(smartLevel()),
    }));
    extra.append(lessonCard({
      tag: "Shuffle", name: "Random Mix", track: "extra", desc: "Words from every lesson, mixed together.",
      foot: progress.best.mix ? `best ${progress.best.mix.wpm} WPM` : `${mixLevel().items.length} words`, onClick: () => startLevel(mixLevel()),
    }));
    extra.append(lessonCard({
      tag: "Custom", name: "Your Own Text", track: "extra", desc: "Practise terms from your lectures or your own code.",
      foot: progress.best.custom ? `best ${progress.best.custom.wpm} WPM` : "paste anything", onClick: openCustom,
    }));
  }

  function lessonCard({ tag, name, desc, foot, stars, track, off, onClick }) {
    const b = fill(el(`<button class="lesson-card t-${track}"><span class="card-top"><span class="tag"></span><span class="stars"></span></span><span class="l-name"></span><span class="l-desc"></span><span class="l-foot"></span></button>`),
      { ".tag": tag, ".l-name": name, ".l-desc": desc, ".l-foot": foot });
    if (stars != null) b.querySelector(".stars").innerHTML = starHTML(stars);
    b.disabled = !!off;
    b.addEventListener("click", onClick);
    return b;
  }
  $("lessonSearch").addEventListener("input", renderLessons);
  document.querySelectorAll("#lessonsView .segmented button").forEach((b) =>
    b.addEventListener("click", () => { progress.mode = b.dataset.mode; save(); renderLessons(); }));

  // =========================================================
  // DICTIONARY
  // =========================================================
  let dictFilter = "all";
  let dictShown = [];
  function renderDict() {
    const chips = $("dictFilter");
    chips.innerHTML = "";
    for (const t of [{ id: "all", name: "All" }, ...TRACKS]) {
      const b = el(`<button class="chip"></button>`);
      b.textContent = t.name;
      b.classList.toggle("active", t.id === dictFilter);
      b.onclick = () => { dictFilter = t.id; renderDict(); };
      chips.append(b);
    }
    const q = $("dictSearch").value.trim().toLowerCase();
    dictShown = DICT.filter((d) => (dictFilter === "all" || d.track === dictFilter)
      && (!q || d.text.toLowerCase().includes(q) || d.en.toLowerCase().includes(q) || d.ar.includes(q)));
    $("dictCount").textContent = `${plural(dictShown.length, "word")}`;
    $("dictPractise").disabled = !dictShown.length;
    const list = $("dictList");
    list.innerHTML = "";
    const frag = document.createDocumentFragment();
    for (const d of dictShown) {
      frag.append(fill(el(`<article class="dict-card"><div class="dict-top"><code></code><span class="tag"></span></div><p class="en"></p><p class="ar" dir="rtl" lang="ar"></p></article>`),
        { "code": d.text, ".tag": trackOf(d.track).name, ".en": d.en, ".ar": d.ar }));
    }
    list.append(frag);
  }
  $("dictSearch").addEventListener("input", renderDict);
  $("dictPractise").onclick = () => {
    if (!dictShown.length) return;
    startLevel({ id: "dict", name: "Dictionary words", type: "words", targetWpm: 22, description: `${plural(dictShown.length, "word")} from the Dictionary.`, items: dictShown.map((d) => [d.text, d.en, d.ar]) });
  };

  // =========================================================
  // CUSTOM TEXT
  // =========================================================
  function openCustom() {
    $("customText").value = progress.custom;
    $("customOverlay").hidden = false;
    $("customText").focus();
  }
  $("customCancel").onclick = () => ($("customOverlay").hidden = true);
  $("customStart").onclick = () => {
    progress.custom = $("customText").value;
    save();
    if (!customLevel().items.length) return $("customText").focus();
    $("customOverlay").hidden = true;
    startLevel(customLevel());
  };

  // =========================================================
  // BUILD A ROUND
  // =========================================================
  /** Pick random items and join them into one text, remembering where each item sits. */
  function buildText(level, sprint) {
    const items = level.items.map(normItem);
    if (level.lab) return { text: items[0].text, segments: [{ start: 0, end: items[0].text.length, item: items[0] }] };
    const sep = level.type === "words" ? " " : "\n";
    const mult = LENGTH[progress.settings.length] || 1;
    const roundSize = Math.max(1, Math.round((ROUND_SIZE[level.type] || 4) * (level.type === "snippets" ? Math.max(1, mult) : mult)));
    // A sprint needs more text than anyone can type in 60 seconds.
    const isEnough = (count, text) => (sprint ? text.length >= 2500 : count >= roundSize);
    let pool = shuffle(items);
    let text = "";
    const segments = [];
    let last = null;
    for (let count = 0; !isEnough(count, text); count++) {
      if (!pool.length) pool = shuffle(items); // reuse items once all have been used
      let item = pool.pop();
      if (last && item.text === last && pool.length) item = pool.pop(); // avoid the same word twice in a row
      last = item.text;
      if (text) text += level.type === "snippets" ? "\n\n" : sep;
      segments.push({ start: text.length, end: text.length + item.text.length, item });
      text += item.text;
    }
    return { text, segments };
  }

  let state = null;   // the current round
  let current = null; // the lesson being played

  function startLevel(level) {
    if (!level || !level.items.length) return;
    stopTimer(); // stop the previous round's timer before replacing it
    if (view !== "practice") returnTo = level.lab ? "lab" : view === "home" ? "home" : view;
    if (level.lab) returnTo = "lab";
    current = level;
    const sprint = progress.mode === "sprint" && !level.lab;
    const { text, segments } = buildText(level, sprint);

    state = {
      level, text, segments, sprint,
      pos: 0, started: false, finished: false, startTime: 0, elapsed: 0,
      keystrokes: 0, correct: 0, errors: 0, missed: {},
      errorAt: new Set(), segIndex: -1, timer: null,
      keys: {}, lastCorrect: 0, samples: [], sampleErr: [], errSince: 0,
    };

    go("practice");
    const track = trackOf(level.track);
    const idx = track ? trackLevels(level.track).indexOf(level) : -1;
    $("levelCrumb").textContent = level.lab ? `Code Lab · ${LAB_UNITS.find((u) => u.id === level.lab.unit).name}` : track ? `${track.name} · Lesson ${idx + 1}` : "Extra practice";
    $("levelLabel").textContent = level.name;
    $("levelDesc").textContent = level.lab ? "Type the code below. Then you'll guess what it prints." : level.description + (sprint ? " · 60-second sprint" : "");
    $("fileName").textContent = level.lab ? "main.py" : level.type === "words" ? `${level.id}.txt` : `${level.id}.py`;
    $("statTimeName").textContent = sprint ? "Left" : "Time";
    $("startHint").hidden = false;
    $("shortcuts").hidden = false;
    $("labPanel").hidden = true;
    $("labIntro").hidden = !level.lab;
    applyAppearance(); // shows the keyboard and hands again after a Code Lab result
    if (level.lab) Lab.prepare(level);

    renderText();
    updateCursor();
    updateStats();
    $("text").focus({ preventScroll: true });
  }

  // =========================================================
  // RENDER TEXT
  // =========================================================
  let spans = [];
  function renderText() {
    const box = $("text");
    box.innerHTML = "";
    spans = [];
    const frag = document.createDocumentFragment();
    for (const ch of state.text) {
      const s = document.createElement("span");
      s.className = "ch";
      if (ch === "\n") {
        s.textContent = "↵";
        s.classList.add("nl");
        frag.appendChild(s);
        frag.appendChild(document.createTextNode("\n"));
      } else {
        s.textContent = ch;
        frag.appendChild(s);
      }
      spans.push(s);
    }
    box.appendChild(frag);
    box.scrollTop = 0;
  }

  function updateCursor() {
    const prev = document.querySelector(".text .cur");
    if (prev) prev.classList.remove("cur", "err");
    if (state.pos < spans.length) {
      const s = spans[state.pos];
      s.classList.add("cur");
      // keep the cursor visible inside the scroll box
      const box = $("text");
      const top = s.offsetTop - box.offsetTop;
      if (top > box.scrollTop + box.clientHeight - 70 || top < box.scrollTop) box.scrollTop = Math.max(0, top - 60);
      Keyboard.highlight(state.text[state.pos]);
    } else {
      Keyboard.clear();
    }
    $("progressBar").style.width = state.sprint
      ? `${Math.min(100, (state.elapsed / SPRINT_SECONDS) * 100)}%`
      : `${(state.pos / state.text.length) * 100}%`;
    updateLearn();
  }

  function updateLearn() {
    const panel = $("learnPanel");
    panel.hidden = !progress.settings.learn || state.finished;
    if (panel.hidden) return;
    const idx = state.segments.findIndex((s) => state.pos >= s.start && state.pos <= s.end);
    if (idx === state.segIndex || idx === -1) return;
    state.segIndex = idx;
    const { item } = state.segments[idx];
    const firstLine = item.text.split("\n")[0];
    $("learnTerm").textContent = item.text.includes("\n") ? firstLine + " …" : item.text;
    $("learnInfo").textContent = item.info || "";
    $("learnAr").textContent = item.ar || "";
  }

  // =========================================================
  // TYPING
  // =========================================================
  function keyStat(ch) {
    return (state.keys[ch] = state.keys[ch] || { n: 0, miss: 0, ms: 0, timed: 0 });
  }

  function typeChar(ch, auto = false) {
    if (!state || state.finished) return;
    if (!state.started) startTimer();

    const expected = state.text[state.pos];
    state.keystrokes++;

    if (ch === expected) {
      state.correct++;
      const now = performance.now();
      const k = keyStat(expected);
      k.n++;
      // time since the previous correct key = how long this key took (ignore long pauses)
      if (!auto && state.lastCorrect && now - state.lastCorrect < 2500) {
        k.ms += now - state.lastCorrect;
        k.timed++;
      }
      state.lastCorrect = now;
      const s = spans[state.pos];
      s.classList.add("done");
      if (state.errorAt.has(state.pos)) s.classList.add("fixed");
      state.pos++;
      if (progress.settings.sound && !auto) Sound.click();
      if (ch === "\n" && progress.settings.indent) skipIndent();
      if (state.pos >= state.text.length) return finish();
    } else {
      state.errors++;
      state.errSince++;
      state.errorAt.add(state.pos);
      state.missed[expected] = (state.missed[expected] || 0) + 1;
      keyStat(expected).miss++;
      const s = spans[state.pos];
      s.classList.remove("err");
      void s.offsetWidth; // restart the shake animation
      s.classList.add("err");
      if (progress.settings.keyboard) Keyboard.flashWrong(ch);
      if (progress.settings.sound) Sound.error();
      updateStats();
      return;
    }
    updateCursor();
    updateStats();
  }

  /** After Enter: jump over the leading spaces of the next line. */
  function skipIndent() {
    while (state.text[state.pos] === " ") {
      spans[state.pos].classList.add("done");
      state.pos++;
    }
  }

  /** Tab types up to 4 spaces if spaces are expected. */
  function typeTab() {
    if (state.text[state.pos] !== " ") return typeChar("\t"); // counts as a mistake
    for (let i = 0; i < 4 && state.text[state.pos] === " "; i++) typeChar(" ", i > 0);
  }

  document.addEventListener("keydown", (e) => {
    // pop-up windows first
    if (!$("resultsOverlay").hidden) {
      if (e.key === "Enter") {
        e.preventDefault();
        const next = $("resNext");
        (next.hidden ? $("resRetry") : next).click();
      } else if (e.key === "Escape") {
        $("resRetry").click();
      }
      return;
    }
    for (const id of ["settingsOverlay", "newsOverlay", "shareOverlay", "customOverlay"]) {
      if (!$(id).hidden) {
        if (e.key === "Escape") closeOverlay(id);
        return;
      }
    }
    if (view !== "practice" || !state) return;
    if (Lab.handleKey(e)) return;
    if (state.finished) return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.target.closest && e.target.closest("input, textarea, select")) return;

    if (e.key === "Escape") { e.preventDefault(); return startLevel(current); }
    if (e.key === "Tab") { e.preventDefault(); return typeTab(); }
    if (e.key === "Enter") { e.preventDefault(); return typeChar("\n"); }
    if (e.key === "Backspace") { e.preventDefault(); return; } // the cursor never moves past a mistake
    if (e.key.length === 1) { e.preventDefault(); typeChar(e.key); }
  });
  $("practiceBack").onclick = () => go(returnTo);

  // =========================================================
  // TIMER & LIVE STATS
  // =========================================================
  function startTimer() {
    state.started = true;
    state.startTime = performance.now();
    $("startHint").hidden = true;
    const round = state;
    state.timer = setInterval(() => {
      if (state !== round) return clearInterval(round.timer); // safety: this round was replaced
      state.elapsed = (performance.now() - state.startTime) / 1000;
      sample();
      if (state.sprint && state.elapsed >= SPRINT_SECONDS) {
        state.elapsed = SPRINT_SECONDS;
        return finish();
      }
      updateStats();
      if (state.sprint) $("progressBar").style.width = `${(state.elapsed / SPRINT_SECONDS) * 100}%`;
    }, 200);
  }
  function stopTimer() {
    if (state && state.timer) clearInterval(state.timer);
  }

  /** Record WPM once per second for the results graph. */
  function sample() {
    while (state.samples.length < Math.floor(state.elapsed)) {
      state.samples.push(calc().wpm);
      state.sampleErr.push(state.errSince);
      state.errSince = 0;
    }
  }

  function calc() {
    const minutes = Math.max(state.elapsed, 1) / 60;
    // standard definition: one "word" = 5 characters
    const wpm = state.started ? Math.round(state.pos / 5 / minutes) : 0;
    const acc = state.keystrokes ? Math.round((state.correct / state.keystrokes) * 100) : 100;
    return { wpm, acc };
  }

  function updateStats() {
    if (state.started && !state.finished) state.elapsed = (performance.now() - state.startTime) / 1000;
    const { wpm, acc } = calc();
    $("statWpm").textContent = wpm;
    $("statAcc").textContent = acc + "%";
    $("statErr").textContent = state.errors;
    $("statTime").textContent = state.sprint ? fmtTime(SPRINT_SECONDS - state.elapsed) : fmtTime(state.elapsed);
  }

  // =========================================================
  // FINISH & RESULTS
  // =========================================================
  function nextLesson(level) {
    const i = LEVELS.indexOf(level);
    return i >= 0 ? LEVELS[i + 1] || null : null;
  }

  function finish() {
    stopTimer();
    if (!state.sprint) state.elapsed = (performance.now() - state.startTime) / 1000;
    sample();
    if (state.errSince) { state.samples.push(calc().wpm); state.sampleErr.push(state.errSince); }
    state.finished = true;
    Keyboard.clear();
    updateCursor();
    const { wpm, acc } = calc();
    const level = state.level;
    const target = level.targetWpm || 25;
    const stars = Stats.stars(wpm, acc, target, PASS_ACCURACY);

    // --- save everything ---
    if (!level.lab) {
      const prev = progress.best[level.id];
      if (!prev || stars > (prev.stars || 0) || (stars === (prev.stars || 0) && wpm > prev.wpm)) {
        progress.best[level.id] = { wpm, acc, stars };
      }
    }
    if (LEVELS.includes(level)) progress.lastLesson = level.id;
    for (const [ch, k] of Object.entries(state.keys)) {
      const g = (progress.keys[ch] = progress.keys[ch] || { n: 0, miss: 0, ms: 0, timed: 0 });
      g.n += k.n; g.miss += k.miss; g.ms += Math.round(k.ms); g.timed += k.timed;
    }
    progress.history.push({ t: Date.now(), level: level.id, wpm, acc });
    if (progress.history.length > 300) progress.history.shift();
    const today = Stats.today();
    if (!progress.days.includes(today)) progress.days.push(today);
    progress.daySeconds[today] = Math.min(86400, (progress.daySeconds[today] || 0) + Math.round(state.elapsed));
    progress.rounds++;
    progress.seconds += Math.round(state.elapsed);
    const newBadges = checkBadges({ wpm, acc, stars, level });
    save();
    renderStreak();

    if (level.lab) {
      for (const b of newBadges) toast(`New badge: ${b.name}`);
      return Lab.afterTyping(level, { wpm, acc, errors: state.errors });
    }

    // --- show results ---
    const nl = nextLesson(level);
    $("resStars").innerHTML = starHTML(stars);
    $("resultTitle").textContent = stars === 3 ? "Perfect run!" : stars ? "Lesson passed" : "Not quite yet";
    $("resultTitle").className = stars ? "pass" : "fail";
    const goalJustMet = newBadges.some((b) => b.id === "goal") || (todaySeconds() >= progress.settings.goal * 60 && todaySeconds() - state.elapsed < progress.settings.goal * 60);
    $("resultSub").textContent = !stars
      ? `You need ${PASS_ACCURACY}% accuracy to pass. Slow down a little and aim for accuracy first.`
      : goalJustMet ? `You reached your daily goal of ${progress.settings.goal} minutes!`
      : stars < 3 ? `For 3 stars: ${target}+ WPM with 97%+ accuracy.`
      : "Three stars. Brilliant typing!";
    $("resWpm").textContent = wpm;
    $("resAcc").textContent = acc + "%";
    $("resErr").textContent = state.errors;
    $("resTime").textContent = fmtTime(state.elapsed);

    const worst = Object.entries(state.missed).sort((a, b) => b[1] - a[1]).slice(0, 6);
    const missedEl = $("resMissed");
    missedEl.innerHTML = "";
    if (worst.length) {
      missedEl.append("Keys to practise: ");
      for (const [ch, n] of worst) {
        const k = document.createElement("kbd");
        k.textContent = keyName(ch);
        k.title = `missed ${n}×`;
        missedEl.appendChild(k);
      }
    } else {
      missedEl.textContent = "No mistakes at all!";
    }

    const badgeEl = $("resBadges");
    badgeEl.innerHTML = "";
    for (const b of newBadges) badgeEl.appendChild(badgeNode(b, true));

    $("resNext").hidden = !nl;
    $("resultsOverlay").hidden = false;
    if (progress.settings.sound && stars) Sound.win();

    const marks = state.sampleErr.map((e, i) => (e ? i : -1)).filter((i) => i >= 0);
    const chartBox = $("roundChart").parentElement;
    chartBox.hidden = state.samples.length < 2;
    if (state.samples.length >= 2) Stats.drawChart($("roundChart"), [{ values: state.samples, cls: "line-wpm", fill: true }], { marks });
    chartBox.nextElementSibling.hidden = chartBox.hidden;
  }

  /** Give a badge if it isn't earned yet. Returns the badge, or null. */
  function give(id) {
    if (progress.badges[id]) return null;
    progress.badges[id] = Date.now();
    return Stats.BADGES.find((b) => b.id === id) || null;
  }

  function checkBadges({ wpm, acc, stars, level }) {
    const earned = [];
    const check = (id, cond) => { if (cond) { const b = give(id); if (b) earned.push(b); } };
    const passedAll = (track) => trackLevels(track).every((l) => starsOf(l.id) > 0);
    const streak = Stats.streak(progress.days);
    check("first", true);
    check("perfect", acc === 100 && state.text.length >= 50);
    check("wpm30", stars && wpm >= 30);
    check("wpm50", stars && wpm >= 50);
    check("wpm70", stars && wpm >= 70);
    check("streak3", streak >= 3);
    check("streak7", streak >= 7);
    check("basics", passedAll("keyboard"));
    check("python", passedAll("python"));
    check("ai", passedAll("ai"));
    check("boss", level.id === "boss" && stars === 3);
    check("stars20", totalStars() >= 20);
    check("sprint", state.sprint);
    check("smart", level.id === "smart");
    check("mix", level.id === "mix");
    check("custom", level.id === "custom");
    check("goal", todaySeconds() >= progress.settings.goal * 60);
    check("rounds50", progress.rounds >= 50);
    return earned;
  }

  function badgeNode(b, earned) {
    const d = fill(el(`<div class="badge"><span class="badge-icon"></span><span class="badge-text"><b></b><small></small></span></div>`),
      { ".badge-icon": b.icon, "b": b.name, "small": b.desc });
    d.classList.toggle("earned", !!earned);
    return d;
  }

  $("resRetry").onclick = () => startLevel(current);
  $("resNext").onclick = () => startLevel(nextLesson(current));
  $("resMenu").onclick = () => go(returnTo === "home" ? "lessons" : returnTo);

  // =========================================================
  // STATISTICS
  // =========================================================
  let drawHistory = () => {};
  function renderStats() {
    const h = progress.history;
    const best = h.reduce((m, r) => Math.max(m, r.wpm), 0);
    const avg = recentAvg();
    const tiles = [
      [avg ? avg.wpm : "–", "average WPM (last 10)"],
      [best || "–", "best WPM"],
      [avg ? avg.acc + "%" : "–", "average accuracy"],
      [fmtDuration(todaySeconds()), "practised today"],
      [fmtDuration(progress.seconds), "practised in total"],
      [progress.rounds, "rounds"],
      [`${totalStars()}/${LEVELS.length * 3}`, "stars"],
      [`${Lab.doneCount()}/${CODELAB.length}`, "Code Lab exercises"],
    ];
    $("statTiles").innerHTML = "";
    for (const [v, l] of tiles) $("statTiles").append(fill(el(`<div class="tile"><b></b><span></span></div>`), { "b": String(v), "span": l }));

    const recent = h.slice(-40);
    $("historyEmpty").hidden = recent.length >= 2;
    $("historyChart").parentElement.hidden = recent.length < 2;
    drawHistory = () => {
      if (recent.length >= 2 && view === "stats") Stats.drawChart($("historyChart"), [
        { values: recent.map((r) => r.acc), cls: "line-acc" },
        { values: recent.map((r) => r.wpm), cls: "line-wpm", fill: true },
      ]);
    };
    drawHistory();

    renderCalendar($("statsCalendar"), 26);

    const tp = $("trackProgress");
    tp.innerHTML = "";
    const rows = TRACKS.map((t) => {
      const list = trackLevels(t.id);
      const stars = list.reduce((s, l) => s + starsOf(l.id), 0);
      return { name: t.name, value: stars / (list.length * 3), text: `${list.filter((l) => starsOf(l.id)).length}/${list.length} passed · ${stars}/${list.length * 3} ★` };
    });
    rows.push({ name: "Code Lab", value: Lab.doneCount() / CODELAB.length, text: `${Lab.doneCount()}/${CODELAB.length} exercises` });
    for (const r of rows) {
      const row = fill(el(`<div class="tp-row"><div class="tp-top"><b></b><span class="muted"></span></div><div class="meter"><i></i></div></div>`), { "b": r.name, ".muted": r.text });
      row.querySelector("i").style.width = `${Math.round(r.value * 100)}%`;
      tp.append(row);
    }

    // heatmap: red = often missed, green = accurate
    const keys = progress.keys;
    const stat = (ch) => {
      const lower = keys[ch], upper = /[a-z]/.test(ch) ? keys[ch.toUpperCase()] : null;
      const n = (lower ? lower.n : 0) + (upper ? upper.n : 0);
      const miss = (lower ? lower.miss : 0) + (upper ? upper.miss : 0);
      const ms = (lower ? lower.ms : 0) + (upper ? upper.ms : 0);
      const timed = (lower ? lower.timed : 0) + (upper ? upper.timed : 0);
      return n + miss ? { n, miss, rate: miss / (n + miss), ms: timed ? Math.round(ms / timed) : null } : null;
    };
    Keyboard.heatmap($("heatmap"),
      (ch) => {
        const s = stat(ch);
        if (!s) return null;
        const t = Math.min(1, s.rate * 8); // 12.5%+ misses = full red
        return `color-mix(in oklab, var(--heat-bad) ${Math.round(t * 100)}%, var(--heat-good))`;
      },
      (ch) => {
        const s = stat(ch);
        return s ? `${keyName(ch)}: ${Math.round((1 - s.rate) * 100)}% accurate${s.ms ? `, ${s.ms} ms per press` : ""}` : "";
      });

    const weak = Stats.weakKeys(progress.keys, 6);
    const wl = $("weakList");
    wl.innerHTML = weak.length ? "" : `<p class="empty">Play a few rounds and your trickiest keys show up here.</p>`;
    for (const w of weak) {
      const row = fill(el(`<div class="weak-row"><kbd></kbd><span class="bar"><i></i></span><span class="weak-num"></span></div>`),
        { "kbd": keyName(w.ch), ".weak-num": `${Math.round((1 - w.missRate) * 100)}% · ${Math.round(w.avgMs)} ms` });
      row.querySelector("i").style.width = `${Math.round(Math.min(1, w.score / 1.2) * 100)}%`;
      wl.append(row);
    }
    $("smartFromStats").disabled = !weak.length;

    const grid = $("badgeGrid");
    grid.innerHTML = "";
    for (const b of Stats.BADGES) grid.appendChild(badgeNode(b, !!progress.badges[b.id]));
    $("badgeCount").textContent = `${Object.keys(progress.badges).length}/${Stats.BADGES.length}`;
  }
  new ResizeObserver(() => drawHistory()).observe($("historyChart"));
  $("smartFromStats").onclick = () => startLevel(smartLevel());

  // =========================================================
  // SETTINGS
  // =========================================================
  function closeOverlay(id) {
    $(id).hidden = true;
    if (view === "practice" && state && !state.finished) $("text").focus({ preventScroll: true });
  }
  for (const id of ["settingsOverlay", "newsOverlay", "shareOverlay", "customOverlay"]) {
    $(id).addEventListener("mousedown", (e) => { if (e.target === $(id)) closeOverlay(id); });
  }

  function syncSettings() {
    const s = progress.settings;
    document.querySelectorAll("#settingsOverlay [data-setting]").forEach((group) => {
      group.querySelectorAll("button").forEach((b) => {
        const on = String(s[group.dataset.setting]) === b.dataset.value;
        b.classList.toggle("active", on);
        b.setAttribute("aria-pressed", on);
      });
    });
    for (const [id, key] of TOGGLES) $(id).checked = s[key];
    $("optName").value = s.name;
  }
  function openSettings() {
    syncSettings();
    $("settingsOverlay").hidden = false;
    $("settingsClose").focus();
  }
  $("settingsBtn").onclick = openSettings;
  $("settingsClose").onclick = () => closeOverlay("settingsOverlay");

  /** After a setting changes, redraw whatever page is showing. */
  function refresh() {
    applyAppearance();
    if (view === "home") renderHome();
    if (view === "stats") renderStats();
    if (view === "practice" && state && !state.finished) { state.segIndex = -1; updateCursor(); }
  }

  document.querySelectorAll("#settingsOverlay [data-setting]").forEach((group) => {
    group.addEventListener("click", (e) => {
      const b = e.target.closest("button");
      if (!b) return;
      const key = group.dataset.setting;
      progress.settings[key] = key === "goal" ? +b.dataset.value : b.dataset.value;
      save();
      syncSettings();
      refresh();
    });
  });
  const TOGGLES = [["optLearn", "learn"], ["optIndent", "indent"], ["optKeyboard", "keyboard"], ["optHands", "hands"], ["optSound", "sound"]];
  for (const [id, key] of TOGGLES) {
    $(id).addEventListener("change", () => {
      progress.settings[key] = $(id).checked;
      save();
      refresh();
    });
  }
  $("optName").addEventListener("input", () => {
    progress.settings.name = $("optName").value.slice(0, 40);
    save();
    if (view === "home") renderHome();
  });

  // Click once to arm, click again within 4 seconds to confirm
  let resetArmed = null;
  $("resetBtn").onclick = () => {
    const btn = $("resetBtn");
    if (!resetArmed) {
      btn.textContent = "Click again to delete all progress";
      resetArmed = setTimeout(() => { resetArmed = null; btn.textContent = "Reset all progress"; }, 4000);
      return;
    }
    clearTimeout(resetArmed);
    resetArmed = null;
    btn.textContent = "Reset all progress";
    const { custom, settings, mode, playCode, playInput, seenVersion, touchNoticeSeen } = progress;
    progress = { ...structuredClone(Store.DEFAULTS), custom, settings, mode, playCode, playInput, seenVersion, touchNoticeSeen };
    save();
    closeOverlay("settingsOverlay");
    go("home");
    toast("Progress reset");
  };

  // =========================================================
  // VERSION & WHAT'S NEW
  // =========================================================
  for (const id of ["versionTag", "footerVersion", "settingsVersion"]) $(id).textContent = "v" + APP_VERSION;
  function openNews() {
    const list = $("newsList");
    list.innerHTML = "";
    for (const r of CHANGELOG) {
      const sec = fill(el(`<section class="release"><div class="release-head"><span class="v-pill"></span><b></b><span class="muted"></span></div><ul></ul></section>`),
        { ".v-pill": "v" + r.version, "b": r.title, ".muted": new Date(r.date + "T12:00").toLocaleDateString(undefined, { day: "numeric", month: "long", year: "numeric" }) });
      if (r.version === APP_VERSION) sec.classList.add("latest");
      for (const c of r.changes) sec.querySelector("ul").append(fill(el("<li></li>"), { "li": c }));
      list.append(sec);
    }
    $("newsOverlay").hidden = false;
    progress.seenVersion = APP_VERSION;
    save();
  }
  $("newsClose").onclick = () => closeOverlay("newsOverlay");
  $("whatsNewLink").onclick = openNews;
  $("settingsWhatsNew").onclick = () => { closeOverlay("settingsOverlay"); openNews(); };

  // =========================================================
  // TOASTS (small messages in the corner)
  // =========================================================
  const toastBox = document.body.appendChild(el(`<div class="toasts" role="status" aria-live="polite"></div>`));
  function toast(text) {
    const t = fill(el(`<div class="toast"></div>`), { ".toast": text });
    t.textContent = text;
    toastBox.append(t);
    setTimeout(() => t.classList.add("out"), 2600);
    setTimeout(() => t.remove(), 3000);
  }

  // =========================================================
  // SHARING, INSTALLING & MOVING PROGRESS
  // =========================================================
  // The public address of the app. Change this if the GitHub repository moves.
  const PUBLIC_URL = "https://waleedibrahim888.github.io/pytype/";
  const shareUrl = () =>
    location.protocol === "https:" && location.hostname.endsWith("github.io") ? location.origin + location.pathname : PUBLIC_URL;

  /** Copy text; falls back to selecting it so the user can press Ctrl+C. */
  async function copyText(text, input) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      if (!input) return false;
      input.focus();
      input.select();
      try { return document.execCommand("copy"); } catch { return false; }
    }
  }

  $("shareBtn").onclick = () => {
    $("shareLink").value = shareUrl();
    $("shareMsg").textContent = "";
    $("shareOverlay").hidden = false;
    $("shareLink").select();
  };
  $("shareCopy").onclick = async () => {
    const ok = await copyText($("shareLink").value, $("shareLink"));
    $("shareMsg").textContent = ok ? "Link copied! Paste it in a chat or email." : "The link is selected: press Ctrl+C to copy it.";
  };
  $("shareClose").onclick = () => closeOverlay("shareOverlay");

  let installPrompt = null;
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    installPrompt = e;
    $("installBtn").hidden = false;
  });
  $("installBtn").onclick = async () => {
    if (!installPrompt) return;
    installPrompt.prompt();
    await installPrompt.userChoice;
    installPrompt = null;
    $("installBtn").hidden = true;
  };
  window.addEventListener("appinstalled", () => ($("installBtn").hidden = true));
  if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost")) {
    navigator.serviceWorker.register("sw.js").catch(() => { /* not allowed here: the app still works online */ });
  }

  const noKeyboard = matchMedia("(pointer: coarse)").matches && !matchMedia("(any-pointer: fine)").matches;
  if (noKeyboard && !progress.touchNoticeSeen) $("touchNotice").hidden = false;
  $("touchNoticeClose").onclick = () => {
    $("touchNotice").hidden = true;
    progress.touchNoticeSeen = true;
    save();
  };

  $("exportBtn").onclick = async () => {
    const code = Store.encode(progress);
    const box = $("exportBox");
    box.value = code;
    box.hidden = false;
    const ok = await copyText(code, box);
    $("exportMsg").textContent = ok ? "Copied! Paste it somewhere safe, like an email to yourself." : "Your code is selected below: press Ctrl+C to copy it.";
  };

  let importArmed = null;
  $("importBtn").onclick = () => {
    const msg = $("importMsg");
    let data;
    try {
      data = Store.decode($("importBox").value);
    } catch {
      msg.textContent = "That code doesn't look right. Copy the whole code, starting with PYTYPE1:";
      msg.className = "form-msg bad";
      return;
    }
    if (!importArmed) {
      msg.textContent = "This replaces the progress on this computer. Click Load progress again to confirm.";
      msg.className = "form-msg";
      importArmed = setTimeout(() => (importArmed = null), 6000);
      return;
    }
    clearTimeout(importArmed);
    importArmed = null;
    progress = { ...data, settings: progress.settings, playCode: progress.playCode, playInput: progress.playInput, touchNoticeSeen: progress.touchNoticeSeen, seenVersion: progress.seenVersion };
    save();
    renderStats();
    renderStreak();
    $("importBox").value = "";
    msg.textContent = `Progress loaded: ${plural(totalStars(), "star")} and ${plural(progress.rounds, "round")}.`;
    msg.className = "form-msg good";
  };

  // =========================================================
  // START
  // =========================================================
  Lab.init({
    progress: () => progress,
    save,
    go,
    startLevel,
    give,
    toast,
  });
  Keyboard.build($("keyboard"));
  Keyboard.buildHands($("hands"));
  applyAppearance();
  save(); // stores upgraded data in the new format
  go(location.hash.slice(1) || "home", { fromHash: true });
  // Show What's new once after an update (not to brand-new users)
  if (progress.seenVersion !== APP_VERSION) {
    if (progress.rounds > 0) openNews();
    else { progress.seenVersion = APP_VERSION; save(); }
  }
})();
