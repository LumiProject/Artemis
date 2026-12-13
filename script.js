'use strict';

/* =====================================================================
   ✎ PERSONALIZA AQUÍ  (lo único que necesitas editar)
   ===================================================================== */
const CONFIG = {
  nombre: 'Artemis',            // Su nombre o apodo
  de: 'Tu Master',              // Firma de la carta
  retrato: 'retrato.jpg',       // Archivo del retrato (misma carpeta que index.html)
  navidad: { mes: 12, dia: 25 },
  carta: [
    'Cuando vi este retrato terminado, supe que tenía que regalártelo. No por el estilo, ni por Van Gogh, sino porque pintar es tu forma de ver el mundo y quise verte a ti dentro de uno de esos cielos que tanto te gustan.',
    'Gracias por enseñarme a mirar con más color, por tus remolinos de ideas y por convertir lo cotidiano en algo que vale la pena quedarse mirando.',
    'Esta Navidad quiero regalarte una noche estrellada, pero la verdad es que ya vivo dentro de una cada vez que estoy contigo.',
    'Feliz Navidad, Arte. Eres mi artista favorita.'
  ]
};
/* ===================================================================== */

const $  = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const rand = (a, b) => a + Math.random() * (b - a);
const pick = a => a[Math.floor(Math.random() * a.length)];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = matchMedia('(pointer: fine)').matches;

$$('[data-bind="nombre"]').forEach(el => el.textContent = CONFIG.nombre);
$('#portrait').src = CONFIG.retrato;

/* 🔒 BLOQUEO HASTA NAVIDAD */

const DESBLOQUEO = new Date(2026, 11, 25, 0, 0, 0); // año, mes (0=ene, 11=dic), día, hora, min, seg
if (new Date() < DESBLOQUEO) {
  document.body.className = '';
  document.body.innerHTML = `
    <div style="min-height:100vh;display:grid;place-items:center;text-align:center;padding:2rem;
                background:radial-gradient(circle at 50% 40%,#16205c,#0b1030)">
      <div>
        <p class="eyebrow">Un regalo de Navidad</p>
        <h1 style="font-size:clamp(2.2rem,7vw,4.5rem);color:#f4c430;margin:.5rem 0 1rem">
          Aún no es hora, ${CONFIG.nombre} ✦</h1>
        <p style="font-size:1.4rem;margin-bottom:1.5rem">Tu noche estrellada se abre en:</p>
        <p id="lockTimer" style="font-family:'Playfair Display',serif;font-size:clamp(1.6rem,5vw,2.6rem);color:#f6ebcb"></p>
      </div>
    </div>`;
  const pintar = () => {
    const d = DESBLOQUEO - new Date();
    if (d <= 0) return location.reload();
    const t = (n, u) => `${n} ${u}`;
    $('#lockTimer').textContent = [
      t(Math.floor(d / 864e5), 'días'), t(Math.floor(d / 36e5) % 24, 'h'),
      t(Math.floor(d / 6e4) % 60, 'min'), t(Math.floor(d / 1e3) % 60, 's')
    ].join(' · ');
  };
  pintar(); setInterval(pintar, 1000);
  throw new Error('Bloqueada hasta Navidad'); // detiene el resto del script (es normal ver este aviso en la consola)
}

/* =====================================================================
   1) CIELO ANIMADO (campo de flujo estilo pinceladas)
   ===================================================================== */
const sky = $('#sky'), sctx = sky.getContext('2d');
let W, H, particles = [], stars = [];
const SKY_COLORS = ['#2c56b8', '#4a7bd0', '#6c9be0', '#1d3b8b', '#f4c430', '#e8d38a', '#a9c4f0'];

function resizeSky() {
  const d = Math.min(devicePixelRatio || 1, 2);
  W = innerWidth; H = innerHeight;
  sky.width = W * d; sky.height = H * d;
  sctx.setTransform(d, 0, 0, d, 0, 0);
  sctx.fillStyle = '#0b1030'; sctx.fillRect(0, 0, W, H);
  const n = Math.round(Math.min(320, (W * H) / 5500));
  particles = Array.from({ length: n }, newParticle);
  stars = Array.from({ length: Math.round(Math.min(16, W / 90)) }, () => ({
    x: rand(0, W), y: rand(0, H), r: rand(4, 9), ph: rand(0, 6.28), sp: rand(.5, 1.4), depth: rand(.05, .3)
  }));
}
function newParticle() {
  const gold = Math.random() < .14;
  return { x: rand(0, W), y: rand(0, H), px: 0, py: 0, life: rand(80, 260),
    c: gold ? pick(['#f4c430', '#e8d38a']) : pick(SKY_COLORS.slice(0, 4).concat(SKY_COLORS[5])),
    s: rand(.6, 1.5), w: gold ? rand(1.2, 2.2) : rand(1.5, 3) };
}
function flow(x, y, t) {
  return Math.sin(x * .0032 + t * .00018) * 2.2 + Math.cos(y * .0041 - t * .00015) * 2.2 + Math.sin((x + y) * .0017) * 1.3;
}
function drawStars(t) {
  for (const s of stars) {
    const y = (((s.y - scrollY * s.depth) % H) + H) % H;
    const p = .6 + .4 * Math.sin(t * .001 * s.sp + s.ph);
    const g = sctx.createRadialGradient(s.x, y, 0, s.x, y, s.r * 3.4);
    g.addColorStop(0, `rgba(255,240,170,${.9 * p})`);
    g.addColorStop(.3, `rgba(244,196,48,${.32 * p})`);
    g.addColorStop(1, 'rgba(244,196,48,0)');
    sctx.fillStyle = g; sctx.beginPath(); sctx.arc(s.x, y, s.r * 3.4, 0, 7); sctx.fill();
    sctx.strokeStyle = `rgba(255,226,120,${.22 * p})`; sctx.lineWidth = 1.2;
    for (let k = 1; k <= 2; k++) { sctx.beginPath(); sctx.arc(s.x, y, s.r * (1 + k * .7), 0, 7); sctx.stroke(); }
  }
}
function skyFrame(t) {
  if (!document.hidden) {
    sctx.fillStyle = 'rgba(11,16,48,.05)'; sctx.fillRect(0, 0, W, H);
    sctx.lineCap = 'round'; sctx.globalAlpha = .5;
    for (const p of particles) {
      p.px = p.x; p.py = p.y;
      const a = flow(p.x, p.y, t);
      p.x += Math.cos(a) * p.s * 2.2; p.y += Math.sin(a) * p.s * 2.2;
      sctx.strokeStyle = p.c; sctx.lineWidth = p.w;
      sctx.beginPath(); sctx.moveTo(p.px, p.py); sctx.lineTo(p.x, p.y); sctx.stroke();
      if (--p.life < 0 || p.x < -20 || p.x > W + 20 || p.y < -20 || p.y > H + 20) Object.assign(p, newParticle());
    }
    sctx.globalAlpha = 1;
    drawStars(t);
  }
  requestAnimationFrame(skyFrame);
}
resizeSky();
addEventListener('resize', () => { resizeSky(); });
if (reduce) { for (let i = 0; i < 160; i++) skyFrame0(i * 60); drawStars(0); }
else requestAnimationFrame(skyFrame);
function skyFrame0(t) { // un cuadro estático para quien prefiere menos movimiento
  sctx.globalAlpha = .5; sctx.lineCap = 'round';
  for (const p of particles) {
    const a = flow(p.x, p.y, t); const nx = p.x + Math.cos(a) * 14, ny = p.y + Math.sin(a) * 14;
    sctx.strokeStyle = p.c; sctx.lineWidth = p.w; sctx.beginPath(); sctx.moveTo(p.x, p.y); sctx.lineTo(nx, ny); sctx.stroke();
    p.x = (nx + W) % W; p.y = (ny + H) % H;
  }
  sctx.globalAlpha = 1;
}

/* =====================================================================
   2) EFECTOS: confeti, chispas y estrellas
   ===================================================================== */
const fx = $('#fx'), fctx = fx.getContext('2d');
let fparts = [];
function resizeFx() { fx.width = innerWidth; fx.height = innerHeight; }
resizeFx(); addEventListener('resize', resizeFx);

function burst(x, y, n = 90) {
  const cols = ['#f4c430', '#e39b2d', '#6c9be0', '#2c56b8', '#f6ebcb', '#ffffff'];
  for (let i = 0; i < n; i++) {
    const a = rand(0, 6.28), v = rand(3, 11);
    fparts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 4, g: .22, life: rand(70, 150), max: 150,
      size: rand(5, 11), c: pick(cols), rot: rand(0, 6), vr: rand(-.3, .3), shape: Math.random() < .3 ? 'star' : 'rect' });
  }
}
function spark(x, y) {
  fparts.push({ x, y, vx: rand(-.6, .6), vy: rand(-.6, .6), g: .02, life: 36, max: 36, size: rand(2, 5),
    c: pick(['#f4c430', '#ffe9a0', '#6c9be0']), rot: 0, vr: 0, shape: 'dot' });
}
function starPath(c, r) {
  c.beginPath();
  for (let i = 0; i < 10; i++) {
    const rr = i % 2 ? r * .45 : r, a = i * Math.PI / 5 - Math.PI / 2;
    c[i ? 'lineTo' : 'moveTo'](Math.cos(a) * rr, Math.sin(a) * rr);
  }
  c.closePath();
}
(function fxLoop() {
  fctx.clearRect(0, 0, fx.width, fx.height);
  fparts = fparts.filter(p => p.life > 0);
  for (const p of fparts) {
    p.vy += p.g; p.x += p.vx; p.y += p.vy; p.rot += p.vr; p.life--;
    fctx.save(); fctx.globalAlpha = Math.max(0, p.life / p.max);
    fctx.translate(p.x, p.y); fctx.rotate(p.rot); fctx.fillStyle = p.c;
    if (p.shape === 'star') { starPath(fctx, p.size); fctx.fill(); }
    else if (p.shape === 'dot') { fctx.beginPath(); fctx.arc(0, 0, p.size * (p.life / p.max), 0, 7); fctx.fill(); }
    else fctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
    fctx.restore();
  }
  requestAnimationFrame(fxLoop);
})();

let sparkTick = 0;
if (fine && !reduce) addEventListener('pointermove', e => { if (++sparkTick % 3 === 0) spark(e.clientX, e.clientY); });

/* =====================================================================
   3) MÚSICA GENERATIVA (Web Audio, sin archivos)
   ===================================================================== */
let actx, master, musicOn = false, noteTimer;
const SCALE = [220, 261.63, 293.66, 329.63, 392, 440, 523.25, 659.25];
function initAudio() {
  actx = new (window.AudioContext || window.webkitAudioContext)();
  master = actx.createGain(); master.gain.value = 0;
  const delay = actx.createDelay(); delay.delayTime.value = .48;
  const fb = actx.createGain(); fb.gain.value = .42;
  delay.connect(fb); fb.connect(delay);
  master.connect(actx.destination); master.connect(delay); delay.connect(actx.destination);
}
function playNote() {
  if (!musicOn) return;
  const f = pick(SCALE), t = actx.currentTime;
  [['sine', 1, .16], ['triangle', 2, .04]].forEach(([type, mult, vol]) => {
    const o = actx.createOscillator(), g = actx.createGain();
    o.type = type; o.frequency.value = f * mult;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .05);
    g.gain.exponentialRampToValueAtTime(.0001, t + 3.2);
    o.connect(g); g.connect(master); o.start(t); o.stop(t + 3.3);
  });
  noteTimer = setTimeout(playNote, rand(900, 2200));
}
function setMusic(on) {
  const btn = $('#sound');
  if (on) {
    if (!actx) initAudio();
    actx.resume(); musicOn = true;
    master.gain.cancelScheduledValues(actx.currentTime);
    master.gain.linearRampToValueAtTime(.55, actx.currentTime + 2);
    playNote();
  } else if (actx) {
    musicOn = false; clearTimeout(noteTimer);
    master.gain.linearRampToValueAtTime(0, actx.currentTime + .6);
  }
  btn.setAttribute('aria-pressed', on);
}
$('#sound').addEventListener('click', () => setMusic(!musicOn));

/* =====================================================================
   4) INTRO
   ===================================================================== */
$('#enter').addEventListener('click', e => {
  document.body.classList.remove('locked', 'intro-open');
  $('#intro').classList.add('hide');
  const r = e.target.getBoundingClientRect();
  if (!reduce) burst(r.left + r.width / 2, r.top + r.height / 2, 70);
  setMusic(true);
  setTimeout(() => $('#intro').remove(), 1400);
});

/* =====================================================================
   5) SCROLL: barra de progreso, navegación activa y aparición
   ===================================================================== */
const sections = $$('main section[id]');
const navLinks = $$('#topbar nav a');
function onScroll() {
  const h = document.documentElement;
  $('#progress').style.width = (scrollY / (h.scrollHeight - innerHeight) * 100) + '%';
  let cur = '';
  for (const s of sections) if (s.getBoundingClientRect().top < innerHeight * .4) cur = s.id;
  navLinks.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + cur));
}
addEventListener('scroll', onScroll, { passive: true }); onScroll();

const io = new IntersectionObserver(es => es.forEach(en => {
  if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
}), { threshold: .12 });
const observeReveals = () => $$('.reveal:not(.in)').forEach(el => io.observe(el));

/* =====================================================================
   6) CUENTA REGRESIVA A NAVIDAD
   ===================================================================== */
(function countdown() {
  const box = $('#countdown');
  const now = new Date();
  let target = new Date(now.getFullYear(), CONFIG.navidad.mes - 1, CONFIG.navidad.dia, 0, 0, 0);
  function tick() {
    const diff = target - new Date();
    if (diff <= 0) { box.innerHTML = '<span class="cd-msg">¡Feliz Navidad! ✦</span>'; return; }
    const d = Math.floor(diff / 864e5), h = Math.floor(diff / 36e5) % 24,
          m = Math.floor(diff / 6e4) % 60, s = Math.floor(diff / 1e3) % 60;
    box.innerHTML = [['días', d], ['horas', h], ['min', m], ['seg', s]]
      .map(([l, v]) => `<div class="cd"><b>${String(v).padStart(2, '0')}</b><span>${l}</span></div>`).join('');
    setTimeout(tick, 1000);
  }
  tick();
})();

/* =====================================================================
   7) RETRATO: pintura fresca que se borra
   ===================================================================== */
const frame = $('#frame'), inner = $('#frameInner'), cover = $('#cover'), cctx = cover.getContext('2d');
let cw, ch, revealed = false, lastPt = null, lastCheck = 0;

$('#portrait').addEventListener('error', () => inner.classList.add('no-img'));

function paintCover() {
  const r = inner.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2);
  cw = r.width; ch = r.height;
  cover.width = cw * d; cover.height = ch * d;
  cctx.setTransform(d, 0, 0, d, 0, 0);
  cctx.globalCompositeOperation = 'source-over';
  const g = cctx.createLinearGradient(0, 0, cw, ch);
  g.addColorStop(0, '#0f2260'); g.addColorStop(.5, '#1d3b8b'); g.addColorStop(1, '#0b1030');
  cctx.fillStyle = g; cctx.fillRect(0, 0, cw, ch);
  cctx.lineCap = 'round';
  const pal = ['#2c56b8', '#4a7bd0', '#6c9be0', '#1d3b8b', '#f4c430', '#e8d38a', '#10265e'];
  for (let i = 0; i < 2200; i++) {
    const x = rand(0, cw), y = rand(0, ch);
    const a = Math.sin(x * .014) * 1.6 + Math.cos(y * .017) * 1.6;
    const len = rand(26, 70);
    cctx.strokeStyle = Math.random() < .08 ? pick(['#f4c430', '#e8d38a']) : pick(pal);
    cctx.globalAlpha = rand(.55, .95); cctx.lineWidth = rand(5, 13);
    cctx.beginPath(); cctx.moveTo(x, y);
    cctx.quadraticCurveTo(x + Math.cos(a) * len / 2 + rand(-10, 10), y + Math.sin(a) * len / 2 + rand(-10, 10),
      x + Math.cos(a + .6) * len, y + Math.sin(a + .6) * len);
    cctx.stroke();
  }
  cctx.globalAlpha = 1;
  // luna y estrellas pintadas
  [[.78, .16, 26], [.2, .3, 14], [.55, .62, 18], [.3, .82, 12]].forEach(([fx_, fy, rr]) => {
    const x = fx_ * cw, y = fy * ch;
    const gg = cctx.createRadialGradient(x, y, 0, x, y, rr * 2.6);
    gg.addColorStop(0, 'rgba(255,240,170,.95)'); gg.addColorStop(.4, 'rgba(244,196,48,.45)'); gg.addColorStop(1, 'rgba(244,196,48,0)');
    cctx.fillStyle = gg; cctx.beginPath(); cctx.arc(x, y, rr * 2.6, 0, 7); cctx.fill();
  });
  cctx.fillStyle = 'rgba(255,243,176,.9)'; cctx.font = `italic ${Math.max(18, cw * .055)}px "Cormorant Garamond",serif`;
  cctx.textAlign = 'center'; cctx.fillText('Pasa tu mano por aquí…', cw / 2, ch / 2);
}

function eraseAt(x, y) {
  cctx.globalCompositeOperation = 'destination-out';
  const rad = Math.max(30, cw * .075);
  const g = cctx.createRadialGradient(x, y, rad * .25, x, y, rad);
  g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)');
  cctx.fillStyle = g; cctx.beginPath(); cctx.arc(x, y, rad, 0, 7); cctx.fill();
}
function onErase(e) {
  if (revealed) return;
  const r = cover.getBoundingClientRect();
  const x = e.clientX - r.left, y = e.clientY - r.top;
  if (lastPt) {
    const dx = x - lastPt.x, dy = y - lastPt.y, n = Math.ceil(Math.hypot(dx, dy) / 10);
    for (let i = 1; i <= n; i++) eraseAt(lastPt.x + dx * i / n, lastPt.y + dy * i / n);
  } else eraseAt(x, y);
  lastPt = { x, y };
  const now = performance.now();
  if (now - lastCheck > 250) { lastCheck = now; checkProgress(); }
}
function checkProgress() {
  const d = cctx.getImageData(0, 0, cover.width, cover.height).data;
  let clear = 0, total = 0;
  for (let i = 3; i < d.length; i += 4 * 97) { total++; if (d[i] < 40) clear++; }
  if (clear / total > .5) finishReveal();
}
function finishReveal() {
  if (revealed) return; revealed = true;
  cover.classList.add('gone'); frame.classList.add('done');
  const r = frame.getBoundingClientRect();
  if (!reduce) burst(r.left + r.width / 2, r.top + r.height / 2, 130);
  $('#revealAll').style.visibility = 'hidden';
}
cover.addEventListener('pointermove', onErase);
cover.addEventListener('pointerleave', () => lastPt = null);
cover.addEventListener('pointerup', () => lastPt = null);
$('#revealAll').addEventListener('click', finishReveal);
paintCover();
let rzT; addEventListener('resize', () => { clearTimeout(rzT); rzT = setTimeout(() => { if (!revealed) paintCover(); }, 200); });

/* =====================================================================
   8) GALERÍA
   ===================================================================== */
const WM = f => `https://commons.wikimedia.org/wiki/Special:FilePath/${f}?width=960`;
const WORKS = [
  { slug: 'noche-estrellada', title: 'La noche estrellada', year: 1889, meta: 'Saint-Rémy-de-Provence · MoMA, Nueva York',
    direct: ['https://live.staticflickr.com/5348/7378043240_18edb6a1c9_b.jpg'],
    file: ['Van_Gogh_-_Starry_Night_-_Google_Art_Project.jpg', 'VanGogh-starry_night.jpg', 'Vincent_van_Gogh_-_Starry_Night_-_Google_Art_Project.jpg'],
    text: 'Pintada desde la ventana de su habitación en el sanatorio de Saint-Rémy. El pueblo es inventado, pero el cielo en movimiento es lo que todos recordamos: una noche que parece respirar.' },
  { slug: 'girasoles', title: 'Los girasoles', year: 1888, meta: 'Arles · Van Gogh Museum, Ámsterdam',
    file: ['Vincent_van_Gogh_-_Sunflowers_(1888,_National_Gallery_London).jpg', 'Van_Gogh_Sunflowers_Neue_Pinakothek_8672.jpg', 'Van_Gogh_Sunflowers_-_VGM_F458.jpg'],
    text: 'Pintó varias versiones para decorar la habitación que esperaba para Gauguin en la Casa Amarilla. Casi todo el cuadro está hecho de amarillos distintos.' },
  { slug: 'cafe-noche', title: 'Terraza de café por la noche', year: 1888, meta: 'Arles · Museo Kröller-Müller, Otterlo',
    file: 'Vincent_Willem_van_Gogh_-_Cafe_Terrace_at_Night_(Yorck).jpg',
    text: 'Una de sus primeras escenas nocturnas con estrellas. Cuentan que la pintó de noche, al aire libre, sin usar negro: solo azules, violetas y amarillos.' },
  { slug: 'lirios', title: 'Los lirios', year: 1889, meta: 'Saint-Rémy · Museo J. Paul Getty, Los Ángeles',
    file: 'Irises-Vincent_van_Gogh.jpg',
    text: 'Pintados durante su primera semana en el sanatorio, con los jardines como modelo. Las líneas ondulantes recuerdan los grabados japoneses que tanto admiraba.' },
  { slug: 'dormitorio', title: 'El dormitorio', year: 1888, meta: 'Arles · Van Gogh Museum, Ámsterdam',
    file: 'Vincent_van_Gogh_-_De_slaapkamer_-_Google_Art_Project.jpg',
    text: 'Su cuarto en la Casa Amarilla, pintado con colores planos para transmitir descanso. Hizo tres versiones: está en Ámsterdam, Chicago y París.' },
  { slug: 'trigal-cuervos', title: 'Campo de trigo con cuervos', year: 1890, meta: 'Auvers-sur-Oise · Van Gogh Museum, Ámsterdam',
    file: 'Vincent_van_Gogh_-_Wheatfield_with_crows_-_Google_Art_Project.jpg',
    text: 'De las últimas semanas de su vida. Un cielo turbulento sobre un trigal dorado, con una fuerza expresiva que anticipó el arte del siglo XX.' },
  { slug: 'autorretrato', title: 'Autorretrato', year: 1889, meta: 'Saint-Rémy · Museo de Orsay, París',
    file: 'Vincent_van_Gogh_-_Self-Portrait_-_Google_Art_Project_(454045).jpg',
    text: 'Se pintó más de treinta veces, en parte porque no podía pagar modelos. Aquí el fondo se arremolina igual que el cielo de sus noches.' }
];

const grid = $('#grid');
WORKS.forEach((w, i) => {
  const b = document.createElement('button');
  b.className = 'card reveal'; b.type = 'button'; b.dataset.i = i;
  b.style.setProperty('--a', `${i * 50}deg`);
  b.style.transitionDelay = `${(i % 4) * 90}ms`;
  b.innerHTML = `<img alt="${w.title}, ${w.year}"><div class="cap"><h3>${w.title}</h3><span>${w.year}</span></div>`;
  const img = $('img', b);
  const srcs = [`img/${w.slug}.jpg`, ...(w.direct || []), ...[].concat(w.file).flatMap(f => [WM(f), WM(f).replace('?width=960', '')])];
  let k = 0, timer;
  const next = () => {
    clearTimeout(timer); k++;
    if (k < srcs.length) load(); else { img.onerror = null; img.onload = null; b.classList.add('noimg'); }
  };
  function load() {
    img.src = srcs[k];
    timer = setTimeout(() => { if (!img.complete || !img.naturalWidth) next(); }, 9000); // si tarda demasiado, prueba la siguiente
  }
  img.onerror = next;
  img.onload = () => clearTimeout(timer);
  load();
  b.addEventListener('click', () => openLb(i));
  if (fine) {
    b.addEventListener('pointermove', e => {
      const r = b.getBoundingClientRect();
      b.style.setProperty('--ry', ((e.clientX - r.left) / r.width - .5) * 14 + 'deg');
      b.style.setProperty('--rx', (.5 - (e.clientY - r.top) / r.height) * 14 + 'deg');
    });
    b.addEventListener('pointerleave', () => { b.style.setProperty('--rx', '0deg'); b.style.setProperty('--ry', '0deg'); });
  }
  grid.appendChild(b);
});
observeReveals();

/* Lightbox */
const lb = $('#lightbox'); let lbI = 0;
function openLb(i) {
  lbI = (i + WORKS.length) % WORKS.length;
  const w = WORKS[lbI], card = grid.children[lbI], src = $('img', card).currentSrc || $('img', card).src;
  const im = $('#lbImg');
  if (card.classList.contains('noimg')) im.removeAttribute('src'); else im.src = src;
  im.alt = w.title;
  $('#lbTitle').textContent = `${w.title} (${w.year})`;
  $('#lbMeta').textContent = w.meta;
  $('#lbText').textContent = w.text;
  lb.hidden = false; document.body.classList.add('locked');
}
function closeLb() { lb.hidden = true; document.body.classList.remove('locked'); }
$('#lbClose').addEventListener('click', closeLb);
$('#lbPrev').addEventListener('click', () => openLb(lbI - 1));
$('#lbNext').addEventListener('click', () => openLb(lbI + 1));
lb.addEventListener('click', e => { if (e.target === lb) closeLb(); });
addEventListener('keydown', e => {
  if (lb.hidden) return;
  if (e.key === 'Escape') closeLb();
  if (e.key === 'ArrowLeft') openLb(lbI - 1);
  if (e.key === 'ArrowRight') openLb(lbI + 1);
});

/* =====================================================================
   9) LIENZO PARA PINTAR
   ===================================================================== */
const pc = $('#paint'), pctx = pc.getContext('2d');
const PAL = ['#1d3b8b', '#2c56b8', '#4a7bd0', '#6c9be0', '#a9c4f0', '#f4c430', '#e39b2d', '#f6ebcb', '#2f7d5b', '#c8553d'];
let color = PAL[2], brush = 'bristle', drawing = false, last = null, history = [];

function initCanvas() {
  const g = pctx.createLinearGradient(0, 0, 0, pc.height);
  g.addColorStop(0, '#0b1030'); g.addColorStop(1, '#1d3b8b');
  pctx.fillStyle = g; pctx.fillRect(0, 0, pc.width, pc.height);
}
initCanvas();

PAL.forEach((c, i) => {
  const b = document.createElement('button');
  b.className = 'sw' + (i === 2 ? ' active' : ''); b.style.background = c;
  b.setAttribute('aria-label', 'Color ' + c); b.type = 'button';
  b.addEventListener('click', () => { color = c; $$('.sw').forEach(s => s.classList.remove('active')); b.classList.add('active'); });
  $('#swatches').appendChild(b);
});
$$('[data-brush]').forEach(b => b.addEventListener('click', () => {
  brush = b.dataset.brush; $$('[data-brush]').forEach(x => x.classList.toggle('active', x === b));
}));

const pos = e => {
  const r = pc.getBoundingClientRect();
  return { x: (e.clientX - r.left) * pc.width / r.width, y: (e.clientY - r.top) * pc.height / r.height };
};
const size = () => +$('#size').value;

function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const c = v => Math.max(0, Math.min(255, v + amt));
  return `rgb(${c(n >> 16)},${c((n >> 8) & 255)},${c(n & 255)})`;
}
function bristle(a, b) {
  const ang = Math.atan2(b.y - a.y, b.x - a.x), nx = -Math.sin(ang), ny = Math.cos(ang), s = size();
  pctx.lineCap = 'round';
  for (let i = -3; i <= 3; i++) {
    const off = i * s / 6 + rand(-1.5, 1.5);
    pctx.strokeStyle = shade(color, rand(-28, 28)); pctx.globalAlpha = rand(.5, .95);
    pctx.lineWidth = Math.max(1.5, s / 6);
    pctx.beginPath(); pctx.moveTo(a.x + nx * off, a.y + ny * off); pctx.lineTo(b.x + nx * off, b.y + ny * off); pctx.stroke();
  }
  pctx.globalAlpha = 1;
}
let swirlT = 0;
function swirl(p) {
  const s = size(); swirlT += .35;
  pctx.lineCap = 'round'; pctx.strokeStyle = shade(color, rand(-20, 20)); pctx.lineWidth = Math.max(2, s / 5);
  pctx.globalAlpha = .85; pctx.beginPath();
  for (let t = 0; t < 4.2; t += .25) {
    const r = s * .35 * t + 2;
    const x = p.x + Math.cos(t + swirlT) * r, y = p.y + Math.sin(t + swirlT) * r;
    t ? pctx.lineTo(x, y) : pctx.moveTo(x, y);
  }
  pctx.stroke(); pctx.globalAlpha = 1;
}
function starAt(p) {
  const s = size() * 1.6;
  const g = pctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, s * 2);
  g.addColorStop(0, 'rgba(255,244,180,.95)'); g.addColorStop(.3, hexA(color, .5)); g.addColorStop(1, hexA(color, 0));
  pctx.fillStyle = g; pctx.beginPath(); pctx.arc(p.x, p.y, s * 2, 0, 7); pctx.fill();
  pctx.strokeStyle = hexA(color, .7); pctx.lineWidth = 2;
  for (let k = 1; k <= 3; k++) { pctx.beginPath(); pctx.arc(p.x, p.y, s * (.5 + k * .5), 0, 7); pctx.stroke(); }
}
function hexA(hex, a) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`;
}
function snapshot() {
  history.push(pctx.getImageData(0, 0, pc.width, pc.height));
  if (history.length > 15) history.shift();
}
pc.addEventListener('pointerdown', e => {
  pc.setPointerCapture(e.pointerId); snapshot(); drawing = true; last = pos(e);
  if (brush === 'star') starAt(last); if (brush === 'swirl') swirl(last);
});
pc.addEventListener('pointermove', e => {
  if (!drawing) return;
  const p = pos(e);
  if (brush === 'bristle') bristle(last, p);
  else if (brush === 'swirl') { if (Math.hypot(p.x - last.x, p.y - last.y) > size() * 1.4) { swirl(p); last = p; } return; }
  else if (brush === 'star') { if (Math.hypot(p.x - last.x, p.y - last.y) > size() * 3) { starAt(p); last = p; } return; }
  last = p;
});
['pointerup', 'pointercancel'].forEach(ev => pc.addEventListener(ev, () => drawing = false));
$('#undo').addEventListener('click', () => { const h = history.pop(); if (h) pctx.putImageData(h, 0, 0); });
$('#clear').addEventListener('click', () => { snapshot(); initCanvas(); });
$('#save').addEventListener('click', () => {
  pc.toBlob(b => {
    const a = document.createElement('a'); a.href = URL.createObjectURL(b);
    a.download = 'mi-noche-estrellada.png'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  });
  const r = $('#save').getBoundingClientRect(); burst(r.left + r.width / 2, r.top, 40);
});

/* =====================================================================
   10) QUIZ
   ===================================================================== */
const QUIZ = [
  { q: '¿En qué año pintó Van Gogh «La noche estrellada»?', o: ['1879', '1889', '1899', '1905'], a: 1,
    e: 'En junio de 1889, durante su estancia en Saint-Rémy-de-Provence.' },
  { q: '¿Qué flor pintó en una serie famosa para decorar la Casa Amarilla?', o: ['Rosas', 'Tulipanes', 'Girasoles', 'Amapolas'], a: 2,
    e: 'Los girasoles de Arles, un festival de amarillos.' },
  { q: '¿En qué país nació Vincent van Gogh?', o: ['Francia', 'Bélgica', 'Alemania', 'Países Bajos'], a: 3,
    e: 'Nació en Zundert, un pueblo del sur de los Países Bajos.' },
  { q: '¿Cómo se llamaba su hermano, que lo apoyó toda la vida?', o: ['Theo', 'Paul', 'Camille', 'Henri'], a: 0,
    e: 'Theo van Gogh le enviaba dinero y conservó cientos de cartas entre ambos.' },
  { q: '¿Qué pintura muestra su propio cuarto en Arles?', o: ['El café de noche', 'El dormitorio', 'La siesta', 'Los comedores de patatas'], a: 1,
    e: 'Hizo tres versiones de «El dormitorio».' }
];
let qi = 0, score = 0, unlocked = false;
const quiz = $('#quiz');
function renderQ() {
  const q = QUIZ[qi];
  quiz.innerHTML = `
    <div class="bar"><i style="width:${qi / QUIZ.length * 100}%"></i></div>
    <p class="q-step">Pregunta ${qi + 1} de ${QUIZ.length}</p>
    <h3 class="q-text">${q.q}</h3>
    <div class="opts">${q.o.map((t, i) => `<button class="opt" data-i="${i}">${t}</button>`).join('')}</div>
    <p class="q-exp" id="qExp"></p>
    <div id="qNext"></div>`;
  $$('.opt', quiz).forEach(b => b.addEventListener('click', () => answer(+b.dataset.i)));
}
function answer(i) {
  const q = QUIZ[qi], opts = $$('.opt', quiz);
  opts.forEach((b, k) => { b.disabled = true; if (k === q.a) b.classList.add('ok'); else if (k === i) b.classList.add('bad'); });
  if (i === q.a) { score++; const r = opts[i].getBoundingClientRect(); burst(r.left + 40, r.top + 20, 25); }
  $('#qExp').textContent = (i === q.a ? '¡Exacto! ' : 'Casi. ') + q.e;
  const last = qi === QUIZ.length - 1;
  $('#qNext').innerHTML = `<button class="btn btn-gold q-next">${last ? 'Ver resultado' : 'Siguiente'}</button>`;
  $('#qNext button').addEventListener('click', () => { qi++; qi < QUIZ.length ? renderQ() : finishQuiz(); });
}
function finishQuiz() {
  const msg = score === QUIZ.length ? 'Sabes de Vincent tanto como de mí. Perfecto.' :
    score >= 3 ? 'Se nota que la artista de la casa eres tú.' : 'Da igual: lo importante es lo que sientes al mirar un cuadro.';
  quiz.innerHTML = `<div class="q-result"><div class="bar"><i style="width:100%"></i></div>
    <p class="q-step">Resultado</p><p class="big">${score} / ${QUIZ.length}</p><p>${msg}</p>
    <p style="margin-top:1rem;color:var(--gold)">El regalo ya está desbloqueado ✦</p>
    <a href="#regalo" class="btn btn-gold" style="margin-top:1.2rem">Ir al regalo</a></div>`;
  unlock();
  burst(innerWidth / 2, innerHeight / 2, 140);
}
function unlock() {
  if (unlocked) return; unlocked = true;
  const g = $('#gift'); g.disabled = false; g.classList.remove('is-locked');
  $('#giftHint').textContent = 'Ábrelo con un clic ✦';
  $('#skip').style.display = 'none';
}
$('#skip').addEventListener('click', unlock);
renderQ();

/* =====================================================================
   11) REGALO + CARTA
   ===================================================================== */
let opened = false, skipType = false;
$('#gift').addEventListener('click', async () => {
  if (opened || !unlocked) return; opened = true;
  const g = $('#gift'); g.classList.add('open');
  const r = g.getBoundingClientRect();
  burst(r.left + r.width / 2, r.top + r.height * .4, 170);
  setTimeout(() => burst(r.left + r.width / 3, r.top + 30, 80), 350);
  setTimeout(() => burst(r.left + r.width * .66, r.top + 30, 80), 600);
  $('#giftTitle').textContent = '¡Feliz Navidad!';
  $('#giftHint').textContent = '';
  const letter = $('#letter'); letter.hidden = false;
  setTimeout(() => letter.scrollIntoView({ behavior: 'smooth', block: 'center' }), 500);
  letter.addEventListener('click', () => skipType = true);
  await typeLetter();
});
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function typeLetter() {
  const body = $('#letterBody'); body.innerHTML = '';
  for (const para of CONFIG.carta) {
    const p = document.createElement('p'); body.appendChild(p); p.classList.add('caret');
    if (reduce) { p.textContent = para; p.classList.remove('caret'); continue; }
    for (let i = 0; i < para.length; i++) {
      if (skipType) { p.textContent = para; break; }
      p.textContent = para.slice(0, i + 1);
      await sleep(para[i] === '.' || para[i] === ',' ? 150 : 24);
    }
    p.classList.remove('caret');
    if (!skipType) await sleep(350);
  }
  $('#sign').textContent = '— ' + CONFIG.de;
  burst(innerWidth / 2, innerHeight * .35, 60);
}
$('#again').addEventListener('click', () => $('#retrato').scrollIntoView({ behavior: 'smooth' }));

/* ---------- cursor interactivo extra: los botones brillan al pasar ---------- */
observeReveals();
