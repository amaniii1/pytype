/*
 * PyType main app: menus, typing engine, scoring, stats page and saved progress.
 * Content lives in data/levels.js. See also js/keyboard.js, js/stats.js, js/sound.js.
 */
(() => {
  const $ = (id) => document.getElementById(id);

  // ---------------- settings ----------------
  const PASS_ACCURACY = 90;    // % needed to pass a level
  const SPRINT_SECONDS = 60;   // length of a sprint
  const ROUND_SIZE = { words: 20, lines: 4, snippets: 1 }; // items per normal round
  const STORE_KEY = "pytype-progress-v1";
  const TRACKS = [
    { id: "basics", name: "Touch Typing Basics", desc: "Learn where every key is, row by row." },
    { id: "python", name: "Python & Tech", desc: "Keywords, symbols, vocabulary and real code." },
  ];
  LEVELS.forEach((l) => { l.track = l.track || "python"; });

  // ---------------- saved progress ----------------
  const DEFAULTS = {
    best: {},            // levelId -> { wpm, acc, stars }
    unlockAll: false,
    custom: "",
    keys: {},            // char -> { n: correct, miss, ms: total ms, timed: n timed }
    history: [],         // [{ t, level, wpm, acc }]
    days: [],            // ["2026-12-10", ...]
    badges: {},          // badgeId -> timestamp earned
    rounds: 0,
    seconds: 0,
    settings: { learn: true, indent: true, keyboard: true, hands: true, sound: false },
    mode: "round",
  };
  let progress = loadProgress();

  function loadProgress() {
    let saved = {};
    try { saved = JSON.parse(localStorage.getItem(STORE_KEY)) || {}; } catch { /* no storage */ }
    // upgrade data saved by the first version of PyType
    if (typeof saved.unlocked === "number") {
      if (saved.unlocked >= 8) saved.unlockAll = true;
      for (const b of Object.values(saved.best || {})) if (b.stars == null) b.stars = b.passed ? 1 : 0;
      delete saved.unlocked;
    }
    return { ...structuredClone(DEFAULTS), ...saved, settings: { ...DEFAULTS.settings, ...saved.settings } };
  }
  function saveProgress() {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(progress));
    } catch {
      /* storage blocked (e.g. private mode): the app still works, progress just isn't saved */
    }
  }

  // ---------------- helpers ----------------
  const normItem = (it) => (Array.isArray(it) ? { text: it[0], info: it[1] || "" } : it);
  const trackLevels = (track) => LEVELS.filter((l) => l.track === track);
  const starsOf = (id) => (progress.best[id] ? progress.best[id].stars || 0 : 0);
  const totalStars = () => LEVELS.reduce((s, l) => s + starsOf(l.id), 0);
  const keyName = (ch) => (ch === " " ? "space" : ch === "\n" ? "Enter" : ch === "\t" ? "Tab" : ch);

  function isUnlocked(level) {
    if (progress.unlockAll || !level.track) return true;
    const list = trackLevels(level.track);
    const i = list.indexOf(level);
    return i <= 0 || starsOf(list[i - 1].id) > 0;
  }

  function nextLevel(level) {
    const list = trackLevels(level.track);
    return list[list.indexOf(level) + 1] || null;
  }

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

  function starHTML(n) {
    return [1, 2, 3].map((i) => `<span class="star ${i <= n ? "on" : ""}">★</span>`).join("");
  }

  // ---------------- special levels ----------------
  function customLevel() {
    const items = progress.custom
      .split("\n")
      .map((l) => l.trimEnd())
      .filter((l) => l.trim())
      .map((l) => {
        const [text, info] = l.split(" :: ");
        return [text, info || ""];
      });
    return {
      id: "custom", name: "Your Own Text", type: "lines", targetWpm: 25,
      description: "Your lecture terms or code, one item per line.", items,
    };
  }

  /** Smart practice: like keybr, build a round full of the keys you miss or type slowly. */
  function smartLevel() {
    const weak = Stats.weakKeys(progress.keys, 4).map((w) => w.ch);
    const pool = [];
    for (const lvl of LEVELS) {
      if (!isUnlocked(lvl) || lvl.type === "snippets") continue;
      for (const raw of lvl.items) {
        const it = normItem(raw);
        const hits = weak.filter((c) => it.text.includes(c)).length;
        if (hits) for (let i = 0; i < hits; i++) pool.push(raw); // more weak keys = more likely
      }
    }
    return {
      id: "smart", name: "Smart Practice", type: "words", targetWpm: 25, weak,
      description: weak.length ? `Focus keys: ${weak.map(keyName).join("  ")}` : "",
      items: pool,
    };
  }

  // ---------------- state ----------------
  let state = null;     // the current round
  let current = null;   // the level being played (object)

  // =========================================================
  // VIEWS
  // =========================================================
  function showView(name) {
    if (state) stopTimer();
    if (name !== "practice") state = null;
    $("menuView").hidden = name !== "menu";
    $("practiceView").hidden = name !== "practice";
    $("statsView").hidden = name !== "stats";
    $("resultsOverlay").hidden = true;
    document.querySelectorAll(".tab").forEach((t) => t.classList.toggle("active", t.dataset.view === name));
    if (name === "menu") renderMenu();
    if (name === "stats") renderStats();
    renderStreak();
    window.scrollTo(0, 0);
  }
  document.querySelectorAll(".tab").forEach((t) => (t.onclick = () => showView(t.dataset.view)));
  $("homeBtn").onclick = () => showView("menu");

  function renderStreak() {
    const s = Stats.streak(progress.days);
    $("streakPill").textContent = s ? `${s}-day streak` : "Start a streak";
    $("streakPill").classList.toggle("on", s > 0);
  }

  // =========================================================
  // MENU
  // =========================================================
  function renderMenu() {
    const avg = recentAvg();
    $("heroStats").innerHTML = `
      <div><b>${totalStars()}<small>/${LEVELS.length * 3}</small></b><span>stars</span></div>
      <div><b>${avg ? avg.wpm : "–"}</b><span>avg WPM</span></div>
      <div><b>${avg ? avg.acc + "%" : "–"}</b><span>avg accuracy</span></div>`;

    const tracks = $("tracks");
    tracks.innerHTML = "";
    for (const track of TRACKS) {
      const list = trackLevels(track.id);
      const done = list.filter((l) => starsOf(l.id)).length;
      const head = document.createElement("div");
      head.className = "track-head";
      head.innerHTML = `<h2 class="track-title"></h2><span class="track-meta">${done}/${list.length} passed</span>`;
      head.querySelector("h2").textContent = track.name;
      const desc = document.createElement("p");
      desc.className = "track-desc";
      desc.textContent = track.desc;
      const grid = document.createElement("div");
      grid.className = `level-grid track-${track.id}`;
      list.forEach((lvl, i) => {
        const best = progress.best[lvl.id];
        grid.appendChild(card({
          tag: `Level ${i + 1}`, name: lvl.name, desc: lvl.description,
          foot: best ? `best ${best.wpm} wpm · ${best.acc}%` : "not played yet",
          stars: starsOf(lvl.id), locked: !isUnlocked(lvl),
          onClick: () => startLevel(lvl),
        }));
      });
      tracks.append(head, desc, grid);
    }

    const extra = $("extraGrid");
    extra.innerHTML = "";
    const smart = smartLevel();
    const smartReady = smart.weak.length > 0 && smart.items.length > 0;
    extra.appendChild(card({
      tag: "Adaptive", name: "Smart Practice", extra: "smart",
      desc: smartReady ? `Drills the keys you find hardest right now: ${smart.weak.map(keyName).join(" ")}`
        : "Play a couple of rounds first. Then this drills the keys you miss most.",
      foot: progress.best.smart ? `best ${progress.best.smart.wpm} wpm` : "learns from your typing",
      locked: !smartReady, lockText: "needs data",
      onClick: () => startLevel(smartLevel()),
    }));
    extra.appendChild(card({
      tag: "Custom", name: "Your Own Text", extra: "custom",
      desc: "Practise terms from your lectures or your own code.",
      foot: progress.best.custom ? `best ${progress.best.custom.wpm} wpm` : "paste anything",
      onClick: openCustom,
    }));

    document.querySelectorAll(".chip").forEach((c) =>
      c.classList.toggle("active", c.dataset.mode === progress.mode));
  }

  function card({ tag, name, desc, foot, stars, locked, lockText, extra, onClick }) {
    const b = document.createElement("button");
    b.className = "level-card" + (extra ? " " + extra : "") + (locked ? " locked" : "");
    b.disabled = !!locked;
    b.innerHTML = `
      <span class="card-top"><span class="level-tag"></span>${stars != null ? `<span class="stars">${starHTML(stars)}</span>` : ""}</span>
      <span class="level-name"></span>
      <span class="level-desc-sm"></span>
      <span class="level-foot"></span>`;
    b.querySelector(".level-tag").textContent = locked ? `${tag} · ${lockText || "locked"}` : tag;
    b.querySelector(".level-name").textContent = name;
    b.querySelector(".level-desc-sm").textContent = desc;
    b.querySelector(".level-foot").textContent = locked && !lockText ? "pass the level before to unlock" : foot;
    b.addEventListener("click", onClick);
    return b;
  }

  function recentAvg(n = 10) {
    const h = progress.history.slice(-n);
    if (!h.length) return null;
    return {
      wpm: Math.round(h.reduce((s, r) => s + r.wpm, 0) / h.length),
      acc: Math.round(h.reduce((s, r) => s + r.acc, 0) / h.length),
    };
  }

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
    saveProgress();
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
    const sep = level.type === "words" ? " " : "\n";
    const roundSize = ROUND_SIZE[level.type] || 4;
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

  function startLevel(level) {
    if (!level.items.length) return;
    stopTimer(); // stop the previous round's timer before replacing it
    current = level;
    const sprint = progress.mode === "sprint";
    const { text, segments } = buildText(level, sprint);

    state = {
      level, text, segments, sprint,
      pos: 0, started: false, finished: false, startTime: 0, elapsed: 0,
      keystrokes: 0, correct: 0, errors: 0, missed: {},
      errorAt: new Set(), segIndex: -1, timer: null,
      keys: {}, lastCorrect: 0, samples: [], sampleErr: [], errSince: 0,
    };

    showView("practice");
    const idx = trackLevels(level.track).indexOf(level);
    const trackName = TRACKS.find((t) => t.id === level.track);
    $("levelLabel").textContent = idx >= 0 ? `${trackName.name} · Level ${idx + 1}: ${level.name}` : level.name;
    $("levelDesc").textContent = level.description + (sprint ? " · 60-second sprint" : "");
    $("fileName").textContent = level.type === "snippets" ? `${level.id}.py` : `${level.id}.txt`;
    $("statTimeName").textContent = sprint ? "Left" : "Time";
    $("startHint").hidden = false;

    renderText();
    updateCursor();
    updateStats();
    $("text").focus();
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
      if (top > box.scrollTop + box.clientHeight - 70 || top < box.scrollTop) {
        box.scrollTop = Math.max(0, top - 60);
      }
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
    panel.hidden = !progress.settings.learn;
    if (!progress.settings.learn) return;
    const idx = state.segments.findIndex((s) => state.pos >= s.start && state.pos <= s.end);
    if (idx === state.segIndex || idx === -1) return;
    state.segIndex = idx;
    const { item } = state.segments[idx];
    const firstLine = item.text.split("\n")[0];
    $("learnTerm").textContent = item.text.includes("\n") ? firstLine + " …" : item.text;
    $("learnInfo").textContent = item.info || "";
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
    // results screen shortcuts
    if (!$("resultsOverlay").hidden) {
      if (e.key === "Enter") {
        e.preventDefault();
        const next = $("resNext");
        (next.hidden || next.disabled ? $("resRetry") : next).click();
      } else if (e.key === "Escape") {
        $("resRetry").click();
      }
      return;
    }
    if (!$("customOverlay").hidden) {
      if (e.key === "Escape") $("customOverlay").hidden = true;
      return;
    }
    if (!$("shareOverlay").hidden) {
      if (e.key === "Escape") $("shareOverlay").hidden = true;
      return;
    }
    if (!state || $("practiceView").hidden) return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.target.closest && e.target.closest("details, input, textarea")) {
      document.querySelector("details.settings").open = false;
    }

    if (e.key === "Escape") { e.preventDefault(); return startLevel(current); }
    if (e.key === "Tab") { e.preventDefault(); return typeTab(); }
    if (e.key === "Enter") { e.preventDefault(); return typeChar("\n"); }
    if (e.key === "Backspace") { e.preventDefault(); return; } // the cursor never moves past a mistake
    if (e.key.length === 1) { e.preventDefault(); typeChar(e.key); }
  });

  // =========================================================
  // TIMER & STATS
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
    $("statTime").textContent = state.sprint
      ? fmtTime(SPRINT_SECONDS - state.elapsed)
      : fmtTime(state.elapsed);
  }

  // =========================================================
  // FINISH & RESULTS
  // =========================================================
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
    const isTrackLevel = LEVELS.includes(level);
    const wasUnlocked = isTrackLevel && nextLevel(level) ? isUnlocked(nextLevel(level)) : true;

    // --- save everything ---
    const prev = progress.best[level.id];
    if (!prev || stars > (prev.stars || 0) || (stars === (prev.stars || 0) && wpm > prev.wpm)) {
      progress.best[level.id] = { wpm, acc, stars };
    }
    for (const [ch, k] of Object.entries(state.keys)) {
      const g = (progress.keys[ch] = progress.keys[ch] || { n: 0, miss: 0, ms: 0, timed: 0 });
      g.n += k.n; g.miss += k.miss; g.ms += Math.round(k.ms); g.timed += k.timed;
    }
    progress.history.push({ t: Date.now(), level: level.id, wpm, acc });
    if (progress.history.length > 300) progress.history.shift();
    if (!progress.days.includes(Stats.today())) progress.days.push(Stats.today());
    progress.rounds++;
    progress.seconds += Math.round(state.elapsed);
    const newBadges = checkBadges({ wpm, acc, stars, level });
    saveProgress();

    // --- show results ---
    const nl = isTrackLevel ? nextLevel(level) : null;
    const justUnlocked = nl && !wasUnlocked && isUnlocked(nl);
    $("resStars").innerHTML = starHTML(stars);
    $("resultTitle").textContent = stars === 3 ? "Perfect run!" : stars ? "Level passed" : "Not quite yet";
    $("resultTitle").className = stars ? "pass" : "fail";
    $("resultSub").textContent = !stars
      ? `You need ${PASS_ACCURACY}% accuracy to pass. Slow down a little and aim for accuracy first.`
      : justUnlocked ? `"${nl.name}" is now unlocked.`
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
    $("resNext").disabled = !nl || !isUnlocked(nl);
    $("resultsOverlay").hidden = false;
    if (progress.settings.sound && stars) Sound.win();

    const marks = state.sampleErr.map((e, i) => (e ? i : -1)).filter((i) => i >= 0);
    const chartBox = $("roundChart").parentElement;
    chartBox.hidden = state.samples.length < 2;
    if (state.samples.length >= 2) {
      Stats.drawChart($("roundChart"), [{ values: state.samples, cls: "line-wpm", fill: true }], { marks });
    }
    $("roundChart").parentElement.nextElementSibling.hidden = chartBox.hidden;
  }

  function checkBadges({ wpm, acc, stars, level }) {
    const has = (id) => progress.badges[id];
    const earned = [];
    const give = (id, cond) => { if (cond && !has(id)) { progress.badges[id] = Date.now(); earned.push(id); } };
    const passedAll = (track) => trackLevels(track).every((l) => starsOf(l.id) > 0);
    const streak = Stats.streak(progress.days);
    give("first", true);
    give("perfect", acc === 100 && state.text.length >= 50);
    give("wpm30", stars && wpm >= 30);
    give("wpm50", stars && wpm >= 50);
    give("wpm70", stars && wpm >= 70);
    give("streak3", streak >= 3);
    give("streak7", streak >= 7);
    give("basics", passedAll("basics"));
    give("python", passedAll("python"));
    give("boss", level.id === "boss" && stars === 3);
    give("stars20", totalStars() >= 20);
    give("sprint", state.sprint);
    give("smart", level.id === "smart");
    give("custom", level.id === "custom");
    give("rounds50", progress.rounds >= 50);
    return earned.map((id) => Stats.BADGES.find((b) => b.id === id));
  }

  function badgeNode(b, earned) {
    const d = document.createElement("div");
    d.className = "badge" + (earned ? " earned" : "");
    d.innerHTML = `<span class="badge-icon"></span><span class="badge-text"><b></b><small></small></span>`;
    d.querySelector(".badge-icon").textContent = b.icon;
    d.querySelector("b").textContent = b.name;
    d.querySelector("small").textContent = b.desc;
    return d;
  }

  $("resRetry").onclick = () => startLevel(current);
  $("resNext").onclick = () => startLevel(nextLevel(current));
  $("resMenu").onclick = () => showView("menu");

  // =========================================================
  // STATS PAGE
  // =========================================================
  function renderStats() {
    const h = progress.history;
    const best = h.reduce((m, r) => Math.max(m, r.wpm), 0);
    const avg = recentAvg();
    const tiles = [
      [avg ? avg.wpm : "–", "avg WPM (last 10)"],
      [best || "–", "best WPM"],
      [avg ? avg.acc + "%" : "–", "avg accuracy"],
      [progress.rounds, "rounds"],
      [fmtTime(progress.seconds), "time practised"],
      [Stats.streak(progress.days), "day streak"],
      [`${totalStars()}/${LEVELS.length * 3}`, "stars"],
    ];
    $("statTiles").innerHTML = tiles.map(([v, l]) => `<div class="tile"><b>${v}</b><span>${l}</span></div>`).join("");

    // history chart
    const recent = h.slice(-40);
    $("historyEmpty").hidden = recent.length >= 2;
    $("historyChart").parentElement.hidden = recent.length < 2;
    drawHistory = () => {
      if (recent.length >= 2) Stats.drawChart($("historyChart"), [
        { values: recent.map((r) => r.acc), cls: "line-acc" },
        { values: recent.map((r) => r.wpm), cls: "line-wpm", fill: true },
      ]);
    };
    drawHistory();

    // heatmap: pink = often missed, mint = accurate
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
        const t = Math.min(1, s.rate * 8); // 12.5%+ misses = full pink
        return `color-mix(in oklab, var(--heat-bad) ${Math.round(t * 100)}%, var(--heat-good))`;
      },
      (ch) => {
        const s = stat(ch);
        return s ? `${keyName(ch)}: ${Math.round((1 - s.rate) * 100)}% accurate${s.ms ? `, ${s.ms} ms per press` : ""}` : "";
      });

    // weak keys
    const weak = Stats.weakKeys(progress.keys, 6);
    $("weakList").innerHTML = weak.length
      ? weak.map((w) => `<div class="weak-row"><kbd></kbd><span class="bar"><i style="width:${Math.round(Math.min(1, w.score / 1.2) * 100)}%"></i></span><span class="weak-num">${Math.round((1 - w.missRate) * 100)}% · ${Math.round(w.avgMs)} ms</span></div>`).join("")
      : `<p class="empty">Play a few rounds and your trickiest keys show up here.</p>`;
    $("weakList").querySelectorAll("kbd").forEach((k, i) => (k.textContent = keyName(weak[i].ch)));
    $("smartFromStats").disabled = !weak.length;

    // badges
    const grid = $("badgeGrid");
    grid.innerHTML = "";
    for (const b of Stats.BADGES) grid.appendChild(badgeNode(b, !!progress.badges[b.id]));
    $("badgeCount").textContent = `${Object.keys(progress.badges).length}/${Stats.BADGES.length}`;
  }
  let drawHistory = () => {};
  const historyObserver = new ResizeObserver(() => drawHistory());
  historyObserver.observe($("historyChart"));
  $("smartFromStats").onclick = () => startLevel(smartLevel());

  // =========================================================
  // SETTINGS & MENU BUTTONS
  // =========================================================
  function applySettings() {
    $("keyboard").hidden = !progress.settings.keyboard;
    $("hands").hidden = !progress.settings.hands;
  }
  for (const [id, key] of [["optLearn", "learn"], ["optIndent", "indent"], ["optKeyboard", "keyboard"], ["optHands", "hands"], ["optSound", "sound"]]) {
    const el = $(id);
    el.checked = progress.settings[key];
    el.addEventListener("change", () => {
      progress.settings[key] = el.checked;
      saveProgress();
      applySettings();
      if (state && !state.finished) { state.segIndex = -1; updateCursor(); }
    });
  }
  // close the settings menu when clicking elsewhere
  document.addEventListener("click", (e) => {
    const d = document.querySelector("details.settings");
    if (d.open && !d.contains(e.target)) d.open = false;
  });

  document.querySelectorAll(".chip").forEach((chip) =>
    chip.addEventListener("click", () => {
      progress.mode = chip.dataset.mode;
      saveProgress();
      renderMenu();
    }));

  $("unlockAllBtn").onclick = () => {
    progress.unlockAll = true;
    saveProgress();
    renderMenu();
  };

  // Click once to arm, click again within 4 seconds to confirm
  let resetArmed = null;
  $("resetBtn").onclick = () => {
    const btn = $("resetBtn");
    if (!resetArmed) {
      btn.textContent = "Click again to reset all progress";
      resetArmed = setTimeout(() => { resetArmed = null; btn.textContent = "Reset progress"; }, 4000);
      return;
    }
    clearTimeout(resetArmed);
    resetArmed = null;
    btn.textContent = "Reset progress";
    const { custom, settings, mode } = progress;
    progress = { ...structuredClone(DEFAULTS), custom, settings, mode };
    saveProgress();
    renderMenu();
    renderStreak();
  };

  // =========================================================
  // SHARING, INSTALLING & MOVING PROGRESS
  // =========================================================
  // The public address of the app. Change this if you rename your GitHub repository.
  const PUBLIC_URL = "https://waleedibrahim888.github.io/pytype/";
  const shareUrl = () =>
    location.protocol === "https:" && location.hostname.endsWith("github.io")
      ? location.origin + location.pathname
      : PUBLIC_URL;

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

  // ----- share -----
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
  $("shareClose").onclick = () => ($("shareOverlay").hidden = true);

  // ----- install as an app (Chrome / Edge show this when the site is on https) -----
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

  // ----- phones and tablets without a keyboard -----
  const noKeyboard = matchMedia("(pointer: coarse)").matches && !matchMedia("(any-pointer: fine)").matches;
  if (noKeyboard && !progress.touchNoticeSeen) $("touchNotice").hidden = false;
  $("touchNoticeClose").onclick = () => {
    $("touchNotice").hidden = true;
    progress.touchNoticeSeen = true;
    saveProgress();
  };

  // ----- progress codes (move progress to another computer) -----
  const CODE_PREFIX = "PYTYPE1:";

  function encodeProgress() {
    const { settings, ...data } = progress; // settings stay on each computer
    const bytes = new TextEncoder().encode(JSON.stringify(data));
    let bin = "";
    bytes.forEach((b) => (bin += String.fromCharCode(b)));
    return CODE_PREFIX + btoa(bin);
  }

  /** Turn a code back into progress. Every value is checked, so a broken code can't harm the app. */
  function decodeProgress(code) {
    code = code.replace(/\s+/g, "");
    if (!code.startsWith(CODE_PREFIX)) throw new Error("not a PyType code");
    const bin = atob(code.slice(CODE_PREFIX.length));
    const raw = JSON.parse(new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0))));
    if (!raw || typeof raw !== "object") throw new Error("empty");
    const num = (v) => (Number.isFinite(+v) ? Math.max(0, Math.round(+v)) : 0);
    const obj = (v) => (v && typeof v === "object" && !Array.isArray(v) ? v : {});
    const clean = structuredClone(DEFAULTS);
    for (const [id, b] of Object.entries(obj(raw.best))) {
      clean.best[String(id)] = { wpm: num(b.wpm), acc: Math.min(100, num(b.acc)), stars: Math.min(3, num(b.stars)) };
    }
    for (const [ch, k] of Object.entries(obj(raw.keys))) {
      if (ch.length === 1) clean.keys[ch] = { n: num(k.n), miss: num(k.miss), ms: num(k.ms), timed: num(k.timed) };
    }
    clean.history = (Array.isArray(raw.history) ? raw.history : []).slice(-300).map((r) => ({
      t: num(r.t), level: String(r.level), wpm: num(r.wpm), acc: Math.min(100, num(r.acc)),
    }));
    clean.days = (Array.isArray(raw.days) ? raw.days : []).filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d));
    for (const b of Stats.BADGES) if (obj(raw.badges)[b.id]) clean.badges[b.id] = num(raw.badges[b.id]);
    clean.rounds = num(raw.rounds);
    clean.seconds = num(raw.seconds);
    clean.custom = typeof raw.custom === "string" ? raw.custom : "";
    clean.unlockAll = raw.unlockAll === true;
    clean.mode = raw.mode === "sprint" ? "sprint" : "round";
    return clean;
  }

  $("exportBtn").onclick = async () => {
    const code = encodeProgress();
    const box = $("exportBox");
    box.value = code;
    box.hidden = false;
    const ok = await copyText(code, box);
    $("exportMsg").textContent = ok
      ? "Copied! Paste it somewhere safe, like an email to yourself."
      : "Your code is selected below: press Ctrl+C to copy it.";
  };

  let importArmed = null;
  $("importBtn").onclick = () => {
    const msg = $("importMsg");
    let data;
    try {
      data = decodeProgress($("importBox").value);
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
    progress = { ...data, settings: progress.settings, touchNoticeSeen: progress.touchNoticeSeen };
    saveProgress();
    renderStats();
    renderStreak();
    $("importBox").value = "";
    const plural = (n, word) => `${n} ${word}${n === 1 ? "" : "s"}`;
    msg.textContent = `Progress loaded: ${plural(totalStars(), "star")} and ${plural(progress.rounds, "round")}.`;
    msg.className = "form-msg good";
  };

  // ---------------- start ----------------
  Keyboard.build($("keyboard"));
  Keyboard.buildHands($("hands"));
  applySettings();
  showView("menu");
})();
