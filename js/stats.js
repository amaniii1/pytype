/*
 * Stats helpers: stars, badges, streaks, weak keys and small SVG charts.
 * Nothing here touches the page directly, except drawChart() which fills an <svg>.
 */
const Stats = (() => {
  /** Local date as YYYY-MM-DD (not UTC). */
  function today(d = new Date()) {
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  }

  /** Number of days in a row (ending today or yesterday) with practice. */
  function streak(days) {
    const set = new Set(days);
    const d = new Date();
    if (!set.has(today(d))) d.setDate(d.getDate() - 1); // still counts if you haven't practised yet today
    let n = 0;
    while (set.has(today(d))) { n++; d.setDate(d.getDate() - 1); }
    return n;
  }

  /** 0 = not passed, 1-3 stars. */
  function stars(wpm, acc, target, passAcc) {
    if (acc < passAcc) return 0;
    if (acc >= 97 && wpm >= target) return 3;
    if (acc >= 94 && wpm >= target * 0.7) return 2;
    return 1;
  }

  /** Per-key score: higher = weaker. Needs a few samples first. */
  function weakKeys(keys, count = 4) {
    const list = Object.entries(keys)
      .filter(([ch, k]) => k.n + k.miss >= 6 && ch.trim())
      .map(([ch, k]) => {
        const missRate = k.miss / (k.n + k.miss);
        const avgMs = k.timed ? k.ms / k.timed : 400;
        return { ch, missRate, avgMs, score: missRate * 4 + avgMs / 1000 };
      })
      .sort((a, b) => b.score - a.score);
    return list.slice(0, count);
  }

  // icon = short "code-ish" label drawn inside the badge
  const BADGES = [
    { id: "first", icon: "hi()", name: "Hello, World!", desc: "Finish your first round." },
    { id: "perfect", icon: "0 bug", name: "Zero Bugs", desc: "Finish a round with 100% accuracy." },
    { id: "wpm30", icon: "30", name: "Fast Fingers", desc: "Pass a round at 30+ WPM." },
    { id: "wpm50", icon: "50", name: "Speed Demon", desc: "Pass a round at 50+ WPM." },
    { id: "wpm70", icon: "70", name: "Overclocked", desc: "Pass a round at 70+ WPM." },
    { id: "streak3", icon: "3d", name: "On a Roll", desc: "Practise 3 days in a row." },
    { id: "streak7", icon: "7d", name: "Week Warrior", desc: "Practise 7 days in a row." },
    { id: "basics", icon: "asdf", name: "Touch Typist", desc: "Pass every Keyboard Basics lesson." },
    { id: "python", icon: ">>>", name: "Pythonista", desc: "Pass every Python lesson." },
    { id: "ai", icon: "AI", name: "AI Engineer", desc: "Pass every AI & Machine Learning lesson." },
    { id: "boss", icon: "O(n)", name: "Algorithm Ace", desc: "Get 3 stars in Algorithms." },
    { id: "stars20", icon: "★20", name: "Star Collector", desc: "Earn 20 stars in total." },
    { id: "sprint", icon: "60s", name: "Sprinter", desc: "Finish a 60-second sprint." },
    { id: "smart", icon: "fix", name: "Debugger", desc: "Finish a Smart Practice round." },
    { id: "mix", icon: "mix", name: "Explorer", desc: "Finish a Random Mix round." },
    { id: "custom", icon: "my", name: "Self-Starter", desc: "Practise your own text." },
    { id: "goal", icon: "goal", name: "Goal Getter", desc: "Reach your daily practice goal." },
    { id: "lab5", icon: "lab", name: "Lab Assistant", desc: "Complete 5 Code Lab exercises." },
    { id: "laball", icon: "</>", name: "Code Scientist", desc: "Complete every Code Lab exercise." },
    { id: "quiz10", icon: "?=!", name: "Sharp Mind", desc: "Answer 10 Code Lab questions right first time." },
    { id: "play", icon: "run", name: "Experimenter", desc: "Run your own code in the Playground." },
    { id: "rounds50", icon: "×50", name: "Dedicated", desc: "Finish 50 rounds." },
  ];

  /**
   * Draw a line chart into an <svg>.
   * series: [{ values:[numbers], cls:"line-wpm" }], marks: [indexes] drawn as dots on the x-axis
   */
  function drawChart(svg, series, { marks = [], minY = 0, labels = true } = {}) {
    const W = svg.clientWidth || 500;
    const H = svg.clientHeight || 150;
    svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
    const n = Math.max(...series.map((s) => s.values.length), 2);
    const maxY = Math.max(10, ...series.flatMap((s) => s.values)) * 1.15;
    const padL = labels ? 34 : 6, padB = 18, padT = 8, padR = 8;
    const x = (i) => padL + (i / (n - 1)) * (W - padL - padR);
    const y = (v) => padT + (1 - (v - minY) / (maxY - minY)) * (H - padT - padB);
    let out = "";
    // grid lines + labels
    // a "nice" gridline step (1, 2 or 5 × 10^n) giving about 4 lines
    const raw = (maxY - minY) / 4;
    const mag = 10 ** Math.floor(Math.log10(raw));
    const step = [1, 2, 5, 10].map((m) => m * mag).find((v) => v >= raw);
    for (let v = 0; v < maxY; v += step) {
      out += `<line class="grid" x1="${padL}" x2="${W - padR}" y1="${y(v)}" y2="${y(v)}"/>`;
      if (labels) out += `<text class="axis" x="${padL - 6}" y="${y(v) + 4}" text-anchor="end">${v}</text>`;
    }
    for (const s of series) {
      if (!s.values.length) continue;
      const pts = s.values.map((v, i) => `${x(i)},${y(v)}`).join(" ");
      if (s.fill) out += `<polygon class="${s.cls}-fill" points="${x(0)},${y(0)} ${pts} ${x(s.values.length - 1)},${y(0)}"/>`;
      out += `<polyline class="${s.cls}" points="${pts}"/>`;
      if (s.values.length <= 40) out += s.values.map((v, i) => `<circle class="${s.cls}-dot" cx="${x(i)}" cy="${y(v)}" r="3"/>`).join("");
    }
    for (const i of marks) out += `<circle class="err-mark" cx="${x(i)}" cy="${H - padB + 2}" r="3.5"/>`;
    svg.innerHTML = out;
  }

  return { today, streak, stars, weakKeys, BADGES, drawChart };
})();
