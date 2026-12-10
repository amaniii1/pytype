/*
 * PyType main app: level menu, typing engine, stats and saved progress.
 * Content lives in data/levels.js. The keyboard lives in js/keyboard.js.
 */
(() => {
  const $ = (id) => document.getElementById(id);

  // ---------------- settings ----------------
  const PASS_ACCURACY = 90;    // % needed to unlock the next level
  const SPRINT_SECONDS = 60;   // length of a sprint
  const ROUND_SIZE = { words: 20, lines: 4, snippets: 1 }; // items per normal round
  const STORE_KEY = "pytype-progress-v1";

  // ---------------- saved progress ----------------
  const DEFAULTS = {
    unlocked: 1, best: {}, custom: "",
    settings: { learn: true, indent: true, keyboard: true }, mode: "round",
  };
  let progress = loadProgress();

  function loadProgress() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORE_KEY)) || {};
      return { ...DEFAULTS, ...saved, settings: { ...DEFAULTS.settings, ...saved.settings } };
    } catch {
      return structuredClone(DEFAULTS);
    }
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
      id: "custom", name: "Your Own Text", type: "lines",
      description: "Your lecture terms or code, one item per line.", items,
    };
  }

  // ---------------- state ----------------
  let state = null;   // the current round
  let levelIndex = 0; // index in LEVELS, or -1 for custom

  // =========================================================
  // MENU
  // =========================================================
  function showMenu() {
    stopTimer();
    state = null;
    $("practiceView").hidden = true;
    $("resultsOverlay").hidden = true;
    $("menuView").hidden = false;
    renderMenu();
  }

  function renderMenu() {
    const grid = $("levelGrid");
    grid.innerHTML = "";
    LEVELS.forEach((lvl, i) => {
      const locked = i + 1 > progress.unlocked;
      const best = progress.best[lvl.id];
      grid.appendChild(card({
        num: `level_${i + 1}`, name: lvl.name, desc: lvl.description, best, locked,
        onClick: () => startLevel(i),
      }));
    });
    grid.appendChild(card({
      num: "custom", name: "Your Own Text", desc: "Practise terms from your lectures or your own code.",
      best: progress.best.custom, locked: false, extra: "custom",
      onClick: openCustom,
    }));
    document.querySelectorAll(".chip").forEach((c) =>
      c.classList.toggle("active", c.dataset.mode === progress.mode));
  }

  function card({ num, name, desc, best, locked, extra, onClick }) {
    const b = document.createElement("button");
    b.className = "level-card" + (extra ? " " + extra : "");
    b.disabled = locked;
    b.innerHTML = `
      <span class="level-num">${locked ? "🔒 " : ""}${num}</span>
      <span class="level-name"></span>
      <span class="level-desc-sm"></span>
      <span class="level-best ${best ? "" : "none"}">${
        best ? `best: ${best.wpm} wpm · ${best.acc}%` : locked ? "locked" : "not played yet"}</span>`;
    b.querySelector(".level-name").textContent = name;
    b.querySelector(".level-desc-sm").textContent = desc;
    b.addEventListener("click", onClick);
    return b;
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
    startLevel(-1);
  };

  // =========================================================
  // BUILD A ROUND
  // =========================================================
  function currentLevel() {
    return levelIndex === -1 ? customLevel() : LEVELS[levelIndex];
  }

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
    for (let count = 0; !isEnough(count, text); count++) {
      if (!pool.length) pool = shuffle(items); // reuse items once all have been used
      const item = pool.pop();
      if (text) text += level.type === "snippets" ? "\n\n" : sep;
      segments.push({ start: text.length, end: text.length + item.text.length, item });
      text += item.text;
    }
    return { text, segments };
  }

  function startLevel(i) {
    levelIndex = i;
    const level = currentLevel();
    if (!level.items.length) return;
    const sprint = progress.mode === "sprint";
    const { text, segments } = buildText(level, sprint);

    state = {
      level, text, segments, sprint,
      pos: 0, started: false, finished: false, startTime: 0, elapsed: 0,
      keystrokes: 0, correct: 0, errors: 0, missed: {},
      errorAt: new Set(), segIndex: -1, timer: null,
    };

    $("menuView").hidden = true;
    $("resultsOverlay").hidden = true;
    $("practiceView").hidden = false;
    $("levelLabel").textContent = i === -1 ? "custom" : `level_${i + 1}: ${level.name}`;
    $("levelDesc").textContent = level.description + (sprint ? " · 60-second sprint" : "");
    $("fileName").textContent = i === -1 ? "my_notes.py" : `${level.id}.py`;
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
      if (progress.settings.keyboard) Keyboard.highlight(state.text[state.pos]);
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
  function typeChar(ch) {
    if (!state || state.finished) return;
    if (!state.started) startTimer();

    const expected = state.text[state.pos];
    state.keystrokes++;

    if (ch === expected) {
      state.correct++;
      const s = spans[state.pos];
      s.classList.add("done");
      if (state.errorAt.has(state.pos)) s.classList.add("fixed");
      state.pos++;
      if (ch === "\n" && progress.settings.indent) skipIndent();
      if (state.pos >= state.text.length) return finish();
    } else {
      state.errors++;
      state.errorAt.add(state.pos);
      state.missed[expected] = (state.missed[expected] || 0) + 1;
      const s = spans[state.pos];
      s.classList.remove("err");
      void s.offsetWidth; // restart the shake animation
      s.classList.add("err");
      if (progress.settings.keyboard) Keyboard.flashWrong(ch);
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
    for (let i = 0; i < 4 && state.text[state.pos] === " "; i++) typeChar(" ");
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
    if (!state || $("practiceView").hidden) return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;

    if (e.key === "Escape") { e.preventDefault(); return startLevel(levelIndex); }
    if (e.key === "Tab") { e.preventDefault(); return typeTab(); }
    if (e.key === "Enter") { e.preventDefault(); return typeChar("\n"); }
    if (e.key === "Backspace") { e.preventDefault(); return; } // the cursor never moves past a mistake, so there's nothing to delete
    if (e.key.length === 1) { e.preventDefault(); typeChar(e.key); }
  });

  // =========================================================
  // TIMER & STATS
  // =========================================================
  function startTimer() {
    state.started = true;
    state.startTime = performance.now();
    $("startHint").hidden = true;
    state.timer = setInterval(() => {
      state.elapsed = (performance.now() - state.startTime) / 1000;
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

  function calc() {
    const minutes = Math.max(state.elapsed, 1) / 60;
    // standard definition: one "word" = 5 characters
    const wpm = state.started ? Math.round(state.pos / 5 / minutes) : 0;
    const acc = state.keystrokes ? Math.round((state.correct / state.keystrokes) * 100) : 100;
    return { wpm, acc };
  }

  function updateStats() {
    if (state.started) state.elapsed = (performance.now() - state.startTime) / 1000;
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
    state.finished = true;
    Keyboard.clear();
    updateCursor();
    const { wpm, acc } = calc();
    const passed = acc >= PASS_ACCURACY;
    const id = state.level.id;

    // save best score (best WPM among passing runs, else best accuracy)
    const prev = progress.best[id];
    if (!prev || (passed && (wpm > prev.wpm || !prev.passed)) || (!prev.passed && acc > prev.acc)) {
      progress.best[id] = { wpm, acc, passed };
    }
    let unlockedNew = false;
    if (passed && levelIndex >= 0 && levelIndex + 2 > progress.unlocked && levelIndex + 1 < LEVELS.length) {
      progress.unlocked = levelIndex + 2;
      unlockedNew = true;
    }
    saveProgress();

    $("resultTitle").innerHTML = passed
      ? `<span class="pass">✓ Level passed</span>`
      : `<span class="fail">✗ Not quite</span>`;
    $("resultSub").textContent = passed
      ? unlockedNew ? `Nice! "${LEVELS[levelIndex + 1].name}" is now unlocked.` : "Great work. Can you go faster?"
      : `You need ${PASS_ACCURACY}% accuracy to pass. Slow down and aim for accuracy first.`;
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
        k.textContent = ch === " " ? "space" : ch === "\n" ? "Enter" : ch;
        k.title = `missed ${n}×`;
        missedEl.appendChild(k);
      }
    } else {
      missedEl.textContent = "Perfect, no mistakes! 🎯";
    }

    const hasNext = levelIndex >= 0 && levelIndex + 1 < LEVELS.length;
    $("resNext").hidden = !hasNext;
    $("resNext").disabled = !hasNext || levelIndex + 2 > progress.unlocked;
    $("resultsOverlay").hidden = false;
  }

  $("resRetry").onclick = () => startLevel(levelIndex);
  $("resNext").onclick = () => startLevel(levelIndex + 1);
  $("resMenu").onclick = showMenu;
  $("homeBtn").onclick = showMenu;

  // =========================================================
  // SETTINGS & MENU BUTTONS
  // =========================================================
  const bindSetting = (id, key, after) => {
    const el = $(id);
    el.checked = progress.settings[key];
    el.addEventListener("change", () => {
      progress.settings[key] = el.checked;
      saveProgress();
      el.blur(); // so the next keystroke goes to typing, not the checkbox
      if (after) after();
      if (state) { state.segIndex = -1; updateCursor(); }
    });
  };
  const applyKeyboard = () => {
    $("keyboard").hidden = !progress.settings.keyboard;
    if (!progress.settings.keyboard) Keyboard.clear();
  };
  bindSetting("optLearn", "learn");
  bindSetting("optIndent", "indent");
  bindSetting("optKeyboard", "keyboard", applyKeyboard);

  document.querySelectorAll(".chip").forEach((chip) =>
    chip.addEventListener("click", () => {
      progress.mode = chip.dataset.mode;
      saveProgress();
      renderMenu();
    }));

  $("unlockAllBtn").onclick = () => {
    progress.unlocked = LEVELS.length;
    saveProgress();
    renderMenu();
  };
  // Click once to arm, click again within 4 seconds to confirm
  let resetArmed = null;
  $("resetBtn").onclick = () => {
    const btn = $("resetBtn");
    if (!resetArmed) {
      btn.textContent = "Click again to reset all scores";
      resetArmed = setTimeout(() => { resetArmed = null; btn.textContent = "Reset progress"; }, 4000);
      return;
    }
    clearTimeout(resetArmed);
    resetArmed = null;
    btn.textContent = "Reset progress";
    progress.unlocked = 1;
    progress.best = {};
    saveProgress();
    renderMenu();
  };

  // ---------------- start ----------------
  Keyboard.build($("keyboard"));
  applyKeyboard();
  showMenu();
})();
