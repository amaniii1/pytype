/*
 * Saved progress: loading, saving, upgrading old data, and progress codes.
 * Everything is stored in the browser (localStorage) under STORE_KEY.
 */
const Store = (() => {
  const STORE_KEY = "pytype-progress-v1"; // kept the same so older progress still loads
  const CODE_PREFIX = "PYTYPE1:";

  const DEFAULT_SETTINGS = {
    learn: true, indent: true, keyboard: true, hands: true, sound: false,
    theme: "system", accent: "rose", size: "m", lang: "both", goal: 10, length: "normal", name: "",
  };
  const CHOICES = {
    theme: ["system", "light", "dark"],
    accent: ["rose", "ocean", "violet", "mint"],
    size: ["s", "m", "l"],
    lang: ["en", "ar", "both"],
    goal: [5, 10, 15, 30],
    length: ["short", "normal", "long"],
  };

  const DEFAULTS = {
    best: {},          // lessonId -> { wpm, acc, stars }
    custom: "",        // the "Your Own Text" lesson
    keys: {},          // char -> { n: correct, miss, ms: total ms, timed: n timed }
    history: [],       // [{ t, level, wpm, acc }]
    days: [],          // ["2026-12-10", ...] days with any practice
    daySeconds: {},    // "2026-12-10" -> seconds of typing that day
    badges: {},        // badgeId -> time earned
    lab: {},           // exerciseId -> { done: true, quiz: true if guessed right first time }
    rounds: 0,
    seconds: 0,
    lastLesson: null,  // id of the last typing lesson played
    playCode: null,    // the code in the Playground
    playInput: "",
    mode: "round",     // "round" or "sprint"
    seenVersion: null, // last version whose What's new was shown
    touchNoticeSeen: false,
    settings: { ...DEFAULT_SETTINGS },
  };

  const DAY = /^\d{4}-\d{2}-\d{2}$/;
  const num = (v) => (Number.isFinite(+v) ? Math.max(0, Math.round(+v)) : 0);
  const obj = (v) => (v && typeof v === "object" && !Array.isArray(v) ? v : {});

  /** Keep only settings values the app knows about. */
  function cleanSettings(s) {
    s = obj(s);
    const out = { ...DEFAULT_SETTINGS };
    for (const k of ["learn", "indent", "keyboard", "hands", "sound"]) if (typeof s[k] === "boolean") out[k] = s[k];
    for (const [k, list] of Object.entries(CHOICES)) if (list.includes(s[k])) out[k] = s[k];
    if (typeof s.name === "string") out.name = s.name.slice(0, 40);
    return out;
  }

  /** Check every value, so old, broken or tampered data can't harm the app. */
  function clean(raw) {
    raw = obj(raw);
    const c = structuredClone(DEFAULTS);
    for (const [id, b] of Object.entries(obj(raw.best))) {
      const v = obj(b);
      // the first version saved { passed: true } instead of stars
      const stars = v.stars == null ? (v.passed ? 1 : 0) : v.stars;
      c.best[String(id)] = { wpm: num(v.wpm), acc: Math.min(100, num(v.acc)), stars: Math.min(3, num(stars)) };
    }
    for (const [ch, k] of Object.entries(obj(raw.keys))) {
      const v = obj(k);
      if (ch.length === 1) c.keys[ch] = { n: num(v.n), miss: num(v.miss), ms: num(v.ms), timed: num(v.timed) };
    }
    c.history = (Array.isArray(raw.history) ? raw.history : []).slice(-300).map((r) => ({
      t: num(obj(r).t), level: String(obj(r).level), wpm: num(obj(r).wpm), acc: Math.min(100, num(obj(r).acc)),
    }));
    c.days = [...new Set((Array.isArray(raw.days) ? raw.days : []).filter((d) => DAY.test(d)))];
    for (const [d, s] of Object.entries(obj(raw.daySeconds))) if (DAY.test(d)) c.daySeconds[d] = Math.min(86400, num(s));
    const badgeIds = typeof Stats !== "undefined" ? Stats.BADGES.map((b) => b.id) : [];
    for (const id of badgeIds) if (obj(raw.badges)[id]) c.badges[id] = num(raw.badges[id]);
    const labIds = typeof CODELAB !== "undefined" ? CODELAB.map((e) => e.id) : [];
    for (const id of labIds) {
      const v = obj(obj(raw.lab)[id]);
      if (v.done) c.lab[id] = { done: true, quiz: v.quiz === true };
    }
    c.rounds = num(raw.rounds);
    c.seconds = num(raw.seconds);
    c.custom = typeof raw.custom === "string" ? raw.custom.slice(0, 20000) : "";
    c.lastLesson = typeof raw.lastLesson === "string" ? raw.lastLesson : null;
    c.playCode = typeof raw.playCode === "string" ? raw.playCode.slice(0, 50000) : null;
    c.playInput = typeof raw.playInput === "string" ? raw.playInput.slice(0, 5000) : "";
    c.mode = raw.mode === "sprint" ? "sprint" : "round";
    c.seenVersion = typeof raw.seenVersion === "string" ? raw.seenVersion : null;
    c.touchNoticeSeen = raw.touchNoticeSeen === true;
    c.settings = cleanSettings(raw.settings);
    return c;
  }

  function load() {
    let saved = {};
    try { saved = JSON.parse(localStorage.getItem(STORE_KEY)) || {}; } catch { /* no storage */ }
    return clean(saved);
  }

  function save(progress) {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(progress));
    } catch {
      /* storage blocked (e.g. private mode): the app still works, progress just isn't saved */
    }
  }

  /** A progress code: the progress (without settings) as text that can be copied. */
  function encode(progress) {
    const { settings, playCode, playInput, ...data } = progress; // these stay on each computer
    const bytes = new TextEncoder().encode(JSON.stringify(data));
    let bin = "";
    bytes.forEach((b) => (bin += String.fromCharCode(b)));
    return CODE_PREFIX + btoa(bin);
  }

  function decode(code) {
    code = String(code).replace(/\s+/g, "");
    if (!code.startsWith(CODE_PREFIX)) throw new Error("not a PyType code");
    const bin = atob(code.slice(CODE_PREFIX.length));
    const raw = JSON.parse(new TextDecoder().decode(Uint8Array.from(bin, (ch) => ch.charCodeAt(0))));
    if (!raw || typeof raw !== "object") throw new Error("empty");
    return clean(raw);
  }

  return { DEFAULTS, DEFAULT_SETTINGS, CHOICES, clean, load, save, encode, decode };
})();
