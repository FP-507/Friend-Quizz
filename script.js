const TOTAL = QUESTIONS.length;

const BOARD = [
  { name: "Ale",      score: 8, date: "2026-04-16" },
  { name: "Eddy",     score: 6, date: "2026-04-16" },
  { name: "Jonathan", score: 7, date: "2026-04-16" },
  { name: "Estefani", score: 9, date: "2026-04-16" }
];

let currentPlayer = "";
let currentQ      = 0;
let score         = 0;
let answered      = false;

const sleep = ms => new Promise(r => setTimeout(r, ms));
function $(id) { return document.getElementById(id); }

function showScreen(id) {
  document.querySelectorAll(".screen").forEach(s => s.classList.remove("active"));
  $(id).classList.add("active");
}

// ── LEADERBOARD ────────────────────────────────────────
function renderLeaderboard() {
  const medals = ["🥇","🥈","🥉"];
  const sorted = [...BOARD].sort((a,b) => b.score - a.score);
  $("leaderboard-body").innerHTML = sorted.map((p,i) => `
    <tr class="${i < 3 ? "top-"+(i+1) : ""}">
      <td class="rank-cell">${medals[i] ?? (i+1)+"."}</td>
      <td class="name-cell">${p.name}</td>
      <td class="score-cell">${p.score}/${TOTAL}</td>
      <td class="date-cell">${p.date}</td>
    </tr>
  `).join("");
}

// ── NAME ENTRY ─────────────────────────────────────────
function startNameEntry() {
  showScreen("screen-name");
  setTimeout(() => $("name-input").focus(), 300);
}

function submitName() {
  const val = $("name-input").value.trim();
  const err = $("name-error");
  if (!val) { err.textContent = "Por favor escribe tu nombre."; return; }
  if (val.length > 20) { err.textContent = "Máximo 20 caracteres."; return; }
  err.textContent = "";
  currentPlayer = val;
  startQuiz();
}

// ── QUIZ ───────────────────────────────────────────────
function startQuiz() {
  currentQ = 0; score = 0;
  showScreen("screen-quiz");
  renderQuestion();
}

function renderQuestion() {
  const q = QUESTIONS[currentQ];
  answered = false;

  $("q-category").textContent = q.category;
  $("q-number").textContent   = `${currentQ + 1} / ${TOTAL}`;
  $("q-text").textContent     = q.question;
  $("q-score-badge").textContent = `${score}/${TOTAL}`;

  const pct = (currentQ / TOTAL) * 100;
  $("progress-bar").style.width = pct + "%";

  $("q-options").innerHTML = q.options.map((opt, i) =>
    `<button class="option-btn" onclick="selectAnswer(${i})">${opt}</button>`
  ).join("");

  const fb = $("q-feedback");
  fb.textContent = "";
  fb.className = "feedback";
  $("btn-next").style.display = "none";
  $("score-live").textContent = `${score}/${TOTAL}`;
}

function selectAnswer(index) {
  if (answered) return;
  answered = true;

  const q = QUESTIONS[currentQ];
  const btns = document.querySelectorAll(".option-btn");
  const fb   = $("q-feedback");

  btns.forEach((b, i) => {
    b.disabled = true;
    if (i === q.answer) b.classList.add("correct");
    else if (i === index) b.classList.add("wrong");
  });

  if (index === q.answer) {
    score++;
    fb.textContent = "✓ ¡Correcto!";
    fb.className = "feedback correct";
  } else {
    fb.textContent = `✗ Era: "${q.options[q.answer]}"`;
    fb.className = "feedback wrong";
  }
  requestAnimationFrame(() => fb.classList.add("visible"));

  $("score-live").textContent = `${score}/${TOTAL}`;
  $("q-score-badge").textContent = `${score}/${TOTAL}`;
  $("btn-next").style.display = "inline-flex";
}

function nextQuestion() {
  currentQ++;
  if (currentQ < TOTAL) renderQuestion();
  else finishQuiz();
}

// ── RESULT ─────────────────────────────────────────────
function finishQuiz() {
  if (score === TOTAL) { triggerSpecialScreen(); return; }

  const pct = Math.round((score / TOTAL) * 100);
  const emoji = pct >= 80 ? "🔥" : pct >= 60 ? "🎉" : pct >= 40 ? "💪" : "📚";
  const msg   = pct >= 80 ? "¡Muy cerca del top!" : pct >= 60 ? "¡Buen resultado!" : pct >= 40 ? "¡Buen intento!" : "Sigue practicando";

  $("result-emoji").textContent = emoji;
  $("result-name").textContent  = currentPlayer;
  $("result-msg").textContent   = msg;
  $("result-total").textContent = TOTAL;

  showScreen("screen-result");
  animateCount($("result-score"), 0, score, 800);
}

function animateCount(el, from, to, duration) {
  const start = performance.now();
  function step(now) {
    const t = Math.min((now - start) / duration, 1);
    el.textContent = Math.round(from + (to - from) * easeOut(t));
    if (t < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}
function easeOut(t) { return 1 - Math.pow(1 - t, 3); }

function goHome() {
  renderLeaderboard();
  showScreen("screen-home");
  $("name-input").value = "";
}

// ── PETALS ─────────────────────────────────────────────
function generatePetals(count = 14) {
  const container = $("petals");
  container.innerHTML = "";
  const palette = ["#f5b8cc", "#e8c888", "#e8a5bf", "#f2d4a8", "#d89bb5"];
  for (let i = 0; i < count; i++) {
    const petal = document.createElement("div");
    petal.className = "petal";
    petal.style.setProperty("--x",     Math.random() * 100 + "vw");
    petal.style.setProperty("--dur",   (12 + Math.random() * 10) + "s");
    petal.style.setProperty("--delay", (-Math.random() * 15) + "s");
    petal.style.setProperty("--drift", ((Math.random() - 0.5) * 200) + "px");
    petal.style.setProperty("--spin",  (Math.random() * 720 - 360) + "deg");
    petal.style.setProperty("--op",    (0.4 + Math.random() * 0.5).toFixed(2));
    petal.style.setProperty("--size",  (8 + Math.random() * 10) + "px");
    petal.style.background = palette[Math.floor(Math.random() * palette.length)];
    container.appendChild(petal);
  }
}

// ── WORD REVEAL ────────────────────────────────────────
async function revealWords(lineEl, charDelay = 70, glowLastN = 2) {
  const text = lineEl.textContent.trim();
  const words = text.split(/\s+/);
  lineEl.innerHTML = words
    .map(w => `<span class="word">${w}</span>`)
    .join(" ");
  const spans = lineEl.querySelectorAll(".word");
  for (let i = 0; i < spans.length; i++) {
    await sleep(charDelay);
    spans[i].classList.add("word-show");
    if (i >= spans.length - glowLastN) {
      spans[i].classList.add("word-glow");
    }
  }
}

// ── SPECIAL SCREEN ─────────────────────────────────────
async function triggerSpecialScreen() {
  const wipe = $("screen-wipe");

  // 1. Fade to black
  wipe.classList.add("wipe-in");
  await sleep(480);

  // 2. Switch screen while black
  showScreen("screen-special");
  startParticles();
  generatePetals(14);

  // 3. Fade from black
  wipe.classList.remove("wipe-in");
  wipe.classList.add("wipe-out");
  wipe.addEventListener("animationend", () => wipe.classList.remove("wipe-out"), { once: true });

  // 4. Card blooms in
  await sleep(250);
  const card = $("special-card");
  card.classList.add("card-alive");

  // 5. SVG icon draws + fills + halo
  await sleep(900);
  $("special-icon-svg").classList.add("icon-show");

  // 6. Typewriter intro
  await sleep(1100);
  await typewriter($("special-intro"), [
    "Ja, pensé que no lo harías Janeth.",
    "Espero que esto no haya sido una mala idea."
  ], 42, 380);

  // 7. Divider expands
  await sleep(300);
  $("poem-divider").classList.add("open");

  // 8. Poem paragraphs stagger in
  await sleep(400);
  const paras = document.querySelectorAll("#poem-container > p:not(.poem-final)");
  for (const p of paras) {
    await sleep(550);
    p.classList.add("para-show");
  }

  // 9. Word-by-word reveal on the final lines
  await sleep(650);
  const finalLines = document.querySelectorAll("#poem-final .final-line");
  finalLines[0].classList.add("line-active");
  await revealWords(finalLines[0], 75, 2);
  await sleep(350);
  finalLines[1].classList.add("line-active");
  await revealWords(finalLines[1], 80, 3);

  // 10. Shimmer pass
  await sleep(500);
  $("poem-shimmer-wrap").classList.add("shimmer-go");

  // 11. Back button fades in
  await sleep(900);
  $("btn-special-back").classList.add("btn-show");
}

// ── TYPEWRITER ─────────────────────────────────────────
async function typewriter(el, lines, charDelay = 38, lineDelay = 300) {
  el.innerHTML = "";
  const cursor = document.createElement("span");
  cursor.className = "cursor";
  el.appendChild(cursor);

  for (let i = 0; i < lines.length; i++) {
    if (i > 0) {
      el.insertBefore(document.createElement("br"), cursor);
      await sleep(lineDelay);
    }
    for (const char of lines[i]) {
      const t = document.createTextNode(char);
      el.insertBefore(t, cursor);
      await sleep(charDelay);
    }
  }
  await sleep(600);
  cursor.remove();
}

// ── PARTICLES ──────────────────────────────────────────
function startParticles() {
  const canvas = $("particles-canvas");
  const ctx    = canvas.getContext("2d");
  let W = canvas.width  = window.innerWidth;
  let H = canvas.height = window.innerHeight;
  window.addEventListener("resize", () => {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
  });

  const SYMS = ["✦","✧","⋆","·","∘","✦","⋆"];
  const HUES = [0, 340, 345, 350, 38, 42];

  class Particle {
    constructor(initial = false) { this.reset(initial); }
    reset(initial = false) {
      this.x  = Math.random() * W;
      this.y  = initial ? Math.random() * H : H + 15;
      this.sz = Math.random() * 11 + 5;
      this.vy = Math.random() * 0.38 + 0.1;
      this.vx = (Math.random() - 0.5) * 0.22;
      this.baseA = Math.random() * 0.38 + 0.12;
      this.a  = this.baseA;
      this.aDir  = Math.random() > 0.5 ? 1 : -1;
      this.aSpeed= Math.random() * 0.007 + 0.002;
      this.sym  = SYMS[Math.floor(Math.random() * SYMS.length)];
      const hi  = Math.floor(Math.random() * HUES.length);
      this.hue  = HUES[hi];
      this.sat  = this.hue === 0 ? 0 : 72;
      this.lit  = 70 + Math.random() * 15;
      this.rot  = Math.random() * Math.PI * 2;
      this.rotV = (Math.random() - 0.5) * 0.018;
    }
    update() {
      this.y -= this.vy; this.x += this.vx; this.rot += this.rotV;
      this.a += this.aDir * this.aSpeed;
      if (this.a > this.baseA + 0.14 || this.a < 0.05) this.aDir *= -1;
      if (this.y < -20) this.reset();
    }
    draw() {
      ctx.save();
      ctx.globalAlpha = this.a;
      ctx.fillStyle = `hsl(${this.hue},${this.sat}%,${this.lit}%)`;
      ctx.font = `${this.sz}px serif`;
      ctx.translate(this.x, this.y);
      ctx.rotate(this.rot);
      ctx.fillText(this.sym, -this.sz * 0.4, this.sz * 0.4);
      ctx.restore();
    }
  }

  class Comet {
    constructor() { this.active = false; this.reset(); }
    reset() {
      this.x    = Math.random() * W * 0.7;
      this.y    = Math.random() * H * 0.5;
      this.ang  = Math.PI / 4 + (Math.random() - 0.5) * 0.4;
      this.spd  = 5 + Math.random() * 4;
      this.len  = 55 + Math.random() * 70;
      this.life = 0;
      this.max  = 55 + Math.random() * 35;
      this.hue  = Math.random() < 0.55 ? 345 : 40;
      this.a    = 0;
    }
    activate() { this.reset(); this.active = true; }
    update() {
      if (!this.active) return;
      this.life++;
      this.x += Math.cos(this.ang) * this.spd;
      this.y += Math.sin(this.ang) * this.spd;
      this.a = this.life < 8 ? this.life / 8
             : this.life > this.max - 8 ? (this.max - this.life) / 8
             : 1;
      if (this.life >= this.max) this.active = false;
    }
    draw() {
      if (!this.active) return;
      ctx.save();
      ctx.globalAlpha = this.a * 0.55;
      const grd = ctx.createLinearGradient(
        this.x, this.y,
        this.x - Math.cos(this.ang) * this.len,
        this.y - Math.sin(this.ang) * this.len
      );
      grd.addColorStop(0, `hsl(${this.hue},80%,82%)`);
      grd.addColorStop(1, `hsla(${this.hue},80%,82%,0)`);
      ctx.strokeStyle = grd; ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(this.x, this.y);
      ctx.lineTo(this.x - Math.cos(this.ang)*this.len, this.y - Math.sin(this.ang)*this.len);
      ctx.stroke();
      ctx.restore();
    }
  }

  const particles = Array.from({ length: 75 }, () => new Particle(true));
  const comets    = Array.from({ length: 3 },  () => new Comet());
  let   frame     = 0;

  function draw() {
    ctx.clearRect(0, 0, W, H);
    frame++;
    if (frame % 190 === 0) {
      const c = comets.find(c => !c.active);
      if (c) c.activate();
    }
    particles.forEach(p => { p.update(); p.draw(); });
    comets.forEach(c => { c.update(); c.draw(); });
    requestAnimationFrame(draw);
  }
  draw();
}

// ── INIT ───────────────────────────────────────────────
$("name-input").addEventListener("keydown", e => { if (e.key === "Enter") submitName(); });
renderLeaderboard();
