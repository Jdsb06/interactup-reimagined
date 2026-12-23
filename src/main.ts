import '@fontsource-variable/bricolage-grotesque';
import '@fontsource-variable/inter';
import './style.css';
import { $, $$, load, save } from './dom';
import { Mic } from './mic';
import type { Crowd } from './crowd';
import { initBooth } from './booth';
import { initAudience, initBuilders, initCircles, initEvents, initLadder, initPeople } from './sections';
import { initPalette } from './palette';

let crowd: Crowd | null = null;

// theme
const applyTheme = (t: 'dark' | 'light') => {
  document.documentElement.dataset.theme = t;
  $('#theme').setAttribute('aria-label', t === 'dark' ? 'Turn the house lights on (light theme)' : 'Dim the lights (dark theme)');
  crowd?.setTheme(t === 'light');
};
const toggleTheme = () => { const t = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light'; save('iu-theme', t); applyTheme(t); };
applyTheme(load<'dark' | 'light'>('iu-theme', 'dark'));
$('#theme').addEventListener('click', toggleTheme);

// hero microphone: the room reacts to your voice
let heroMic: Mic | null = null, heroLoop = 0;
const heroBtn = $<HTMLButtonElement>('#hero-mic');
const stopHeroMic = () => {
  if (!heroMic) return;
  cancelAnimationFrame(heroLoop); heroMic.stop(); heroMic = null; crowd?.setLevel(0);
  heroBtn.setAttribute('aria-pressed', 'false'); $('#hero-mic-label').textContent = 'Say something. The room is listening.';
};
heroBtn.addEventListener('click', async () => {
  if (heroMic) return stopHeroMic();
  const m = new Mic();
  try { await m.start(); } catch { $('#hero-mic-label').textContent = 'Microphone blocked. Move your pointer instead.'; return; }
  heroMic = m; heroBtn.setAttribute('aria-pressed', 'true'); $('#hero-mic-label').textContent = 'Listening on this device only. Tap to stop.';
  const loop = () => { if (!heroMic) return; crowd?.setLevel(Math.min(1, heroMic.level() * 7)); heroLoop = requestAnimationFrame(loop); };
  loop();
});

// scroll drives the formation: act i → mix i
const acts = $$('.act');
let ticking = false;
const onScroll = () => {
  ticking = false;
  const h = innerHeight, mid = scrollY + h / 2;
  const centres = acts.map(a => a.offsetTop + a.offsetHeight / 2);
  let mix = 0;
  for (let i = 0; i < centres.length - 1; i++) if (mid > centres[i]) mix = i + Math.min(1, (mid - centres[i]) / (centres[i + 1] - centres[i]));
  crowd?.setMix(mix);
  const end = acts.at(-1)!.offsetTop + acts.at(-1)!.offsetHeight;
  const vis = Math.max(0, Math.min(1, (end - scrollY - h * 0.25) / (h * 0.6)));
  crowd?.setVisible(vis);
  if (vis < 0.3) stopHeroMic();
  $('header').classList.toggle('solid', scrollY > 24);
};
addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
addEventListener('resize', onScroll);

initAudience();
const ladder = initLadder();
initBooth(l => crowd?.setLevel(l), () => ladder.tick('booth'), stopHeroMic);
initCircles();
initEvents();
initBuilders();
initPeople();
initPalette(toggleTheme);

// 3D is loaded after the page is usable
import('./crowd').then(m => m.createCrowd($<HTMLCanvasElement>('#crowd'))).then(c => {
  crowd = c;
  if (!c) { document.body.classList.add('no-webgl'); return; }
  c.setTheme(document.documentElement.dataset.theme === 'light');
  onScroll();
});
onScroll();

// section reveal
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
$$('.reveal').forEach(el => io.observe(el));
