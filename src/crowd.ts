import * as THREE from 'three';

/** 6,000 points — one per member — that morph between four formations as you scroll. */
const N = 6000;
const R = Math.random;

function crowd(i: number): number[] {
  const cols = 100, row = Math.floor(i / cols), col = i % cols;
  const a = (col / (cols - 1) - 0.5) * 2.1 + (R() - 0.5) * 0.015;
  const r = 30 + row * 1.15 + (R() - 0.5) * 0.5;
  return [Math.sin(a) * r, -27 + row * 0.5 + (R() - 0.5) * (0.35 + Math.max(0, row - 40) * 0.3), 34 - Math.cos(a) * r];
}
function wave(i: number): number[] {
  const t = i / N, band = i % 5;
  const x = (R() - 0.5) * 112;
  const env = Math.exp(-((x / 40) ** 2));
  return [x, Math.sin(x * 0.2 + band * 0.5) * env * (4 + band * 2.6) - 7 + (R() - 0.5) * 0.3, (t - 0.5) * 3];
}
function circles(i: number): number[] {
  const ring = i % 60, k = Math.floor(i / 60); // 60 circles, 100 lights round each
  const col = ring % 10, row = Math.floor(ring / 10);
  const cx = (col - 4.5) * 10.4 + (row % 2) * 4, cy = (row - 2.5) * 8.6 - 4;
  const a = (k / 100) * Math.PI * 2 + ring;
  const rad = 3.1 + (R() - 0.5) * 0.25;
  return [cx + Math.cos(a) * rad, cy + Math.sin(a) * rad, Math.sin(ring * 7.13) * 3 - 4];
}
function wordPoints(text: string): [number, number][] {
  const c = document.createElement('canvas');
  c.width = 1000; c.height = 260;
  const g = c.getContext('2d', { willReadFrequently: true })!;
  g.font = '800 190px "Bricolage Grotesque Variable", sans-serif';
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff';
  g.fillText(text, 500, 135, 980);
  const d = g.getImageData(0, 0, c.width, c.height).data;
  const pts: [number, number][] = [];
  for (let y = 0; y < c.height; y += 3) for (let x = 0; x < c.width; x += 3)
    if (d[(y * c.width + x) * 4 + 3] > 128) pts.push([x, y]);
  return pts;
}

const vertex = /* glsl */ `
  attribute vec3 aWave, aCircle, aWord;
  attribute float aRnd;
  uniform float uMix, uTime, uLevel, uScale, uPx, uStill;
  uniform vec2 uPointer;
  varying float vGlow, vRnd;
  float seg(float m) { return smoothstep(0.0, 1.0, clamp((m - aRnd * 0.3) / 0.7, 0.0, 1.0)); }
  void main() {
    vec3 p = mix(position, aWave, seg(uMix));
    p = mix(p, aCircle, seg(uMix - 1.0));
    p = mix(p, aWord, seg(uMix - 2.0));
    float t = uTime * (1.0 - uStill);
    p.x += sin(t * 0.6 + aRnd * 40.0) * 0.18;
    p.y += cos(t * 0.8 + aRnd * 63.0) * 0.18;
    float ripple = sin(length(p.xy) * 0.35 - uTime * 7.0 + aRnd * 2.0);
    p.y += ripple * uLevel * 5.0;
    p.xy *= uScale;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    vec2 ndc = gl_Position.xy / gl_Position.w;
    float spot = smoothstep(0.42, 0.0, distance(ndc * vec2(1.0, 0.7), uPointer * vec2(1.0, 0.7)));
    vGlow = spot + uLevel * (0.6 + 0.6 * max(ripple, 0.0));
    vRnd = aRnd;
    gl_PointSize = uPx * (0.55 + aRnd * 0.5 + vGlow * 0.7) * (60.0 / -mv.z);
  }`;
const fragment = /* glsl */ `
  uniform vec3 uWarm, uHot, uCool;
  uniform float uAlpha;
  varying float vGlow, vRnd;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    if (d > 0.5) discard;
    vec3 col = vRnd < 0.68 ? uWarm : (vRnd < 0.86 ? uHot : uCool);
    float a = smoothstep(0.5, 0.05, d) * (0.7 + vGlow * 0.3) * uAlpha;
    gl_FragColor = vec4(col + vGlow * 0.18, a);
  }`;

export interface Crowd { setMix(m: number): void; setLevel(l: number): void; setVisible(v: number): void; setTheme(light: boolean): void }

export async function createCrowd(canvas: HTMLCanvasElement): Promise<Crowd | null> {
  let renderer: THREE.WebGLRenderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: true, powerPreference: 'low-power' }); }
  catch { return null; }
  await document.fonts.load('800 190px "Bricolage Grotesque Variable"').catch(() => {});

  const geo = new THREE.BufferGeometry();
  const pos = new Float32Array(N * 3), wv = new Float32Array(N * 3), ci = new Float32Array(N * 3), wd = new Float32Array(N * 3), rnd = new Float32Array(N);
  const word = wordPoints('SPEAK UP');
  for (let i = 0; i < N; i++) {
    pos.set(crowd(i), i * 3); wv.set(wave(i), i * 3); ci.set(circles(i), i * 3);
    const [x, y] = word.length ? word[Math.floor((i / N) * word.length)] : [500, 130];
    wd.set([(x - 500) * 0.074 + (R() - 0.5) * 0.3, (130 - y) * 0.074 - 9 + (R() - 0.5) * 0.3, (R() - 0.5) * 2], i * 3);
    rnd[i] = R();
  }
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('aWave', new THREE.BufferAttribute(wv, 3));
  geo.setAttribute('aCircle', new THREE.BufferAttribute(ci, 3));
  geo.setAttribute('aWord', new THREE.BufferAttribute(wd, 3));
  geo.setAttribute('aRnd', new THREE.BufferAttribute(rnd, 1));

  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const uniforms = {
    uMix: { value: 0 }, uTime: { value: 0 }, uLevel: { value: 0 }, uScale: { value: 1 }, uPx: { value: 3 }, uAlpha: { value: 1 },
    uStill: { value: still ? 1 : 0 }, uPointer: { value: new THREE.Vector2(9, 9) },
    uWarm: { value: new THREE.Color('#ffb547') }, uHot: { value: new THREE.Color('#ff5d73') }, uCool: { value: new THREE.Color('#8fa2ff') },
  };
  const mat = new THREE.ShaderMaterial({ uniforms, vertexShader: vertex, fragmentShader: fragment, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
  const points = new THREE.Points(geo, mat);
  points.frustumCulled = false;
  const scene = new THREE.Scene(); scene.add(points);
  const camera = new THREE.PerspectiveCamera(50, 1, 1, 300); camera.position.z = 60;

  const resize = () => {
    const w = canvas.clientWidth || innerWidth, h = canvas.clientHeight || innerHeight;
    const dpr = Math.min(devicePixelRatio, 2);
    renderer.setPixelRatio(dpr); renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.updateProjectionMatrix();
    uniforms.uScale.value = Math.min(1, Math.max(0.31, (w / h) / 1.75));
    uniforms.uPx.value = (w < 700 ? 4.2 : 5.6) * dpr;
  };
  addEventListener('resize', resize); resize();
  addEventListener('pointermove', e => uniforms.uPointer.value.set((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2), { passive: true });

  let target = 0, level = 0, visible = 1, running = false, last = performance.now();
  const frame = (now: number) => {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    uniforms.uTime.value += dt;
    uniforms.uMix.value += (target - uniforms.uMix.value) * Math.min(1, dt * 6);
    uniforms.uLevel.value += (level - uniforms.uLevel.value) * Math.min(1, dt * 12);
    renderer.render(scene, camera);
    if (visible > 0.01 && !document.hidden) requestAnimationFrame(frame); else running = false;
  };
  const wake = () => { if (!running && visible > 0.01 && !document.hidden) { running = true; last = performance.now(); requestAnimationFrame(frame); } };
  document.addEventListener('visibilitychange', wake);
  wake();

  return {
    setMix(m) { target = m; wake(); },
    setLevel(l) { level = l; wake(); },
    setVisible(v) { visible = v; canvas.style.opacity = String(v); wake(); },
    setTheme(light) {
      mat.blending = light ? THREE.NormalBlending : THREE.AdditiveBlending;
      uniforms.uWarm.value.set(light ? '#c9730a' : '#ffb547');
      uniforms.uCool.value.set(light ? '#3f4fd1' : '#8fa2ff');
      uniforms.uAlpha.value = light ? 1.25 : 1;
      mat.needsUpdate = true; wake();
    },
  };
}
