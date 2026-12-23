import { $, $$, esc, load, save } from './dom';
import { Mic } from './mic';
import { TOPICS } from './data';

interface Run { at: number; talk: number; start: number; longest: number; wpm: number | null; fillers: number | null }
const FILLERS = /\b(um+|uh+|hmm+|like|basically|actually|literally|you know|i mean|sort of|kind of|matlab)\b/gi;

export function initBooth(onLevel: (l: number) => void, onFirstRun: () => void, beforeStart: () => void) {
  const root = $('#booth-app');
  const topicEl = $('#topic'), timer = $('#timer'), status = $('#booth-status'), result = $('#booth-result');
  const go = $<HTMLButtonElement>('#booth-go'), transcribe = $<HTMLInputElement>('#transcribe'), live = $('#live-text');
  const canvas = $<HTMLCanvasElement>('#scope'), g = canvas.getContext('2d')!;
  const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
  if (!SR) { transcribe.disabled = true; $('#transcribe-label').textContent = 'Live transcript is not supported in this browser'; }

  let seconds = 30, mic: Mic | null = null, stopRun: (() => void) | null = null, audioUrl = '', busy = false, cancelled = false;
  let topic = TOPICS[Math.floor(Math.random() * TOPICS.length)];
  topicEl.textContent = topic;

  $('#shuffle').addEventListener('click', () => {
    if (busy) return;
    let next = topic; while (next === topic) next = TOPICS[Math.floor(Math.random() * TOPICS.length)];
    topicEl.textContent = topic = next;
  });
  $$<HTMLButtonElement>('[data-sec]').forEach(b => b.addEventListener('click', () => {
    if (busy) return;
    seconds = Number(b.dataset.sec); timer.textContent = `${seconds}s`;
    $$('[data-sec]').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
  }));

  const sleep = (ms: number) => new Promise(r => setTimeout(r, ms));
  const draw = (wave?: Float32Array, speaking = false) => {
    const w = canvas.width = canvas.clientWidth * devicePixelRatio, h = canvas.height = canvas.clientHeight * devicePixelRatio;
    g.clearRect(0, 0, w, h);
    g.lineWidth = 2 * devicePixelRatio; g.strokeStyle = speaking ? '#ffb547' : '#8a8fa8';
    g.beginPath();
    if (!wave) { g.moveTo(0, h / 2); g.lineTo(w, h / 2); }
    else for (let i = 0; i < wave.length; i += 4) {
      const x = (i / (wave.length - 4)) * w, y = h / 2 + Math.max(-1, Math.min(1, wave[i] * 3.5)) * h * 0.45;
      i ? g.lineTo(x, y) : g.moveTo(x, y);
    }
    g.stroke();
  };
  draw();

  const reset = () => { busy = false; stopRun = null; go.textContent = 'Start speaking'; root.classList.remove('live'); timer.textContent = `${seconds}s`; onLevel(0); draw(); };

  go.addEventListener('click', async () => {
    if (stopRun) { stopRun(); return; }
    if (busy) { cancelled = true; return; }
    busy = true; cancelled = false; beforeStart();
    result.hidden = true; live.textContent = '';
    status.textContent = 'Asking for your microphone…';
    mic = new Mic();
    try { await mic.start(); }
    catch {
      mic = null;
      status.textContent = 'No microphone access. Practice out loud against the timer instead.';
    }
    go.textContent = 'Cancel';
    if (mic) status.textContent = 'Get ready. Stay quiet until the clock starts.';
    // countdown doubles as room-noise calibration
    const noise: number[] = [];
    for (let n = 3; n > 0 && !cancelled; n--) {
      timer.textContent = String(n);
      for (let i = 0; i < 16 && !cancelled; i++) { await sleep(50); if (mic && n < 3) noise.push(mic.level()); }
    }
    if (cancelled) { mic?.stop(); mic = null; status.textContent = 'Cancelled.'; reset(); return; }
    noise.sort((a, b) => a - b);
    const threshold = Math.min(0.06, Math.max(0.014, (noise[Math.floor(noise.length * 0.5)] ?? 0) * 2.8));

    let recorder: MediaRecorder | null = null; const chunks: Blob[] = [];
    if (mic?.stream && 'MediaRecorder' in window) {
      recorder = new MediaRecorder(mic.stream);
      recorder.ondataavailable = e => chunks.push(e.data);
      recorder.start();
    }
    let finalText = '', rec: any = null, heard = false, active = true;
    if (mic && SR && transcribe.checked) {
      rec = new SR(); rec.lang = 'en-IN'; rec.continuous = true; rec.interimResults = true;
      rec.onresult = (e: any) => {
        heard = true; let interim = '';
        for (let i = e.resultIndex; i < e.results.length; i++) {
          const t = e.results[i][0].transcript;
          e.results[i].isFinal ? (finalText += t + ' ') : (interim += t);
        }
        live.textContent = finalText + interim;
      };
      rec.onerror = () => { live.textContent = 'Transcription is unavailable right now. Timing analysis still works.'; };
      rec.onend = () => { if (active) try { rec.start(); } catch { /* already running */ } };
      try { rec.start(); } catch { rec = null; }
    }

    const samples: boolean[] = [];
    const t0 = performance.now();
    status.textContent = 'Go. Keep talking until the clock runs out.';
    go.textContent = 'Finish early'; root.classList.add('live');
    const tick = setInterval(() => {
      const el = (performance.now() - t0) / 1000;
      timer.textContent = `${Math.max(0, Math.ceil(seconds - el))}s`;
      if (mic) {
        const l = mic.level();
        samples.push(l > threshold);
        draw(mic.wave(), l > threshold);
        onLevel(Math.min(1, l * 6));
      }
      if (el >= seconds) stopRun?.();
    }, 50);

    stopRun = async () => {
      stopRun = null; clearInterval(tick);
      const elapsed = Math.max(1, (performance.now() - t0) / 1000);
      active = false; rec?.stop();
      let blob: Blob | null = null;
      if (recorder) {
        await new Promise<void>(res => { recorder!.onstop = () => res(); recorder!.stop(); });
        blob = new Blob(chunks, { type: recorder.mimeType });
      }
      const hadMic = !!mic;
      mic?.stop(); mic = null;
      await sleep(rec ? 700 : 0); // let the last transcript chunk arrive
      reset();
      if (!hadMic) { status.textContent = 'Time. How did that feel? Allow the microphone to get numbers next time.'; return; }
      report(samples, elapsed, finalText || live.textContent || '', heard, blob);
    };
  });

  function report(samples: boolean[], elapsed: number, text: string, heard: boolean, blob: Blob | null) {
    const per = elapsed / Math.max(1, samples.length);
    // bridge gaps shorter than 0.3s (between syllables)
    const s = samples.slice(); let gap = 0;
    for (let i = 0; i < s.length; i++) {
      if (!samples[i]) { gap++; continue; }
      if (gap && gap * per < 0.3 && i - gap > 0) for (let j = i - gap; j < i; j++) s[j] = true;
      gap = 0;
    }
    const first = s.indexOf(true), last = s.lastIndexOf(true);
    if (first < 0) { status.textContent = 'We did not hear you. Check the microphone and try again, a little closer.'; return; }
    let run = 0, longest = 0;
    for (let i = first; i <= last; i++) { run = s[i] ? 0 : run + 1; longest = Math.max(longest, run * per); }
    const talk = s.filter(Boolean).length / s.length;
    const start = first * per;
    const words = heard ? text.trim().split(/\s+/).filter(Boolean).length : 0;
    const wpm = heard && words > 3 ? Math.round(words / (elapsed / 60)) : null;
    const fillers = wpm === null ? null : (text.match(FILLERS) ?? []).length;

    const tip = start > 3 ? 'Your hardest moment is the first one. Keep an opener ready: “Here is what I think, and why.”'
      : longest > 3 ? 'When you blank, say the question back in your own words. It buys time and sounds deliberate.'
      : talk < 0.55 ? 'Use a three-part spine: point, example, point again. It gives you somewhere to go.'
      : wpm && wpm > 175 ? 'Slow down. Pause after your main point and let it land.'
      : fillers && fillers > 4 ? 'Swap each filler for a silent beat. Silence sounds confident.'
      : seconds < 60 ? 'Strong run. Try 60 seconds on a harder topic.' : 'Strong run. Time to try it with people: join a Connect Circle.';

    const runs = load<Run[]>('iu-runs', []);
    const prev = runs.at(-1);
    runs.push({ at: Date.now(), talk, start, longest, wpm, fillers });
    save('iu-runs', runs.slice(-30));

    const delta = prev ? Math.round((talk - prev.talk) * 100) : null;
    const metric = (v: string, l: string) => `<div class="metric"><strong>${v}</strong><span>${l}</span></div>`;
    if (audioUrl) URL.revokeObjectURL(audioUrl);
    audioUrl = blob && blob.size ? URL.createObjectURL(blob) : '';
    result.innerHTML = `
      <div class="metrics">
        ${metric(`${Math.round(talk * 100)}%`, 'of the time speaking')}
        ${metric(`${start.toFixed(1)}s`, 'to your first word')}
        ${metric(`${longest.toFixed(1)}s`, 'longest pause')}
        ${wpm !== null ? metric(String(wpm), 'words per minute') + metric(String(fillers), 'filler words heard') : ''}
      </div>
      <p class="tip">${esc(tip)}</p>
      ${delta !== null ? `<p class="muted">${delta >= 0 ? '+' : ''}${delta} points of speaking time compared with your last run.</p>` : ''}
      ${audioUrl ? `<p class="muted">Hear yourself back. It usually sounds better than it felt.</p><audio controls src="${audioUrl}"></audio>` : ''}
      ${wpm !== null ? '<p class="fine">Browsers often drop “um” and “uh”, so the filler count can be low.</p>' : ''}`;
    result.hidden = false;
    status.textContent = `Run ${runs.length} saved on this device.`;
    history(); onFirstRun();
  }

  function history() {
    const runs = load<Run[]>('iu-runs', []).slice(-12);
    const box = $('#booth-history');
    if (!runs.length) { box.innerHTML = '<p class="muted">Your progress appears here after your first run. It stays on this device.</p>'; return; }
    const days = new Set(load<Run[]>('iu-runs', []).map(r => new Date(r.at).toDateString()));
    let streak = 0; const d = new Date();
    while (days.has(d.toDateString())) { streak++; d.setDate(d.getDate() - 1); }
    box.innerHTML = `<p><strong>${streak}-day streak</strong> · speaking time, last ${runs.length} run${runs.length > 1 ? 's' : ''}</p>
      <div class="bars" role="img" aria-label="Speaking time per run: ${runs.map(r => Math.round(r.talk * 100) + '%').join(', ')}">
        ${runs.map(r => `<i style="height:${Math.max(4, Math.round(r.talk * 100))}%" title="${Math.round(r.talk * 100)}%"></i>`).join('')}
      </div><button type="button" class="link" id="clear-runs">Clear my history</button>`;
    $('#clear-runs').addEventListener('click', () => { save('iu-runs', []); result.hidden = true; history(); });
  }
  history();
}
