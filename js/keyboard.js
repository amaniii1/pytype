/*
 * On-screen keyboard (US QWERTY), hands guide and key heatmap.
 * - Keyboard.build(el)       draws the live keyboard
 * - Keyboard.buildHands(el)  draws two hands; the finger to use lights up
 * - Keyboard.highlight(ch)   lights up the key + finger for character ch
 * - Keyboard.heatmap(el, fn) draws a static keyboard coloured by fn(char)
 */
const Keyboard = (() => {
  // Each key: [normal, shifted, finger, extra CSS class]
  // Fingers: lp/lr/lm/li = left pinky/ring/middle/index, ri/rm/rr/rp = right, th = thumbs
  const ROWS = [
    [["`", "~", "lp"], ["1", "!", "lp"], ["2", "@", "lr"], ["3", "#", "lm"], ["4", "$", "li"], ["5", "%", "li"],
     ["6", "^", "ri"], ["7", "&", "ri"], ["8", "*", "rm"], ["9", "(", "rr"], ["0", ")", "rp"], ["-", "_", "rp"],
     ["=", "+", "rp"], ["Backspace", null, "rp", "wide-2"]],
    [["Tab", null, "lp", "wide-1"], ["q", "Q", "lp"], ["w", "W", "lr"], ["e", "E", "lm"], ["r", "R", "li"], ["t", "T", "li"],
     ["y", "Y", "ri"], ["u", "U", "ri"], ["i", "I", "rm"], ["o", "O", "rr"], ["p", "P", "rp"], ["[", "{", "rp"],
     ["]", "}", "rp"], ["\\", "|", "rp", "wide-1"]],
    [["Caps", null, "lp", "wide-2"], ["a", "A", "lp"], ["s", "S", "lr"], ["d", "D", "lm"], ["f", "F", "li", "home"], ["g", "G", "li"],
     ["h", "H", "ri"], ["j", "J", "ri", "home"], ["k", "K", "rm"], ["l", "L", "rr"], [";", ":", "rp"], ["'", "\"", "rp"],
     ["Enter", null, "rp", "wide-2"]],
    [["ShiftL", null, "lp", "wide-3"], ["z", "Z", "lp"], ["x", "X", "lr"], ["c", "C", "lm"], ["v", "V", "li"], ["b", "B", "li"],
     ["n", "N", "ri"], ["m", "M", "ri"], [",", "<", "rm"], [".", ">", "rr"], ["/", "?", "rp"], ["ShiftR", null, "rp", "wide-3"]],
    [[" ", null, "th", "space"]],
  ];
  const LABELS = { ShiftL: "Shift", ShiftR: "Shift", " ": "space", Backspace: "⌫" };
  const FINGER_NAMES = {
    lp: "left pinky", lr: "left ring", lm: "left middle", li: "left index",
    ri: "right index", rm: "right middle", rr: "right ring", rp: "right pinky", th: "thumb",
  };

  const charMap = {}; // character -> { el, shift, finger }
  const keyEls = {};
  let lit = [];
  let handsEl = null;
  let hintEl = null;

  function drawKeys(container, onKey) {
    container.innerHTML = "";
    for (const row of ROWS) {
      const rowEl = document.createElement("div");
      rowEl.className = "kb-row";
      for (const [normal, shifted, finger, extra] of row) {
        const el = document.createElement("div");
        el.className = `key f-${finger}` + (extra ? " " + extra : "");
        el.textContent = LABELS[normal] || normal;
        if (shifted && !/[a-z]/.test(normal)) {
          const s = document.createElement("span");
          s.className = "shift-ch";
          s.textContent = shifted;
          el.appendChild(s);
        }
        rowEl.appendChild(el);
        if (onKey) onKey(el, normal, shifted, finger);
      }
      container.appendChild(rowEl);
    }
  }

  function build(container) {
    drawKeys(container, (el, normal, shifted, finger) => {
      keyEls[normal] = el;
      charMap[normal] = { el, shift: false, finger };
      if (shifted) charMap[shifted] = { el, shift: true, finger };
    });
    charMap["\n"] = { el: keyEls.Enter, shift: false, finger: "rp" };
    charMap["\t"] = { el: keyEls.Tab, shift: false, finger: "lp" };
  }

  // ---------- hands ----------
  // Simple friendly hands: a palm and five rounded fingers each.
  function handSVG(side) {
    // finger x positions, heights and ids for a LEFT hand (pinky -> thumb)
    const L = [
      { f: "lp", x: 18, h: 58 }, { f: "lr", x: 52, h: 74 }, { f: "lm", x: 86, h: 82 }, { f: "li", x: 120, h: 72 },
    ];
    const fingers = side === "left" ? L : L.map((o) => ({ f: "r" + o.f[1], x: 206 - o.x - 26, h: o.h })).reverse();
    const thumbX = side === "left" ? 156 : 8;
    const thumbRot = side === "left" ? -38 : 38;
    let s = `<svg viewBox="0 0 206 170" class="hand ${side}" aria-hidden="true">`;
    for (const { f, x, h } of fingers) {
      s += `<rect class="fg f-${f}" data-f="${f}" x="${x}" y="${92 - h}" width="28" height="${h + 30}" rx="14"/>`;
      s += `<rect class="nail" x="${x + 7}" y="${96 - h}" width="14" height="10" rx="5"/>`;
    }
    s += `<rect class="fg f-th" data-f="th" x="${thumbX}" y="86" width="28" height="62" rx="14" transform="rotate(${thumbRot} ${thumbX + 14} 140)"/>`;
    s += `<rect class="palm" x="${side === "left" ? 14 : 40}" y="88" width="152" height="80" rx="34"/>`;
    s += `</svg>`;
    return s;
  }

  function buildHands(container) {
    handsEl = container;
    container.innerHTML =
      `<div class="hands-row">${handSVG("left")}<div class="finger-hint" id="fingerHint"></div>${handSVG("right")}</div>`;
    hintEl = container.querySelector(".finger-hint");
  }

  function lightFinger(finger, shiftFinger) {
    if (!handsEl) return;
    handsEl.querySelectorAll(".fg.on").forEach((el) => el.classList.remove("on"));
    if (!finger) { if (hintEl) hintEl.textContent = ""; return; }
    handsEl.querySelectorAll(`.fg[data-f="${finger}"]`).forEach((el) => el.classList.add("on"));
    if (shiftFinger) handsEl.querySelectorAll(`.fg[data-f="${shiftFinger}"]`).forEach((el) => el.classList.add("on"));
    if (hintEl) {
      hintEl.innerHTML = "";
      const b = document.createElement("b");
      b.textContent = FINGER_NAMES[finger];
      hintEl.append("Use your ", b);
      if (shiftFinger) hintEl.append(` + ${FINGER_NAMES[shiftFinger]} on Shift`);
    }
  }

  function clear() {
    lit.forEach((el) => el.classList.remove("target"));
    lit = [];
    lightFinger(null);
  }

  /** Highlight the key(s) and finger(s) needed to type `ch`. */
  function highlight(ch) {
    clear();
    const info = charMap[ch];
    if (!info) return;
    info.el.classList.add("target");
    lit.push(info.el);
    let shiftFinger = null;
    if (info.shift) {
      // Use the Shift key on the opposite hand from the character.
      const left = info.finger.startsWith("l");
      const shiftEl = left ? keyEls.ShiftR : keyEls.ShiftL;
      shiftFinger = left ? "rp" : "lp";
      shiftEl.classList.add("target");
      lit.push(shiftEl);
    }
    lightFinger(info.finger, shiftFinger);
  }

  /** Briefly flash the key the user wrongly pressed. */
  function flashWrong(ch) {
    const info = charMap[ch];
    if (!info) return;
    info.el.classList.add("wrong");
    setTimeout(() => info.el.classList.remove("wrong"), 180);
  }

  /** Static keyboard; colour(char) returns a CSS colour or null, title(char) a tooltip. */
  function heatmap(container, colour, title) {
    drawKeys(container, (el, normal) => {
      el.classList.add("heat");
      const c = colour(normal);
      if (c) el.style.background = c;
      const t = title(normal);
      if (t) el.title = t;
    });
  }

  return { build, buildHands, highlight, flashWrong, clear, heatmap, FINGER_NAMES };
})();
