// Theme toggle (dark / light), remembered between visits
const root = document.documentElement;
const toggle = document.getElementById('themeToggle');
const isLight = () => root.dataset.theme === 'light';
function syncToggle() {
  toggle.setAttribute('aria-pressed', isLight());
  toggle.setAttribute('aria-label', isLight() ? 'Switch to dark theme' : 'Switch to light theme');
}
toggle.addEventListener('click', () => {
  root.dataset.theme = isLight() ? 'dark' : 'light';
  try { localStorage.setItem('theme', root.dataset.theme); } catch (e) {}
  syncToggle();
});
syncToggle();

// Footer year
document.getElementById('year').textContent = new Date().getFullYear();

// Typing effect for the role line
const roles = ['Graphic Designer', 'Virtual Assistant', 'Researcher'];
const typed = document.getElementById('typed');
let r = 0, c = 0, deleting = false;
function type() {
  const word = roles[r];
  typed.textContent = word.slice(0, c);
  if (!deleting && c === word.length) { deleting = true; return setTimeout(type, 1400); }
  if (deleting && c === 0) { deleting = false; r = (r + 1) % roles.length; }
  c += deleting ? -1 : 1;
  setTimeout(type, deleting ? 40 : 85);
}
type();

// 3D tilt on the photo
const tilt = document.getElementById('tilt');
document.addEventListener('mousemove', e => {
  const x = (e.clientX / innerWidth - 0.5) * 2;
  const y = (e.clientY / innerHeight - 0.5) * 2;
  tilt.style.transform = `perspective(900px) rotateY(${x * 10}deg) rotateX(${-y * 10}deg)`;
});

// Scroll reveal + stat counters
const counted = new WeakSet();
const io = new IntersectionObserver(entries => {
  entries.forEach(en => {
    if (!en.isIntersecting) return;
    en.target.classList.add('show');
    en.target.querySelectorAll('[data-count]').forEach(el => {
      if (counted.has(el)) return;
      counted.add(el);
      const end = +el.dataset.count;
      let n = 0;
      const t = setInterval(() => {
        el.textContent = ++n;
        if (n >= end) clearInterval(t);
      }, 700 / end);
    });
  });
}, { threshold: 0.2 });
document.querySelectorAll('.block').forEach(s => { s.classList.add('reveal'); io.observe(s); });

// Animated particle network background
const cv = document.getElementById('bg');
const ctx = cv.getContext('2d');
let W, H, pts = [];
const mouse = { x: -999, y: -999 };
function resize() {
  W = cv.width = innerWidth;
  H = cv.height = innerHeight;
  pts = Array.from({ length: Math.min(90, Math.floor(W / 16)) }, () => ({
    x: Math.random() * W, y: Math.random() * H,
    vx: (Math.random() - 0.5) * 0.4, vy: (Math.random() - 0.5) * 0.4
  }));
}
addEventListener('resize', resize);
addEventListener('mousemove', e => { mouse.x = e.clientX; mouse.y = e.clientY; });
resize();

const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
function draw() {
  ctx.clearRect(0, 0, W, H);
  const g = ctx.createRadialGradient(W * 0.75, H * 0.3, 0, W * 0.75, H * 0.3, W * 0.6);
  g.addColorStop(0, isLight() ? 'rgba(106,69,232,.12)' : 'rgba(138,99,255,.18)');
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  pts.forEach((p, i) => {
    if (!still) { p.x += p.vx; p.y += p.vy; }
    if (p.x < 0 || p.x > W) p.vx *= -1;
    if (p.y < 0 || p.y > H) p.vy *= -1;
    ctx.beginPath();
    ctx.arc(p.x, p.y, 1.6, 0, 7);
    ctx.fillStyle = isLight() ? 'rgba(7,136,189,.8)' : 'rgba(77,227,255,.8)';
    ctx.fill();
    for (let j = i + 1; j < pts.length; j++) {
      const q = pts[j], d = Math.hypot(p.x - q.x, p.y - q.y);
      if (d < 130) {
        ctx.strokeStyle = `rgba(${isLight() ? '106,69,232' : '138,99,255'},${0.35 * (1 - d / 130)})`;
        ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke();
      }
    }
    const m = Math.hypot(p.x - mouse.x, p.y - mouse.y);
    if (m < 160) {
      ctx.strokeStyle = `rgba(255,79,216,${0.5 * (1 - m / 160)})`;
      ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke();
    }
  });
  if (!still) requestAnimationFrame(draw);
}
draw();