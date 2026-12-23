import { $, $$, esc, ext, load, save } from './dom';
import * as D from './data';

export function initAudience() {
  const tabs = $('#aud-tabs'), panel = $('#aud-panel'), heroCta = $<HTMLAnchorElement>('#hero-cta');
  const show = (id: string, persist = true) => {
    const a = D.AUDIENCES.find(x => x.id === id) ?? D.AUDIENCES[0];
    panel.innerHTML = `<h3>${a.head}</h3><ul>${a.points.map(p => `<li>${p}</li>`).join('')}</ul><a class="btn primary" href="${a.href}">${a.cta}</a>`;
    panel.setAttribute('aria-labelledby', `tab-${a.id}`);
    $$('[role=tab]', tabs).forEach(t => { const on = t.id === `tab-${a.id}`; t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1; });
    if (persist) { save('iu-audience', a.id); heroCta.textContent = a.cta; heroCta.href = a.href; }
  };
  tabs.innerHTML = D.AUDIENCES.map(a => `<button type="button" role="tab" id="tab-${a.id}" aria-controls="aud-panel">${a.tab}</button>`).join('');
  $$('[role=tab]', tabs).forEach((t, i, all) => {
    t.addEventListener('click', () => show(t.id.slice(4)));
    t.addEventListener('keydown', e => {
      const k = (e as KeyboardEvent).key; if (k !== 'ArrowRight' && k !== 'ArrowLeft') return;
      const n = all[(i + (k === 'ArrowRight' ? 1 : all.length - 1)) % all.length]; n.focus(); n.click();
    });
  });
  const saved = load<string | null>('iu-audience', null);
  show(saved ?? 'student', !!saved);
}

export function initLadder() {
  const list = $('#ladder-list'), count = $('#ladder-count');
  let done = new Set(load<string[]>('iu-ladder', []));
  const paint = () => {
    list.innerHTML = D.LADDER.map((s, i) => `<li class="${done.has(s.id) ? 'done' : ''}">
      <button type="button" data-step="${s.id}" aria-pressed="${done.has(s.id)}"><span class="num">${done.has(s.id) ? '✓' : i + 1}</span>
      <span><strong>${s.name}</strong><em>${s.how}</em></span></button></li>`).join('');
    const next = D.LADDER.find(s => !done.has(s.id));
    count.textContent = next ? `${done.size} of ${D.LADDER.length} climbed. Next: ${next.name}.` : 'All eight climbed. Now help someone else up.';
  };
  list.addEventListener('click', e => {
    const b = (e.target as Element).closest<HTMLElement>('[data-step]'); if (!b) return;
    const id = b.dataset.step!; done.has(id) ? done.delete(id) : done.add(id);
    save('iu-ladder', [...done]); paint(); $(`[data-step="${id}"]`).focus();
  });
  paint();
  return { tick(id: string) { done.add(id); save('iu-ladder', [...done]); paint(); } };
}

const card = (i: D.Initiative, why = '') => `<article class="card ${i.track}">
  <p class="kicker">${D.TRACKS[i.track]}</p><h4>${i.name}</h4><p>${i.blurb}</p>${why ? `<p class="why">${why}</p>` : ''}
  <a href="${i.link}" ${ext}>${i.cta} ↗</a></article>`;

export function initCircles() {
  // three questions, each answer adds weight to initiatives; the reason shown is the strongest contributor
  const Q: { q: string; a: [string, string, Record<string, number>][] }[] = [
    { q: 'Where are you right now?', a: [
      ['Studying', 'you’re studying', { contests: 2, live: 2, fluency: 1, circle: 1 }],
      ['Working', 'you’re working', { pros: 4, nutrients: 2, branding: 1 }],
      ['Building a startup', 'you’re building', { startup: 4, blueprint: 3, inspire: 1 }],
      ['Making art', 'you create', { theatre: 4, circle: 1, social: 1 }] ] },
    { q: 'What do you most want to change?', a: [
      ['I freeze when speaking', 'you want to stop freezing', { fluency: 5, circle: 2, theatre: 2, contests: 1 }],
      ['I need proof of work', 'you want proof of work', { live: 5, contests: 2, branding: 1 }],
      ['I want real friends', 'you want real friends', { circle: 6, social: 2, theatre: 1 }],
      ['I want to think sharper', 'you want sharper thinking', { nutrients: 5, blueprint: 2, contests: 1 }],
      ['I want to be seen', 'you want visibility', { branding: 5, intl: 2, inspire: 1 }] ] },
    { q: 'How much time do you have?', a: [
      ['Every week', 'weekly commitment suits this', { fluency: 2, nutrients: 2, live: 1 }],
      ['Twice a month', 'fits a fortnightly rhythm', { inspire: 3, pros: 2, blueprint: 1 }],
      ['Odd weekends', 'works on odd weekends', { contests: 2, intl: 3, social: 2, circle: 1 }] ] },
  ];
  const form = $<HTMLFormElement>('#finder'), out = $('#finder-out');
  form.innerHTML = Q.map((q, i) => `<fieldset><legend>${q.q}</legend>${q.a.map(([label], j) =>
    `<label class="chip"><input type="radio" name="q${i}" value="${j}"><span>${label}</span></label>`).join('')}</fieldset>`).join('');
  form.addEventListener('change', () => {
    const picks = Q.map((q, i) => { const v = new FormData(form).get(`q${i}`); return v === null ? null : q.a[Number(v)]; });
    const missing = picks.filter(p => !p).length;
    if (missing) { out.innerHTML = `<p class="muted">${missing} more to go.</p>`; return; }
    const scored = D.INITIATIVES.map(it => {
      const parts = picks.map(p => ({ w: p![2][it.id] ?? 0, why: p![1] })).filter(p => p.w).sort((a, b) => b.w - a.w);
      return { it, score: parts.reduce((s, p) => s + p.w, 0), why: parts.map(p => p.why) };
    }).sort((a, b) => b.score - a.score).slice(0, 3);
    out.innerHTML = `<p class="kicker">Start with these three</p><div class="grid three">${scored.map(s =>
      card(s.it, `Because ${s.why.slice(0, 2).join(' and ')}.`)).join('')}</div>`;
  });

  const bar = $('#filters'), grid = $('#init-grid');
  const paint = (t: string) => {
    grid.innerHTML = D.INITIATIVES.filter(i => t === 'all' || i.track === t).map(i => card(i)).join('');
    $$('button', bar).forEach(b => b.setAttribute('aria-pressed', String(b.dataset.t === t)));
  };
  bar.innerHTML = [['all', `All ${D.INITIATIVES.length}`], ...Object.entries(D.TRACKS)].map(([k, v]) => `<button type="button" class="chip-btn" data-t="${k}">${v}</button>`).join('');
  bar.addEventListener('click', e => { const t = (e.target as HTMLElement).dataset.t; if (t) paint(t); });
  paint('all');
}

/** Deadlines drive the list, so a closed event can never keep saying "Apply now". */
export function initEvents() {
  const list = $('#events');
  const paint = () => {
    const now = Date.now();
    const items = D.OPPORTUNITIES.map(o => ({ ...o, left: new Date(o.deadline).getTime() - now }))
      .sort((a, b) => Number(a.left < 0) - Number(b.left < 0) || a.left - b.left);
    list.innerHTML = items.map(o => {
      const d = Math.floor(o.left / 864e5), h = Math.floor((o.left % 864e5) / 36e5), m = Math.floor((o.left % 36e5) / 6e4);
      const when = new Date(o.deadline).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', timeZone: 'Asia/Kolkata' });
      const closed = o.left < 0;
      return `<li class="event ${closed ? 'closed' : ''}">
        <div class="count">${closed ? '<strong>Ended</strong>' : d > 1 ? `<strong>${d}</strong><span>days left</span>` : `<strong>${d * 24 + h}h ${m}m</strong><span>left</span>`}</div>
        <div><p class="kicker">${o.kind} · ${o.note}</p><h4>${o.title}</h4><p class="muted">${o.label} · ${when}</p></div>
        <a class="btn ${closed ? '' : 'primary'}" href="${o.url}" ${ext}>${closed ? 'See recap' : 'Apply on Unstop'}</a></li>`;
    }).join('');
  };
  paint(); setInterval(paint, 30000);
}

function doc(out: HTMLElement, title: string, lines: [string, string][], closing: string) {
  const plain = `${title}\n\n${lines.map(([k, v]) => `${k}: ${v}`).join('\n')}\n\n${closing}`;
  out.innerHTML = `<div class="sheet"><p class="kicker">Draft · InteractUp</p><h4>${esc(title)}</h4>
    <dl>${lines.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}</dl><p>${esc(closing)}</p></div>
    <div class="row"><a class="btn primary" href="https://wa.me/${D.LINKS.enquiries}?text=${encodeURIComponent(plain)}" ${ext}>Send on WhatsApp</a>
    <button type="button" class="btn" data-print>Save as PDF</button><button type="button" class="btn" data-copy>Copy text</button></div>`;
  $('[data-copy]', out).addEventListener('click', async e => {
    const b = e.target as HTMLButtonElement;
    try { await navigator.clipboard.writeText(plain); b.textContent = 'Copied'; } catch { b.textContent = 'Copy failed'; }
  });
  $('[data-print]', out).addEventListener('click', () => {
    document.body.classList.add('printing'); out.classList.add('print-me'); window.print();
    document.body.classList.remove('printing'); out.classList.remove('print-me');
  });
}
const checks = (name: string, items: string[], on: number) => items.map((t, i) =>
  `<label class="chip"><input type="checkbox" name="${name}" value="${esc(t)}" ${i < on ? 'checked' : ''}><span>${t}</span></label>`).join('');

export function initBuilders() {
  const col = $<HTMLFormElement>('#college-form'), colOut = $('#college-out');
  $('#goals').innerHTML = checks('goal', D.CHAPTER_GOALS, 2);
  const paintCollege = () => {
    const f = new FormData(col), name = String(f.get('college') || '').trim() || 'Your college';
    const goals = f.getAll('goal') as string[];
    doc(colOut, `Campus chapter proposal — ${name}`, [
      ['Institution', name], ['Contact', String(f.get('contact') || '').trim() || 'To be added'],
      ['Students to reach (first year)', String(f.get('size'))], ['Focus', goals.join(', ') || 'To be discussed'],
      ['First 30 days', 'Name 3–5 student leads, open one Connect Circle and run one impromptu speaking event.'],
      ['By 90 days', `A regular fortnightly session${goals.includes('Live industry projects') ? ' and a first live-project cohort' : ''}${goals.includes('Campus competitions') ? ', plus an inter-department competition' : ''}.`],
    ], 'We would like to discuss launching an official InteractUp College Chapter.');
  };
  col.addEventListener('input', paintCollege); col.addEventListener('submit', e => e.preventDefault()); paintCollege();

  const br = $<HTMLFormElement>('#brand-form'), brOut = $('#brand-out');
  $('#ptype').innerHTML = D.PROJECT_TYPES.map((p, i) => `<option value="${i}">${p.name}</option>`).join('');
  $('#cities').innerHTML = checks('city', D.CITIES, 3);
  const paintBrand = () => {
    const f = new FormData(br), p = D.PROJECT_TYPES[Number(f.get('type') || 0)], company = String(f.get('company') || '').trim() || 'Your company';
    const cities = f.getAll('city') as string[];
    doc(brOut, `${p.name} brief — ${company}`, [
      ['Company', company], ['Scope', p.what[0].toUpperCase() + p.what.slice(1) + '.'],
      ['Cities', cities.join(', ') || 'To be discussed'], ['Locations to cover', String(f.get('sites'))],
      ['Timeline', String(f.get('timeline'))], ['Notes', String(f.get('notes') || '').trim() || '—'],
    ], 'Please share team size, approach and a quotation.');
  };
  br.addEventListener('input', paintBrand); br.addEventListener('submit', e => e.preventDefault()); paintBrand();
}

export function initPeople() {
  $('#talks').innerHTML = D.TALKS.map(([img, name, sub]) => `<figure><img loading="lazy" decoding="async" src="${D.LINKS.asset}/gallery/${img}.png" alt="${name}" width="320" height="240"><figcaption><strong>${name}</strong><span>${sub}</span></figcaption></figure>`).join('');
  $('#team').innerHTML = D.PEOPLE.map(([name, role, img]) => `<li>${img
    ? `<img loading="lazy" decoding="async" src="${D.LINKS.asset}/images/committee/${img}.png" alt="" width="72" height="72">`
    : `<span class="initial" aria-hidden="true">${name[0]}</span>`}<strong>${name}</strong><span>${role}</span></li>`).join('');
  $('#faq-list').innerHTML = D.FAQ.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('');
  $$<HTMLImageElement>('img').forEach(i => i.addEventListener('error', () => i.classList.add('broken')));
}
