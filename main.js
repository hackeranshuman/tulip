/* ============================================================
   TULIP LOVE — main.js
   Scroll-driven tulip grow/shrink + ambient effects
============================================================ */

'use strict';

/* ── Tulip colour palettes ────────────────────────────────── */
const PALETTES = [
  { outer: ['#f06292','#e91e63','#ad1457'], inner: '#fce4ec', glow: '#e91e63' },  // hot pink
  { outer: ['#ce93d8','#9c27b0','#6a1b9a'], inner: '#f3e5f5', glow: '#9c27b0' },  // violet
  { outer: ['#ffb74d','#ff9800','#e65100'], inner: '#fff8e1', glow: '#ff9800' },  // amber
  { outer: ['#ef5350','#f44336','#b71c1c'], inner: '#ffebee', glow: '#f44336' },  // red
  { outer: ['#4dd0e1','#00bcd4','#006064'], inner: '#e0f7fa', glow: '#00bcd4' },  // teal
  { outer: ['#fff176','#fdd835','#f9a825'], inner: '#fffde7', glow: '#fdd835' },  // yellow
  { outer: ['#f48fb1','#ce93d8','#7b1fa2'], inner: '#fce4ec', glow: '#e91e63' },  // rose-violet
  { outer: ['#80cbc4','#26a69a','#004d40'], inner: '#e0f2f1', glow: '#26a69a' },  // mint
  { outer: ['#ffab91','#ff7043','#bf360c'], inner: '#fbe9e7', glow: '#ff7043' },  // coral
];

/* ── Build one tulip SVG-ish DOM structure ─────────────────── */
function buildTulip(palette, stemHeight = 110) {
  const wrap = document.createElement('div');
  wrap.className = 'tulip';

  /* Head */
  const head = document.createElement('div');
  head.className = 'tulip-head';
  const hw = 56, hh = 70;
  head.style.cssText = `width:${hw}px;height:${hh}px;`;

  const pw = 22, ph = 44;
  const petals = [
    { x: 0,            angle: '-42deg', open: '-42deg translateX(-5px)', z: 1 },
    { x: hw - pw,      angle: '42deg',  open: '42deg translateX(5px)',  z: 1 },
    { x: 8,            angle: '-14deg', open: '-14deg',                  z: 2 },
    { x: hw - pw - 8,  angle: '14deg',  open: '14deg',                   z: 2 },
  ];

  petals.forEach((p, i) => {
    const el = document.createElement('div');
    el.className = 'petal';
    el.style.cssText = `
      width:${pw}px; height:${ph}px;
      left:${p.x}px; bottom:0;
      background: linear-gradient(160deg, ${palette.outer[0]}, ${palette.outer[1]}, ${palette.outer[2]});
      z-index:${p.z};
      --petal-idle: rotate(0deg);
      --petal-open: rotate(${p.open});
    `;
    head.appendChild(el);
  });

  /* Inner petal */
  const inner = document.createElement('div');
  inner.className = 'petal-inner';
  inner.style.cssText = `
    width:${pw - 4}px; height:${ph - 8}px;
    background: linear-gradient(180deg, ${palette.inner}, ${palette.outer[0]});
    z-index:3;
  `;
  head.appendChild(inner);

  /* Stamen */
  const stamen = document.createElement('div');
  stamen.className = 'stamen';
  head.appendChild(stamen);

  /* Set color for glow */
  head.style.color = palette.glow;

  /* Stem */
  const stem = document.createElement('div');
  stem.className = 'tulip-stem';
  stem.style.height = stemHeight + 'px';

  /* Leaves */
  const ll = document.createElement('div');
  ll.className = 'tulip-leaf left';
  const lr = document.createElement('div');
  lr.className = 'tulip-leaf right';
  stem.appendChild(ll);
  stem.appendChild(lr);

  wrap.appendChild(head);
  wrap.appendChild(stem);
  return wrap;
}

/* ── Populate a garden stage ──────────────────────────────── */
function populateGarden(stageId, count, palettes) {
  const stage = document.getElementById(stageId);
  if (!stage) return [];

  const tulips = [];
  const ground = stage.querySelector('.ground-line');

  for (let i = 0; i < count; i++) {
    const palette = palettes[i % palettes.length];
    const stems = [80, 110, 95, 125, 100, 115, 90];
    const tulip = buildTulip(palette, stems[i % stems.length]);
    // Insert before ground-line
    stage.insertBefore(tulip, ground);
    tulips.push(tulip);
  }
  return tulips;
}

/* ── Scroll-driven grow/shrink ───────────────────────────── */
function setupScrollGarden(stageId, tulips) {
  const stage = document.getElementById(stageId);
  if (!stage) return;

  function update() {
    const rect = stage.getBoundingClientRect();
    const wh = window.innerHeight;

    // progress: 0 = stage just entered view top, 1 = stage leaving
    const visibleTop   = Math.max(0, wh - rect.top);
    const totalTravel  = wh + rect.height;
    const rawProgress  = visibleTop / totalTravel;
    const progress     = Math.max(0, Math.min(1, rawProgress));

    // Bloom window: 0.1 → 0.7 grow, 0.7 → 1.0 shrink
    const BLOOM_START = 0.08;
    const BLOOM_PEAK  = 0.55;
    const BLOOM_END   = 1.0;

    tulips.forEach((tulip, i) => {
      const offset = (i / tulips.length) * 0.18; // stagger
      const p = Math.max(0, progress - offset);

      let scale, opacity;
      if (p < BLOOM_START) {
        scale   = 0.05 + (p / BLOOM_START) * 0.15;
        opacity = p / BLOOM_START * 0.3;
      } else if (p < BLOOM_PEAK) {
        const t = (p - BLOOM_START) / (BLOOM_PEAK - BLOOM_START);
        scale   = 0.2 + t * 0.8;
        opacity = 0.3 + t * 0.7;
      } else if (p < BLOOM_END) {
        const t = (p - BLOOM_PEAK) / (BLOOM_END - BLOOM_PEAK);
        scale   = 1 - t * 0.85;
        opacity = 1 - t * 0.75;
      } else {
        scale   = 0.05;
        opacity = 0.05;
      }

      tulip.style.transform = `scaleY(${Math.max(0.04, scale)})`;
      tulip.style.opacity   = Math.max(0, opacity);

      if (scale > 0.75) tulip.classList.add('grown');
      else               tulip.classList.remove('grown');
    });
  }

  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update, { passive: true });
  update();
}

/* ── Hero sparkles ───────────────────────────────────────── */
function buildSparkles() {
  const container = document.getElementById('heroSparkles');
  if (!container) return;
  const colors = ['#e91e8c','#9c27b0','#ffd54f','#00e5cc','#f48fb1'];
  for (let i = 0; i < 38; i++) {
    const sp = document.createElement('div');
    sp.className = 'sparkle';
    const sz = 2 + Math.random() * 4;
    sp.style.cssText = `
      width:${sz}px; height:${sz}px;
      background:${colors[i % colors.length]};
      top:${Math.random() * 100}%;
      left:${Math.random() * 100}%;
      animation-delay:${Math.random() * 4}s;
      animation-duration:${2 + Math.random() * 3}s;
      box-shadow: 0 0 ${sz * 2}px ${colors[i % colors.length]};
    `;
    container.appendChild(sp);
  }
}

/* ── Floating hearts in letter section ───────────────────── */
function buildHearts() {
  const container = document.getElementById('heartsBg');
  if (!container) return;
  const symbols = ['♥','❤','🩷','💕','💖','💗'];
  const colors  = ['#e91e8c','#f48fb1','#ce93d8','#ffd54f'];

  function spawn() {
    const h = document.createElement('div');
    h.className = 'heart-float';
    h.textContent = symbols[Math.floor(Math.random() * symbols.length)];
    const dur = 5 + Math.random() * 5;
    h.style.cssText = `
      left: ${5 + Math.random() * 90}%;
      bottom: ${Math.random() * 20}%;
      color: ${colors[Math.floor(Math.random() * colors.length)]};
      font-size: ${10 + Math.random() * 12}px;
      animation-duration: ${dur}s;
      animation-delay: ${Math.random() * 2}s;
    `;
    container.appendChild(h);
    setTimeout(() => h.remove(), (dur + 2.5) * 1000);
  }

  // Only spawn when letter section is in view
  const observer = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        spawn();
        const iv = setInterval(spawn, 1400);
        observer._iv = iv;
      } else {
        clearInterval(observer._iv);
      }
    });
  }, { threshold: 0.1 });

  const section = document.querySelector('.letter-section');
  if (section) observer.observe(section);
}

/* ── Reveal letter card on scroll ───────────────────────── */
function setupLetterReveal() {
  const card = document.querySelector('.letter-wrap');
  if (!card) return;
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) card.classList.add('revealed'); });
  }, { threshold: 0.12 });
  io.observe(card);
}

/* ── INIT ─────────────────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', () => {
  /* Shuffle palette so rows look different */
  const p1 = [...PALETTES];
  const p2 = [...PALETTES].reverse();

  const row1 = populateGarden('gardenStage',  9, p1);
  const row2 = populateGarden('gardenStage2', 7, p2);

  setupScrollGarden('gardenStage',  row1);
  setupScrollGarden('gardenStage2', row2);

  buildSparkles();
  buildHearts();
  setupLetterReveal();
});
