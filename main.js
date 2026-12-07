const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const root = document.documentElement;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = matchMedia('(pointer: fine)').matches;
const rand = (a, b) => a + Math.random() * (b - a);

// Event window in IST
const START = new Date('2027-01-28T09:00:00+05:30');
const END = new Date('2027-01-29T09:00:00+05:30');

/* ---------- loader ---------- */
{
  const loader = $('#loader'), fill = $('#loader-fill'), text = $('#loader-text');
  const steps = ['DECRYPTING SOVEREIGN CHANNEL', 'BYPASSING CASTLE FIREWALL', 'ACCESS GRANTED'];
  let p = 0;
  const id = setInterval(() => {
    p = Math.min(100, p + (reduced ? 100 : rand(5, 13)));
    fill.style.width = p + '%';
    text.textContent = steps[p < 55 ? 0 : p < 100 ? 1 : 2];
    if (p >= 100) { clearInterval(id); setTimeout(() => loader.classList.add('done'), 250); }
  }, 90);
}

/* ---------- title letters ---------- */
let letter = 0;
$$('[data-split]').forEach(word => {
  word.innerHTML = [...word.textContent].map(c => `<span class="ch" style="--i:${letter++ % 7}" aria-hidden="true">${c}</span>`).join('');
});
if (!reduced) setInterval(() => {
  const t = $('.title');
  t.classList.add('glitch');
  setTimeout(() => t.classList.remove('glitch'), 400);
}, 4200);

/* ---------- text scramble ---------- */
const GLYPHS = '!<>-_\\/[]{}=+*^?#ᚠᚢᚦᚨᚱᚲ01';
function scramble(el) {
  if (reduced || el.dataset.busy) return;
  const final = el.dataset.text || (el.dataset.text = el.textContent);
  el.dataset.busy = '1';
  el.setAttribute('aria-label', final);
  let frame = 0;
  const step = () => {
    const done = frame / 1.6;
    el.textContent = [...final].map((c, i) => i < done || c === ' ' ? c : GLYPHS[rand(0, GLYPHS.length) | 0]).join('');
    frame++;
    if (done < final.length) setTimeout(step, 28);
    else { el.textContent = final; delete el.dataset.busy; }
  };
  step();
}
$$('[data-scramble]').forEach(el => el.addEventListener('pointerenter', () => scramble(el)));
$$('.nav nav a').forEach(el => el.addEventListener('pointerenter', () => scramble(el)));

/* ---------- reveal + counters ---------- */
function countUp(el) {
  const to = +el.dataset.count, prefix = el.dataset.prefix || '', t0 = performance.now();
  const tick = now => {
    const k = reduced ? 1 : Math.min(1, (now - t0) / 1600);
    el.textContent = prefix + Math.round(to * (1 - (1 - k) ** 3)).toLocaleString('en-IN');
    if (k < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}
const io = new IntersectionObserver(entries => entries.forEach(e => {
  if (!e.isIntersecting) return;
  io.unobserve(e.target);
  const el = e.target;
  if (el.matches('[data-scramble]')) return scramble(el);
  el.classList.add('in');
  $$('[data-count]', el).forEach(countUp);
}), { threshold: 0.18 });
$$('.reveal, h2[data-scramble]').forEach(el => io.observe(el));

/* ---------- countdown ---------- */
{
  const box = $('#countdown');
  const cells = Object.fromEntries($$('[data-unit]', box).map(b => [b.dataset.unit, b]));
  const update = () => {
    const now = new Date();
    if (now >= START) {
      box.className = 'countdown over';
      box.textContent = now < END ? '⚔ THE SIEGE IS LIVE' : 'The siege has ended.';
      return;
    }
    const s = (START - now) / 1000 | 0;
    const v = { d: s / 86400 | 0, h: (s / 3600 | 0) % 24, m: (s / 60 | 0) % 60, s: s % 60 };
    for (const k in v) {
      const txt = String(v[k]).padStart(2, '0');
      if (cells[k].textContent !== txt) {
        cells[k].textContent = txt;
        cells[k].classList.remove('tick'); void cells[k].offsetWidth; cells[k].classList.add('tick');
      }
    }
    setTimeout(update, 1000);
  };
  update();
}

/* ---------- pointer interactions ---------- */
const mouse = { x: innerWidth / 2, y: innerHeight * 0.4, px: 0, py: 0, speed: 0, down: false, downAt: 0, seen: false };
const cursor = $('#cursor'), dot = $('#cursor-dot');
if (fine && !reduced) root.classList.add('has-cursor');

addEventListener('pointermove', e => {
  mouse.speed = Math.min(80, Math.hypot(e.clientX - mouse.x, e.clientY - mouse.y));
  mouse.x = e.clientX; mouse.y = e.clientY; mouse.seen = true;
  root.style.setProperty('--mx', e.clientX + 'px');
  root.style.setProperty('--my', e.clientY + 'px');
  dot.style.transform = `translate(${e.clientX}px,${e.clientY}px)`;
  cursor.classList.toggle('hot', !!e.target.closest('a,button,.tilt,.portrait,.ch'));
  if (!reduced) {
    const n = Math.min(4, 1 + mouse.speed / 14 | 0);
    for (let i = 0; i < n; i++) spark(e.clientX, e.clientY, rand(-.6, .6), rand(-.4, 1), rand(.4, .9));
  }
}, { passive: true });

if (!reduced) {
  // 3D tilt with glare
  $$('.tilt, .portrait').forEach(el => {
    const max = el.matches('.poster,.frame,.portrait') ? 9 : 14;
    el.addEventListener('pointermove', e => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      el.style.setProperty('--ry', (x - .5) * max + 'deg');
      el.style.setProperty('--rx', (.5 - y) * max + 'deg');
      el.style.setProperty('--gx', x * 100 + '%');
      el.style.setProperty('--gy', y * 100 + '%');
    });
    el.addEventListener('pointerleave', () => {
      el.style.setProperty('--rx', '0deg'); el.style.setProperty('--ry', '0deg');
    });
    el.addEventListener('pointerenter', () => {
      const r = el.getBoundingClientRect();
      for (let i = 0; i < 12; i++) spark(rand(r.left, r.right), r.top, rand(-1, 1), rand(-2, 0), rand(.4, .8), '#e0b13e');
    });
  });

  // magnetic buttons
  $$('.magnetic').forEach(el => {
    el.addEventListener('pointermove', e => {
      const r = el.getBoundingClientRect();
      el.style.translate = `${(e.clientX - r.left - r.width / 2) * .22}px ${(e.clientY - r.top - r.height / 2) * .35}px`;
      el.style.setProperty('--bx', e.clientX - r.left + 'px');
      el.style.setProperty('--by', e.clientY - r.top + 'px');
    });
    el.addEventListener('pointerleave', () => el.style.translate = '');
    el.addEventListener('pointerenter', () => {
      const r = el.getBoundingClientRect();
      bolt(mouse.x, mouse.y, r.left + r.width / 2, r.top + r.height / 2);
    });
  });
}

// portrait speaks
{
  const quotes = ['“You dare approach?”', '“Your encryption is beneath me.”', '“Capture my flag. I insist you try.”', '“Twenty-four hours. You will need every one.”', '“Register. That is not a request.”'];
  const portrait = $('#portrait'), quote = $('#quote');
  let q = 0;
  const speak = () => { quote.textContent = quotes[q++ % quotes.length]; delete quote.dataset.text; scramble(quote); };
  portrait.addEventListener('pointerenter', speak);
  portrait.addEventListener('click', () => {
    speak();
    portrait.classList.add('lit');
    setTimeout(() => portrait.classList.remove('lit'), 900);
    const r = portrait.getBoundingClientRect();
    for (const ex of [.35, .46]) for (let i = 0; i < 3; i++)
      bolt(r.left + r.width * ex, r.top + r.height * .27, rand(0, innerWidth), rand(0, innerHeight));
  });
}

// click shockwave, hold to charge
addEventListener('pointerdown', e => {
  if (reduced || e.button !== 0) return;
  mouse.down = true; mouse.downAt = performance.now();
  mouse.x = e.clientX; mouse.y = e.clientY;
  cursor.classList.add('down');
  rings.push({ x: e.clientX, y: e.clientY, r: 4, a: 1, v: 9 });
  for (let i = 0; i < 4; i++) bolt(e.clientX, e.clientY, e.clientX + rand(-150, 150), e.clientY + rand(-150, 150));
});
function release() {
  if (!mouse.down) return;
  mouse.down = false;
  cursor.classList.remove('down');
  const charge = Math.min(1, (performance.now() - mouse.downAt) / 1500);
  if (charge > .3) blast(mouse.x, mouse.y, charge);
}
addEventListener('pointerup', release);
addEventListener('pointercancel', () => { mouse.down = false; cursor.classList.remove('down'); });
addEventListener('dblclick', e => !reduced && runes.push({ x: e.clientX, y: e.clientY, t: 0 }));

function blast(x, y, power) {
  rings.push({ x, y, r: 10, a: 1, v: 10 + 18 * power });
  for (let i = 0; i < 150 * power; i++) {
    const a = rand(0, Math.PI * 2), v = rand(2, 14 * power);
    spark(x, y, Math.cos(a) * v, Math.sin(a) * v, rand(.5, 1.4));
  }
  for (let i = 0; i < 10 * power; i++) bolt(x, y, x + rand(-500, 500), y + rand(-500, 500));
  document.body.classList.add('quake');
  setTimeout(() => document.body.classList.remove('quake'), 1400 * power);
}

// secret word
let typed = '';
addEventListener('keydown', e => {
  if (e.target.matches('input') || e.key.length !== 1) return;
  typed = (typed + e.key.toLowerCase()).slice(-4);
  if (typed !== 'doom' || reduced) return;
  document.body.classList.add('doom');
  blast(innerWidth / 2, innerHeight / 2, 1);
  for (let i = 0; i < 8; i++) setTimeout(() => bolt(rand(0, innerWidth), 0, rand(0, innerWidth), innerHeight), i * 180);
  setTimeout(() => document.body.classList.remove('doom'), 5000);
});

// register: portal transition, then redirect
$$('.register').forEach(a => a.addEventListener('click', e => {
  if (reduced || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
  e.preventDefault();
  if (!e.clientX) { root.style.setProperty('--mx', '50vw'); root.style.setProperty('--my', '50vh'); }
  $('#portal').classList.add('open');
  setTimeout(() => location.assign(a.href), 600);
}));
// coming back with the browser's Back button
addEventListener('pageshow', () => $('#portal').classList.remove('open'));

// banner lightbox
const box = $('#lightbox');
$('#poster').addEventListener('click', () => box.showModal());
box.addEventListener('click', e => e.target === box && box.close());

/* ---------- warm-up puzzle ---------- */
{
  const FLAG = 'CIPHERA{kneel_before_the_cipher}';
  $('#cipher').textContent = btoa(FLAG);
  const out = $('#flag-out'), term = $('.terminal');
  $('#hint').addEventListener('click', () => out.textContent = '> Sixty-four is a fine base for an empire.');
  $('#flag-form').addEventListener('submit', e => {
    e.preventDefault();
    if ($('#flag-input').value.trim() === FLAG) {
      out.textContent = '> ACCESS GRANTED. You are worthy. Now register.';
      const r = term.getBoundingClientRect();
      if (!reduced) blast(r.left + r.width / 2, r.top + r.height / 2, .8);
    } else {
      out.textContent = '> ACCESS DENIED. Pathetic.';
      term.classList.remove('shake'); void term.offsetWidth; term.classList.add('shake');
    }
  });
}

/* ---------- scroll ---------- */
let lastY = scrollY, scrollKick = 0;
const nav = $('.nav'), progress = $('#progress'), timeline = $('.timeline');
function onScroll() {
  const y = scrollY, max = root.scrollHeight - innerHeight;
  progress.style.transform = `scaleX(${max ? y / max : 0})`;
  nav.classList.toggle('hide', y > lastY && y > 300);
  scrollKick = Math.min(30, scrollKick + Math.abs(y - lastY) * .08);
  lastY = y;
  const r = timeline.getBoundingClientRect();
  timeline.style.setProperty('--fill', Math.max(0, Math.min(100, (innerHeight * .7 - r.top) / r.height * 100)) + '%');
}
addEventListener('scroll', onScroll, { passive: true });
onScroll();

/* ---------- canvases ---------- */
const bg = $('#bg'), fx = $('#fx');
const bctx = bg.getContext('2d'), ctx = fx.getContext('2d');
const sparks = [], bolts = [], rings = [], runes = [];
let W, H, embers = [], columns = [];

function spark(x, y, vx, vy, life, color) {
  if (reduced || sparks.length > 500) return;
  sparks.push({ x, y, vx, vy, life, max: life, color: color || (Math.random() < .8 ? '#39ff88' : '#d6ffe6'), size: rand(1, 3) });
}
function bolt(x1, y1, x2, y2) {
  if (reduced) return;
  const pts = [[x1, y1]], n = 9;
  for (let i = 1; i < n; i++) {
    const k = i / n;
    pts.push([x1 + (x2 - x1) * k + rand(-22, 22), y1 + (y2 - y1) * k + rand(-22, 22)]);
  }
  pts.push([x2, y2]);
  bolts.push({ pts, a: 1 });
}

function resize() {
  const dpr = Math.min(devicePixelRatio || 1, 1.5);
  W = innerWidth; H = innerHeight;
  for (const [c, g] of [[bg, bctx], [fx, ctx]]) {
    c.width = W * dpr; c.height = H * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  embers = Array.from({ length: Math.min(90, W / 14 | 0) }, () => ({ x: rand(0, W), y: rand(0, H), r: rand(.6, 2.4), v: rand(.15, .8), p: rand(0, 6) }));
  columns = Array.from({ length: W / 46 | 0 }, (_, i) => ({ x: i * 46 + 20, y: rand(-H, H), v: rand(.5, 1.6) }));
}
addEventListener('resize', resize);
resize();

function drawBackground(t) {
  bctx.clearRect(0, 0, W, H);
  // falling cipher glyphs
  bctx.font = '14px monospace';
  for (const c of columns) {
    c.y += c.v + scrollKick * .5;
    if (c.y > H + 160) c.y = rand(-300, 0);
    for (let i = 0; i < 9; i++) {
      const y = c.y - i * 18;
      const near = Math.max(0, 1 - Math.hypot(c.x - mouse.x, y - mouse.y) / 180);
      bctx.fillStyle = `rgba(57,255,136,${(.13 - i * .013) + near * .45})`;
      bctx.fillText(GLYPHS[(i * 7 + (t / 260 | 0) + c.x) % GLYPHS.length], c.x, y);
    }
  }
  // embers, pushed away by the mouse, with links to the pointer
  for (const p of embers) {
    p.y -= p.v + scrollKick * .2;
    p.x += Math.sin(t / 900 + p.p) * .3;
    const dx = p.x - mouse.x, dy = p.y - mouse.y, d = Math.hypot(dx, dy) || 1;
    if (d < 110) { p.x += dx / d * 2.4; p.y += dy / d * 2.4; }
    if (p.y < -10) { p.y = H + 10; p.x = rand(0, W); }
    bctx.fillStyle = 'rgba(120,255,175,.6)';
    bctx.beginPath(); bctx.arc(p.x, p.y, p.r, 0, 7); bctx.fill();
    if (mouse.seen && d < 190) {
      bctx.strokeStyle = `rgba(57,255,136,${.3 * (1 - d / 190)})`;
      bctx.beginPath(); bctx.moveTo(p.x, p.y); bctx.lineTo(mouse.x, mouse.y); bctx.stroke();
    }
  }
}

function drawEffects(t) {
  ctx.clearRect(0, 0, W, H);

  if (mouse.down) {
    const k = Math.min(1, (performance.now() - mouse.downAt) / 1500);
    const R = 20 + 55 * k;
    const g = ctx.createRadialGradient(mouse.x, mouse.y, 0, mouse.x, mouse.y, R);
    g.addColorStop(0, `rgba(214,255,230,${.4 + k * .5})`); g.addColorStop(1, 'rgba(57,255,136,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(mouse.x, mouse.y, R, 0, 7); ctx.fill();
    // energy drawn inward
    const a = rand(0, 7);
    spark(mouse.x + Math.cos(a) * 90, mouse.y + Math.sin(a) * 90, -Math.cos(a) * 4, -Math.sin(a) * 4, .35);
    if (Math.random() < k * .5) bolt(mouse.x, mouse.y, mouse.x + rand(-90, 90), mouse.y + rand(-90, 90));
  }

  for (let i = sparks.length - 1; i >= 0; i--) {
    const s = sparks[i];
    s.x += s.vx; s.y += s.vy; s.vx *= .96; s.vy *= .96; s.life -= .022;
    if (s.life <= 0) { sparks.splice(i, 1); continue; }
    ctx.globalAlpha = s.life / s.max;
    ctx.fillStyle = s.color;
    ctx.beginPath(); ctx.arc(s.x, s.y, s.size, 0, 7); ctx.fill();
  }
  ctx.globalAlpha = 1;

  ctx.shadowColor = '#39ff88'; ctx.shadowBlur = 14;
  for (let i = bolts.length - 1; i >= 0; i--) {
    const b = bolts[i];
    ctx.strokeStyle = `rgba(200,255,220,${b.a})`; ctx.lineWidth = 2 * b.a;
    ctx.beginPath(); b.pts.forEach(([x, y], j) => j ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke();
    if ((b.a -= .07) <= 0) bolts.splice(i, 1);
  }
  for (let i = rings.length - 1; i >= 0; i--) {
    const r = rings[i];
    ctx.strokeStyle = `rgba(57,255,136,${r.a})`; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(r.x, r.y, r.r, 0, 7); ctx.stroke();
    r.r += r.v; r.a -= .028;
    if (r.a <= 0) rings.splice(i, 1);
  }
  // double-click rune circle
  for (let i = runes.length - 1; i >= 0; i--) {
    const q = runes[i];
    q.t += .012;
    if (q.t >= 1) { runes.splice(i, 1); continue; }
    const R = 90 * Math.min(1, q.t * 4);
    ctx.save();
    ctx.translate(q.x, q.y); ctx.rotate(t / 500);
    ctx.globalAlpha = 1 - q.t;
    ctx.strokeStyle = ctx.fillStyle = '#39ff88'; ctx.lineWidth = 1.5;
    for (const s of [1, .72]) { ctx.beginPath(); ctx.arc(0, 0, R * s, 0, 7); ctx.stroke(); }
    ctx.beginPath();
    for (let k = 0; k <= 5; k++) {
      const a = k * Math.PI * 4 / 5;
      ctx[k ? 'lineTo' : 'moveTo'](Math.cos(a) * R * .72, Math.sin(a) * R * .72);
    }
    ctx.stroke();
    ctx.font = '13px monospace';
    for (let k = 0; k < 12; k++) { ctx.rotate(Math.PI / 6); ctx.fillText(GLYPHS[GLYPHS.length - 8 + k % 6], -4, -R * .81); }
    ctx.restore();
  }
  ctx.shadowBlur = 0;
}

/* ---------- main loop ---------- */
const art = $('.hero-art'), marquee = $('.marquee-track');
marquee.innerHTML = marquee.innerHTML.repeat(4);
let ringX = mouse.x, ringY = mouse.y, artX = 0, artY = 0, mq = 0;
function frame(t) {
  ringX += (mouse.x - ringX) * .18; ringY += (mouse.y - ringY) * .18;
  cursor.style.transform = `translate(${ringX}px,${ringY}px)`;

  // hero parallax
  const depth = +art.dataset.depth;
  artX += ((mouse.x / W - .5) * -depth - artX) * .06;
  artY += ((mouse.y / H - .5) * -depth - artY) * .06;
  art.style.translate = `${artX}px ${artY}px`;

  // marquee speeds up with scrolling
  const unit = marquee.firstElementChild.offsetWidth;
  mq = (mq + 1 + scrollKick) % unit;
  marquee.style.transform = `translateX(${-mq}px)`;

  scrollKick *= .92;
  drawBackground(t);
  drawEffects(t);
  requestAnimationFrame(frame);
}
if (!reduced) requestAnimationFrame(frame);

// idle lightning
if (!reduced) setInterval(() => {
  if (document.hidden || Math.random() > .5) return;
  const x = rand(0, W);
  bolt(x, 0, x + rand(-120, 120), rand(H * .2, H * .55));
}, 2600);
