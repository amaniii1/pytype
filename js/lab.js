/*
 * Code Lab (type the code, guess the output, see the result) and the
 * Playground (write and run real Python). Exercises live in data/codelab.js.
 * js/app.js calls Lab.init(api) at start-up and gives it what it needs.
 */
const Lab = (() => {
  const $ = (id) => document.getElementById(id);
  let api = null;
  let current = null; // the exercise being done

  const unitOf = (ex) => LAB_UNITS.find((u) => u.id === ex.unit);
  const doneCount = () => CODELAB.filter((e) => api.progress().lab[e.id]).length;
  const nextExercise = () => CODELAB.find((e) => !api.progress().lab[e.id]) || null;
  const after = (ex) => CODELAB[CODELAB.indexOf(ex) + 1] || null;

  /** The typing lesson for one exercise. */
  function levelFor(ex) {
    return {
      id: "lab-" + ex.id,
      name: ex.title,
      description: unitOf(ex).name,
      type: "snippets",
      targetWpm: 15,
      items: [{ text: ex.code, info: ex.concept, ar: ex.concept_ar }],
      lab: ex,
    };
  }

  function open(ex) {
    current = ex;
    api.startLevel(levelFor(ex));
  }

  // =========================================================
  // EXERCISE LIST
  // =========================================================
  function render() {
    const total = CODELAB.length;
    const done = doneCount();
    $("labCount").textContent = `${done} of ${total} exercises done`;
    $("labMeter").style.width = `${(done / total) * 100}%`;
    const next = nextExercise();
    const box = $("labUnits");
    box.innerHTML = "";
    let n = 0;
    for (const unit of LAB_UNITS) {
      const list = CODELAB.filter((e) => e.unit === unit.id);
      const sec = document.createElement("section");
      sec.className = "unit";
      sec.innerHTML = `<div class="unit-head"><h2></h2><span class="ar" dir="rtl" lang="ar"></span><span class="muted unit-count"></span></div><div class="ex-list"></div>`;
      sec.querySelector("h2").textContent = unit.name;
      sec.querySelector(".ar").textContent = unit.ar;
      sec.querySelector(".unit-count").textContent = `${list.filter((e) => api.progress().lab[e.id]).length}/${list.length}`;
      const ul = sec.querySelector(".ex-list");
      for (const ex of list) {
        n++;
        const p = api.progress().lab[ex.id];
        const row = document.createElement("button");
        row.className = "ex-row" + (p ? " done" : "") + (ex === next ? " next" : "");
        row.innerHTML = `
          <span class="ex-num"></span>
          <span class="ex-main"><b></b><span class="ar" dir="rtl" lang="ar"></span><small></small></span>
          <span class="pill"></span>`;
        row.querySelector(".ex-num").textContent = p ? "✓" : n;
        row.querySelector("b").textContent = ex.title;
        row.querySelector(".ex-main .ar").textContent = ex.title_ar;
        row.querySelector("small").textContent = ex.concept;
        row.querySelector(".pill").textContent = p ? (p.quiz ? "Done · guessed right" : "Done") : ex === next ? "Up next" : "Start";
        row.onclick = () => open(ex);
        ul.appendChild(row);
      }
      box.appendChild(sec);
    }
  }

  // =========================================================
  // DURING AN EXERCISE
  // =========================================================
  function setStep(n) {
    document.querySelectorAll("#labSteps li").forEach((li) => {
      const s = +li.dataset.step;
      li.className = s < n ? "done" : s === n ? "active" : "";
    });
  }

  /** Called by the app when a Code Lab typing round starts. */
  function prepare(level) {
    current = level.lab;
    $("labIntro").hidden = false;
    $("labPanel").hidden = true;
    $("labConcept").textContent = current.concept;
    $("labConceptAr").textContent = current.concept_ar;
    setStep(2);
  }

  /** Called by the app when the code has been typed. */
  function afterTyping(level, result) {
    const ex = level.lab;
    current = ex;
    setStep(3);
    for (const id of ["keyboard", "hands", "shortcuts", "learnPanel"]) $(id).hidden = true;
    $("text").scrollTop = 0; // show the whole program again, from the first line
    $("labPanel").hidden = false;
    $("labQuiz").hidden = false;
    $("labResult").hidden = true;
    $("quizQ").textContent = ex.quiz.q;
    $("quizQAr").textContent = ex.quiz.q_ar;
    $("labTypedStats").textContent = `· typed at ${result.wpm} WPM, ${result.acc}% accuracy`;
    const opts = $("quizOptions");
    opts.innerHTML = "";
    let tries = 0;
    ex.quiz.options.forEach((text, i) => {
      const b = document.createElement("button");
      b.className = "quiz-opt";
      b.innerHTML = `<span class="opt-letter"></span><code></code>`;
      b.querySelector(".opt-letter").textContent = "ABC"[i];
      b.querySelector("code").textContent = text;
      b.onclick = () => {
        tries++;
        if (i !== ex.quiz.answer) {
          b.classList.add("wrong");
          b.disabled = true;
          b.title = "Not quite. Try another answer.";
          return;
        }
        b.classList.add("right");
        opts.querySelectorAll("button").forEach((x) => (x.disabled = true));
        reveal(ex, tries === 1);
      };
      opts.appendChild(b);
    });
    $("labPanel").scrollIntoView({ behavior: "smooth", block: "start" });
    opts.querySelector("button").focus({ preventScroll: true });
  }

  function reveal(ex, firstTry) {
    const progress = api.progress();
    const prev = progress.lab[ex.id];
    progress.lab[ex.id] = { done: true, quiz: firstTry || !!(prev && prev.quiz) };
    const earned = [];
    const done = doneCount();
    const right = Object.values(progress.lab).filter((v) => v.quiz).length;
    for (const [id, cond] of [["lab5", done >= 5], ["laball", done === CODELAB.length], ["quiz10", right >= 10]]) {
      const b = cond && api.give(id);
      if (b) earned.push(b);
    }
    api.save();

    setStep(4);
    $("labResult").hidden = false;
    $("labExplain").textContent = ex.explain;
    $("labExplainAr").textContent = ex.explain_ar;
    $("labChallenge").textContent = ex.challenge;
    $("labChallengeAr").textContent = ex.challenge_ar;
    const nx = after(ex);
    $("labNext").hidden = !nx;
    const msg = firstTry ? "Correct, first try!" : "You got there!";
    for (const b of earned) api.toast(`New badge: ${b.name}`);
    api.toast(msg);

    // print the output one line at a time, like a real terminal
    const out = $("labOutput");
    out.innerHTML = `<span class="prompt">$ python main.py</span>\n`;
    const lines = ex.output.split("\n");
    let i = 0;
    const step = () => {
      if (i >= lines.length || out.dataset.ex !== ex.id) return;
      out.append(lines[i++] + "\n");
      setTimeout(step, 160);
    };
    out.dataset.ex = ex.id;
    setTimeout(step, 250);
    $("labResult").scrollIntoView({ behavior: "smooth", block: "start" });
    $(nx ? "labNext" : "labAll").focus({ preventScroll: true });
  }

  /** Enter on the result screen = next exercise. Returns true if it used the key. */
  function handleKey(e) {
    if ($("labPanel").hidden || $("labResult").hidden) return false;
    if (e.key === "Enter") {
      e.preventDefault();
      ($("labNext").hidden ? $("labAll") : $("labNext")).click();
      return true;
    }
    return false;
  }

  function wireButtons() {
    $("labAll").onclick = () => api.go("lab");
    $("labRetype").onclick = () => current && open(current);
    $("labNext").onclick = () => current && after(current) && open(after(current));
    $("labPlay").onclick = () => {
      if (!current) return;
      setCode(current.code);
      api.go("play");
    };
  }

  // =========================================================
  // PLAYGROUND
  // =========================================================
  const STARTER = `# Write Python here, then press Run (or Ctrl + Enter).
name = "Amani"
print(f"Hello, {name}!")

for i in range(1, 4):
    print("Line", i)
`;
  const TIME_LIMIT = 10000; // ms before a program is stopped

  let worker = null;
  let running = false;
  let timeLimit = null;
  let errText = "";

  function setCode(code) {
    $("playCode").value = code;
    api.progress().playCode = code;
    api.save();
    updateGutter();
  }

  function updateGutter() {
    const lines = $("playCode").value.split("\n").length;
    let s = "";
    for (let i = 1; i <= lines; i++) s += i + "\n";
    $("playGutter").textContent = s;
    $("playGutter").scrollTop = $("playCode").scrollTop;
  }

  function status(text, cls = "") {
    $("playStatus").textContent = text;
    $("playStatus").className = "play-status " + cls;
  }

  function print(text, cls) {
    const out = $("playOut");
    if (cls) {
      const s = document.createElement("span");
      s.className = cls;
      s.textContent = text + "\n";
      out.appendChild(s);
    } else {
      out.append(text + "\n");
    }
    out.scrollTop = out.scrollHeight;
  }

  function startWorker() {
    worker = new Worker("js/py-worker.js");
    worker.onmessage = (e) => {
      const m = e.data;
      if (m.type === "status") status(m.text, "busy");
      else if (m.type === "ready") status("Python is ready", "busy");
      else if (m.type === "started") {
        status("Running…", "busy");
        timeLimit = setTimeout(() => stop(`Stopped after ${TIME_LIMIT / 1000} seconds. Is there a loop that never ends?`), TIME_LIMIT);
      } else if (m.type === "out") print(m.text);
      else if (m.type === "err") { errText += m.text + "\n"; print(m.text, "err"); }
      else if (m.type === "done") finished(m);
    };
    worker.onerror = () => stop("Something went wrong while running Python. Try again.");
  }

  function run() {
    if (running) return;
    const code = $("playCode").value;
    if (!code.trim()) return status("Write some code first.");
    if (!worker) startWorker();
    running = true;
    errText = "";
    $("playOut").innerHTML = "";
    $("playHint").hidden = true;
    print("$ python main.py", "prompt");
    $("playRun").disabled = true;
    $("playStop").disabled = false;
    status("Starting…", "busy");
    const input = $("playInput").value.split("\n");
    while (input.length && input[input.length - 1] === "") input.pop();
    worker.postMessage({ type: "run", code, input });
  }

  function finished(m) {
    clearTimeout(timeLimit);
    running = false;
    $("playRun").disabled = false;
    $("playStop").disabled = true;
    if (m.failed) { worker.terminate(); worker = null; status("Couldn't load Python", "bad"); return; }
    if (m.ok) {
      status(`Finished in ${m.ms < 1000 ? m.ms + " ms" : (m.ms / 1000).toFixed(1) + " s"}`, "good");
      const b = api.give("play");
      if (b) { api.save(); api.toast(`New badge: ${b.name}`); }
    } else {
      status("Your program has an error", "bad");
      showHint(errText);
    }
  }

  function stop(message) {
    if (!running) return;
    clearTimeout(timeLimit);
    if (worker) worker.terminate(); // the only way to stop Python mid-program
    worker = null;
    running = false;
    $("playRun").disabled = false;
    $("playStop").disabled = true;
    print(message || "Stopped.", "err");
    status("Stopped", "bad");
  }

  // Plain-language help for the most common Python errors
  const HINTS = {
    NameError: ["Python doesn't know this name. Check the spelling (capitals matter), and create a variable before you use it. Text needs quote marks around it.",
      "بايثون لا يعرف هذا الاسم. تحقّق من الإملاء (الأحرف الكبيرة والصغيرة مهمة)، وأنشئ المتغير قبل استخدامه. والنص يحتاج إلى علامات تنصيص."],
    SyntaxError: ["Python can't read this line. Look for a missing bracket ( ), quote mark \" or colon : at the end of if, for, while or def.",
      "بايثون لا يستطيع قراءة هذا السطر. ابحث عن قوس ( ) أو علامة تنصيص \" ناقصة، أو نقطتين : في نهاية if أو for أو while أو def."],
    IndentationError: ["The spaces at the start of a line are wrong. The lines inside if, for, while and def need 4 more spaces than the line above them.",
      "المسافات في بداية السطر غير صحيحة. الأسطر داخل if وfor وwhile وdef تحتاج إلى 4 مسافات أكثر من السطر الذي فوقها."],
    TypeError: ["A value is the wrong type for what you're doing, for example adding text and a number. Use str() or int() to convert it.",
      "نوع القيمة غير مناسب لما تفعله، مثل جمع نص مع رقم. استخدم str() أو int() للتحويل."],
    ValueError: ["The value has the right type but doesn't make sense, for example int(\"hello\").",
      "نوع القيمة صحيح لكن القيمة غير منطقية، مثل int(\"hello\")."],
    ZeroDivisionError: ["You divided by zero, which is impossible in maths.", "لقد قسمت على صفر، وهذا مستحيل في الرياضيات."],
    IndexError: ["You asked for a position that doesn't exist. Remember that counting starts at 0, so the last item of a 3-item list is [2].",
      "طلبت موقعاً غير موجود. تذكّر أن العدّ يبدأ من صفر، فآخر عنصر في قائمة من 3 عناصر هو [2]."],
    KeyError: ["That key isn't in the dictionary. Check the spelling, or use .get() to look it up safely.",
      "هذا المفتاح غير موجود في القاموس. تحقّق من الإملاء، أو استخدم ‎.get()‎ للبحث بأمان."],
    AttributeError: ["This kind of value doesn't have that method or attribute. Check the spelling: for example, .append() works on lists, not on text.",
      "هذا النوع من القيم لا يملك هذه الدالة أو الخاصية. تحقّق من الإملاء، فمثلاً ‎.append()‎ تعمل على القوائم وليس على النصوص."],
    EOFError: ["input() needs an answer. Type it in the Input box, one answer per line.", "الدالة input() تحتاج إلى إجابة. اكتبها في مربع Input، إجابة واحدة في كل سطر."],
    ModuleNotFoundError: ["This module isn't available here. Built-in modules like math and random work, and so do numpy, pandas and scikit-learn.",
      "هذه الوحدة غير متوفرة هنا. الوحدات المدمجة مثل math وrandom تعمل، وكذلك numpy وpandas وscikit-learn."],
  };

  function showHint(text) {
    const lines = text.trim().split("\n");
    const last = lines[lines.length - 1] || "";
    const type = (last.match(/^(\w+Error)\b/) || [])[1];
    const lineNo = [...text.matchAll(/File "main\.py", line (\d+)/g)].pop();
    const hint = HINTS[type] || (type && HINTS[type.replace(/^Unbound|^TabError/, "")]);
    if (!hint && !lineNo) return;
    const box = $("playHint");
    box.innerHTML = `<b>What this error means</b><p class="en"></p><p class="ar" dir="rtl" lang="ar"></p>`;
    const where = lineNo ? `Look at line ${lineNo[1]}. ` : "";
    box.querySelector(".en").textContent = where + (hint ? hint[0] : "");
    box.querySelector(".ar").textContent = (lineNo ? `انظر إلى السطر ${lineNo[1]}. ` : "") + (hint ? hint[1] : "");
    box.hidden = false;
  }

  function buildExamples() {
    const sel = $("playExamples");
    sel.innerHTML = `<option value="">Load an example…</option><option value="__blank">Empty file</option><option value="__starter">Hello (starter)</option>`;
    for (const unit of LAB_UNITS) {
      const g = document.createElement("optgroup");
      g.label = unit.name;
      for (const ex of CODELAB.filter((e) => e.unit === unit.id)) {
        const o = document.createElement("option");
        o.value = ex.id;
        o.textContent = ex.title;
        g.appendChild(o);
      }
      sel.appendChild(g);
    }
    sel.onchange = () => {
      const v = sel.value;
      sel.value = "";
      if (!v) return;
      setCode(v === "__blank" ? "" : v === "__starter" ? STARTER : CODELAB.find((e) => e.id === v).code);
      $("playCode").focus();
    };
  }

  /** Small editor helpers: Tab indents, Enter keeps indentation, Ctrl+Enter runs. */
  function editorKeys(e) {
    const ta = e.target;
    if ((e.ctrlKey || e.metaKey) && e.key === "Enter") { e.preventDefault(); run(); return; }
    if (e.key === "Tab" && !e.ctrlKey && !e.altKey) {
      e.preventDefault();
      const { selectionStart: s, selectionEnd: end, value } = ta;
      if (e.shiftKey) {
        const lineStart = value.lastIndexOf("\n", s - 1) + 1;
        const spaces = value.slice(lineStart).match(/^ {1,4}/);
        if (spaces) {
          ta.setRangeText("", lineStart, lineStart + spaces[0].length, "end");
          ta.setSelectionRange(Math.max(lineStart, s - spaces[0].length), Math.max(lineStart, s - spaces[0].length));
        }
      } else {
        ta.setRangeText("    ", s, end, "end");
      }
      ta.dispatchEvent(new Event("input"));
    } else if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      const { selectionStart: s, selectionEnd: end, value } = ta;
      const lineStart = value.lastIndexOf("\n", s - 1) + 1;
      const line = value.slice(lineStart, s);
      let indent = line.match(/^ */)[0];
      if (/:\s*$/.test(line)) indent += "    ";
      ta.setRangeText("\n" + indent, s, end, "end");
      ta.dispatchEvent(new Event("input"));
    }
  }

  function initPlayground() {
    const p = api.progress();
    $("playCode").value = p.playCode == null ? STARTER : p.playCode;
    $("playInput").value = p.playInput || "";
    updateGutter();
    buildExamples();
    let saveTimer = null;
    $("playCode").addEventListener("input", () => {
      updateGutter();
      clearTimeout(saveTimer);
      saveTimer = setTimeout(() => { api.progress().playCode = $("playCode").value; api.save(); }, 400);
    });
    $("playCode").addEventListener("scroll", () => ($("playGutter").scrollTop = $("playCode").scrollTop));
    $("playCode").addEventListener("keydown", editorKeys);
    $("playInput").addEventListener("input", () => { api.progress().playInput = $("playInput").value; api.save(); });
    $("playInput").addEventListener("keydown", (e) => { if ((e.ctrlKey || e.metaKey) && e.key === "Enter") { e.preventDefault(); run(); } });
    $("playRun").onclick = run;
    $("playStop").onclick = () => stop();
    $("playClear").onclick = () => { $("playOut").innerHTML = ""; $("playHint").hidden = true; status(""); };
  }

  function init(appApi) {
    api = appApi;
    wireButtons();
    initPlayground();
  }

  return { init, render, open, prepare, afterTyping, handleKey, nextExercise, doneCount, setCode, levelFor };
})();
