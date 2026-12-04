/* BrainQuest – app logic */
const $ = s => document.querySelector(s);
const LV = { e: "Easy", m: "Medium", h: "Hard" };
const TIME = 20, MAXQ = 10;
const ls = {
  get(k, d) { try { const v = JSON.parse(localStorage.getItem(k)); return v ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} }
};
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const fmt = s => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, "0")}`;

/* flatten the bank */
const ALL = [];
Object.entries(BANK).forEach(([id, t]) => t.q.forEach(([l, q, o, a, x]) => ALL.push({ topic: id, l, q, o, a, x })));

/* settings */
let level = "all", muted = ls.get("bq_mute", false);
document.documentElement.dataset.theme = ls.get("bq_theme", "dark");

/* ---------- sound (Web Audio, no files needed) ---------- */
let ac;
function beep(freq, dur = .12, delay = 0, type = "sine") {
  if (muted) return;
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + delay;
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(.12, t); g.gain.exponentialRampToValueAtTime(.001, t + dur);
    o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + dur);
  } catch {}
}
const sfx = { click: () => beep(520, .06), ok: () => { beep(660, .12); beep(880, .18, .1); }, no: () => beep(160, .3, 0, "sawtooth"), win: () => [523, 659, 784, 1046].forEach((f, i) => beep(f, .2, i * .12)) };

/* ---------- helpers ---------- */
function toast(msg) { const t = $("#toast"); t.textContent = msg; t.classList.add("show"); clearTimeout(toast.id); toast.id = setTimeout(() => t.classList.remove("show"), 2600); }
function go(id) { document.querySelectorAll(".view").forEach(v => v.hidden = v.id !== id); window.scrollTo(0, 0); }
function withLoader(fn) { $("#loader").hidden = false; setTimeout(() => { fn(); $("#loader").hidden = true; }, 650); }
function countUp(el, to, ms = 1200, suffix = "") {
  const t0 = performance.now();
  (function f(n) { const p = Math.min(1, (n - t0) / ms); el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3))) + suffix; if (p < 1) requestAnimationFrame(f); })(t0);
}
function confetti(x, y) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const cols = ["#ffb703", "#2ee59d", "#4cc9f0", "#ff5d5d", "#fff"];
  for (let i = 0; i < 26; i++) {
    const b = document.createElement("span"); b.className = "bit"; b.style.background = cols[i % 5];
    b.style.left = x + "px"; b.style.top = y + "px"; document.body.appendChild(b);
    const a = Math.random() * Math.PI * 2, d = 70 + Math.random() * 130;
    b.animate([{ transform: "translate(0,0) rotate(0)", opacity: 1 }, { transform: `translate(${Math.cos(a) * d}px,${Math.sin(a) * d + 60}px) rotate(${Math.random() * 600}deg)`, opacity: 0 }], { duration: 800 + Math.random() * 500, easing: "cubic-bezier(.2,.8,.3,1)" }).onfinish = () => b.remove();
  }
}

/* ---------- daily challenge: same 5 questions all day ---------- */
const today = () => new Date().toISOString().slice(0, 10);
function dailySet() {
  let seed = [...today()].reduce((s, c) => s * 31 + c.charCodeAt(0), 7);
  const rnd = () => (seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296;
  return [...ALL].sort(() => rnd() - .5).slice(0, 5);
}

/* ---------- badges ---------- */
const BADGES = [
  { id: "first", icon: "🥾", name: "First Steps", test: r => true },
  { id: "perfect", icon: "🏔️", name: "Flawless", test: r => r.pct === 100 },
  { id: "streak", icon: "🔥", name: "On Fire", test: r => r.maxStreak >= 5 },
  { id: "fast", icon: "⚡", name: "Lightning", test: r => r.pct >= 80 && r.avg <= 8 },
  { id: "hard", icon: "🧗", name: "Hard Climber", test: r => r.level === "h" && r.pct >= 70 },
  { id: "daily", icon: "📅", name: "Daily Done", test: r => r.daily }
];
function renderBadges() {
  const got = ls.get("bq_badges", []);
  $("#badges").innerHTML = "";
  BADGES.forEach(b => {
    const d = document.createElement("div"); d.className = "badge" + (got.includes(b.id) ? "" : " off");
    d.innerHTML = `<span>${b.icon}</span><b></b>`; d.querySelector("b").textContent = b.name; $("#badges").appendChild(d);
  });
}

/* ---------- home ---------- */
function renderHome() {
  $("#fQ").textContent = ALL.length; $("#fT").textContent = Object.keys(BANK).length;
  const best = ls.get("bq_best", {}), grid = $("#topicGrid"); grid.innerHTML = "";
  Object.entries(BANK).forEach(([id, t]) => {
    const n = ALL.filter(q => q.topic === id && (level === "all" || q.l === level)).length;
    const mix = ["e", "m", "h"].map(l => `<span>${LV[l]} ${t.q.filter(r => r[0] === l).length}</span>`).join("");
    const c = document.createElement("article"); c.className = "tcard"; c.style.setProperty("--c", t.color);
    c.innerHTML = `<div class="ticon">${t.icon}</div><h3></h3><p></p><div class="tmeta"><span>${n} questions</span>${mix}</div><div class="tbest">${best[id] != null ? "Best: " + best[id] + "%" : "Not played yet"}</div><button class="btn">Start quiz</button>`;
    c.querySelector("h3").textContent = t.name; c.querySelector("p").textContent = t.desc;
    c.querySelector("button").onclick = () => { sfx.click(); startQuiz({ topic: id }); };
    grid.appendChild(c);
  });
  const done = ls.get("bq_daily", "") === today();
  $("#dailyNote").textContent = done ? "You've completed today's challenge. Come back tomorrow for a fresh set." : "Questions from every topic, the same for everyone today. Finish it to earn the Daily Done badge.";
  $("#dailyBtn").textContent = done ? "Play again for practice" : "Play today's challenge";
  const h = ls.get("bq_hist", []), box = $("#hist"); box.innerHTML = "";
  if (!h.length) box.innerHTML = `<div class="empty">No quizzes yet. Pick a topic above and your results will show up here.</div>`;
  h.forEach(r => { const d = document.createElement("div"); d.className = "hrow"; d.innerHTML = `<b></b><span>${r.pct}% accuracy</span><span>${r.score} pts</span><span>${r.date}</span>`; d.querySelector("b").textContent = r.name; box.appendChild(d); });
  renderBadges();
}
$("#lvlSeg").onclick = e => {
  const b = e.target.closest("button"); if (!b) return; sfx.click();
  level = b.dataset.l; document.querySelectorAll("#lvlSeg button").forEach(x => x.classList.toggle("on", x === b)); renderHome();
};

/* ---------- quiz ---------- */
let Q = null;
function startQuiz(cfg) {
  let pool, name;
  if (cfg.daily) { pool = dailySet(); name = "Daily Challenge"; }
  else { pool = ALL.filter(q => q.topic === cfg.topic && (level === "all" || q.l === level)); name = BANK[cfg.topic].name + (level === "all" ? "" : " · " + LV[level]); }
  if (!pool.length) return toast("No questions for that mix yet.");
  const list = shuffle(pool).slice(0, MAXQ).map(q => ({ ...q, opts: shuffle(q.o.map((t, i) => ({ t, ok: i === q.a }))) }));
  Q = { cfg, name, list, i: 0, score: 0, correct: 0, streak: 0, maxStreak: 0, sel: null, locked: false, left: TIME, t0: Date.now(), log: [], id: null };
  withLoader(() => { go("quiz"); render(); });
}
function render() {
  const q = Q.list[Q.i]; Q.sel = null; Q.locked = false;
  $("#qMeta").textContent = `${Q.name} · Question ${Q.i + 1} of ${Q.list.length}`;
  $("#bar").style.width = (Q.i / Q.list.length * 100) + "%";
  $("#qScore").textContent = Q.score; $("#qStreak").textContent = Q.streak >= 2 ? "🔥 " + Q.streak : "";
  $("#qText").textContent = q.q;
  const l = $("#qLvl"); l.textContent = LV[q.l]; l.className = "lvl " + q.l;
  $("#explain").hidden = true; $("#explain").className = "explain";
  const sb = $("#submitBtn"); sb.textContent = "Submit answer"; sb.disabled = true; sb.dataset.mode = "submit";
  const box = $("#opts"); box.innerHTML = "";
  q.opts.forEach((o, i) => {
    const b = document.createElement("button"); b.className = "opt";
    b.innerHTML = `<span class="k">${"ABCD"[i]}</span><span></span>`; b.lastChild.textContent = o.t;
    b.onclick = () => pick(i); box.appendChild(b);
  });
  const c = $("#qcard"); c.className = "qcard"; void c.offsetWidth; c.classList.add("in");
  $("#qText").focus({ preventScroll: true });
  startTimer();
}
function startTimer() {
  clearInterval(Q.id); Q.left = TIME; paintTimer();
  Q.id = setInterval(() => { Q.left = Math.max(0, +(Q.left - .25).toFixed(2)); paintTimer(); if (Q.left <= 0) submit(true); }, 250);
}
function paintTimer() {
  $("#tNum").textContent = Math.ceil(Q.left);
  $("#tRing").style.strokeDashoffset = 94.25 * (1 - Q.left / TIME);
  $("#timer").classList.toggle("low", Q.left <= 5);
}
function pick(i) {
  if (Q.locked) return; sfx.click(); Q.sel = i;
  document.querySelectorAll(".opt").forEach((b, k) => b.classList.toggle("sel", k === i));
  $("#submitBtn").disabled = false;
}
function submit(timeout) {
  if (Q.locked) return;                       // blocks double submission
  if (Q.sel == null && timeout !== true) return;
  Q.locked = true; clearInterval(Q.id);
  const q = Q.list[Q.i], ok = Q.sel != null && q.opts[Q.sel].ok, used = TIME - Q.left;
  const btns = [...document.querySelectorAll(".opt")], card = $("#qcard");
  btns.forEach((b, k) => { b.disabled = true; b.classList.remove("sel"); b.classList.add(q.opts[k].ok ? "right" : k === Q.sel ? "bad" : "dim"); });
  if (ok) {
    const pts = 10 + Math.ceil(Q.left / 4); Q.score += pts; Q.correct++; Q.streak++; Q.maxStreak = Math.max(Q.maxStreak, Q.streak);
    sfx.ok(); card.classList.remove("in"); void card.offsetWidth; card.classList.add("ok");
    const r = btns[Q.sel].getBoundingClientRect(); confetti(r.left + 40, r.top + r.height / 2);
    $("#exHead").textContent = `Correct! +${pts} points`;
  } else {
    Q.streak = 0; sfx.no(); card.classList.remove("in"); void card.offsetWidth; card.classList.add("no");
    $("#exHead").textContent = Q.sel == null ? "Time's up" : "Not quite";
    $("#explain").classList.add("bad");
  }
  $("#exText").textContent = q.x; $("#explain").hidden = false;
  $("#qScore").textContent = Q.score; $("#qStreak").textContent = Q.streak >= 2 ? "🔥 " + Q.streak : "";
  Q.log.push({ q: q.q, you: Q.sel == null ? "No answer" : q.opts[Q.sel].t, right: q.opts.find(o => o.ok).t, ok, x: q.x, used });
  $("#bar").style.width = ((Q.i + 1) / Q.list.length * 100) + "%";
  const sb = $("#submitBtn"); sb.disabled = false; sb.dataset.mode = "next";
  sb.textContent = Q.i === Q.list.length - 1 ? "See results" : "Next question";
}
function next() {
  if (Q.i < Q.list.length - 1) { Q.i++; render(); } else finish();
}
$("#submitBtn").onclick = () => $("#submitBtn").dataset.mode === "next" ? next() : submit();

/* ---------- finish ---------- */
function finish() {
  clearInterval(Q.id);
  const n = Q.list.length, secs = (Date.now() - Q.t0) / 1000, pct = Math.round(Q.correct / n * 100);
  Q.res = { pct, secs };
  // save best + history
  if (!Q.cfg.daily) { const b = ls.get("bq_best", {}); if (b[Q.cfg.topic] == null || pct > b[Q.cfg.topic]) { b[Q.cfg.topic] = pct; ls.set("bq_best", b); } }
  const h = ls.get("bq_hist", []); h.unshift({ name: Q.name, pct, score: Q.score, date: new Date().toLocaleDateString(undefined, { day: "numeric", month: "short" }) }); ls.set("bq_hist", h.slice(0, 6));
  if (Q.cfg.daily) ls.set("bq_daily", today());
  // badges
  const r = { pct, maxStreak: Q.maxStreak, avg: secs / n, level: level === "all" || Q.cfg.daily ? "" : level, daily: !!Q.cfg.daily };
  const got = ls.get("bq_badges", []), fresh = BADGES.filter(b => !got.includes(b.id) && b.test(r));
  if (fresh.length) { ls.set("bq_badges", got.concat(fresh.map(b => b.id))); setTimeout(() => toast(`Badge unlocked: ${fresh[0].icon} ${fresh[0].name}`), 1800); }
  // paint results
  $("#rTopic").textContent = Q.name;
  const msg = pct === 100 ? ["Flawless run!", "Every single answer was right."] : pct >= 80 ? ["Excellent work!", "You clearly know this topic."] : pct >= 60 ? ["Solid effort", "A few more rounds and you'll master it."] : pct >= 40 ? ["Getting there", "Read the explanations in the review and try again."] : ["Good start", "Everyone begins somewhere. Review the answers and retake the quiz."];
  $("#rMsg").textContent = msg[0]; $("#rSub").textContent = msg[1];
  $("#rOk").textContent = Q.correct; $("#rBad").textContent = n - Q.correct; $("#rTime").textContent = fmt(secs);
  go("results");
  $("#rRing").style.strokeDashoffset = 326.7;
  requestAnimationFrame(() => requestAnimationFrame(() => { $("#rRing").style.strokeDashoffset = 326.7 * (1 - pct / 100); }));
  countUp($("#rPct"), pct, 1400, "%"); countUp($("#rScore"), Q.score);
  if (pct >= 60) { sfx.win(); confetti(innerWidth / 2, 220); }
}
$("#reviewBtn").onclick = () => {
  const box = $("#revList"); box.innerHTML = "";
  Q.log.forEach((l, i) => {
    const d = document.createElement("div"); d.className = "ritem" + (l.ok ? "" : " no");
    d.innerHTML = `<h4></h4><p><span class="${l.ok ? "yes" : "nope"}"></span></p><p class="r"></p><p class="x"></p>`;
    d.querySelector("h4").textContent = `${i + 1}. ${l.q}`;
    d.querySelector("span").textContent = l.ok ? "✓ You answered: " + l.you : "✗ You answered: " + l.you;
    d.querySelector(".r").textContent = l.ok ? "" : "Correct answer: " + l.right;
    d.querySelector(".x").textContent = l.x; box.appendChild(d);
  });
  go("review");
};
$("#backRes").onclick = () => go("results");
$("#retakeBtn").onclick = () => startQuiz(Q.cfg);
$("#homeBtn").onclick = () => { renderHome(); go("home"); };
$("#quitBtn").onclick = () => { clearInterval(Q.id); renderHome(); go("home"); };
$("#logo").onclick = e => { e.preventDefault(); if (Q) clearInterval(Q.id); renderHome(); go("home"); };
$("#dailyBtn").onclick = () => startQuiz({ daily: true });
$("#dailyHero").onclick = () => startQuiz({ daily: true });

/* ---------- theme, sound, keyboard ---------- */
function paintTools() {
  $("#soundBtn").textContent = muted ? "🔇" : "🔊";
  $("#themeBtn").textContent = document.documentElement.dataset.theme === "dark" ? "🌙" : "☀️";
}
$("#soundBtn").onclick = () => { muted = !muted; ls.set("bq_mute", muted); paintTools(); sfx.click(); };
$("#themeBtn").onclick = () => {
  const t = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  document.documentElement.dataset.theme = t; ls.set("bq_theme", t); paintTools();
};
document.addEventListener("keydown", e => {
  if ($("#quiz").hidden || !Q) return;
  const k = parseInt(e.key, 10);
  if (k >= 1 && k <= 4 && !Q.locked) pick(k - 1);
  else if (e.key === "Enter") { e.preventDefault(); const b = $("#submitBtn"); if (!b.disabled) b.click(); }
});

/* init */
paintTools(); renderHome(); go("home");
