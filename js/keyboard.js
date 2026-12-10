/*
 * On-screen keyboard (US QWERTY layout).
 * Lights up the next key to press, coloured by the finger that should press it.
 */
const Keyboard = (() => {
  // Each key: [normal, shifted, finger, extra CSS class]
  // Fingers: lp/lr/lm/li = left pinky/ring/middle/index, ri/rm/rr/rp = right, th = thumb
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
    lp: "L pinky", lr: "L ring", lm: "L middle", li: "L index",
    ri: "R index", rm: "R middle", rr: "R ring", rp: "R pinky", th: "Thumbs",
  };

  const charMap = {}; // character -> { el, shift, finger }
  const keyEls = {};
  let lit = [];

  function build(container) {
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
        keyEls[normal] = el;
        charMap[normal] = { el, shift: false, finger };
        if (shifted) charMap[shifted] = { el, shift: true, finger };
      }
      container.appendChild(rowEl);
    }
    charMap["\n"] = { el: keyEls.Enter, shift: false, finger: "rp" };
    charMap["\t"] = { el: keyEls.Tab, shift: false, finger: "lp" };

    const legend = document.createElement("div");
    legend.className = "finger-legend";
    for (const [f, name] of Object.entries(FINGER_NAMES)) {
      const s = document.createElement("span");
      s.className = `f-${f}`;
      s.textContent = name;
      legend.appendChild(s);
    }
    container.appendChild(legend);
  }

  function clear() {
    lit.forEach((el) => el.classList.remove("target"));
    lit = [];
  }

  /** Highlight the key(s) needed to type `ch`. */
  function highlight(ch) {
    clear();
    const info = charMap[ch];
    if (!info) return;
    info.el.classList.add("target");
    lit.push(info.el);
    if (info.shift) {
      // Use the Shift key on the opposite hand from the character.
      const shiftEl = info.finger.startsWith("l") ? keyEls.ShiftR : keyEls.ShiftL;
      shiftEl.classList.add("target");
      lit.push(shiftEl);
    }
  }

  /** Briefly flash the key the user wrongly pressed. */
  function flashWrong(ch) {
    const info = charMap[ch];
    if (!info) return;
    info.el.classList.add("wrong");
    setTimeout(() => info.el.classList.remove("wrong"), 180);
  }

  return { build, highlight, flashWrong, clear };
})();
