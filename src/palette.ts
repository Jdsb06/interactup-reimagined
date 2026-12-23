import { $, esc } from './dom';
import { INITIATIVES, LINKS } from './data';

/** Ctrl/⌘+K: jump anywhere or open any sign-up form. */
export function initPalette(toggleTheme: () => void) {
  const dlg = $<HTMLDialogElement>('#palette'), input = $<HTMLInputElement>('#palette-input'), list = $('#palette-list');
  const go = (hash: string) => () => { location.hash = ''; location.hash = hash; };
  const open = (url: string) => () => { window.open(url, '_blank', 'noopener'); };
  const items: [string, string, () => void][] = [
    ['Take the 30-second mic test', 'Section', go('booth')], ['Courage ladder', 'Section', go('ladder')],
    ['Find your circle', 'Section', go('circles')], ['What’s on: deadlines', 'Section', go('events-section')],
    ['College chapter proposal', 'Section', go('colleges')], ['Brand project brief', 'Section', go('brands')],
    ['Talks and people', 'Section', go('stage')], ['Questions', 'Section', go('faq')],
    ['Join the WhatsApp community', 'Link', open(LINKS.whatsapp)], ['InteractUp on LinkedIn', 'Link', open(LINKS.linkedin)],
    ['InteractUp on Instagram', 'Link', open(LINKS.instagram)], ['Switch light / dark', 'Action', toggleTheme],
    ...INITIATIVES.map(i => [i.name, 'Initiative', open(i.link)] as [string, string, () => void]),
  ];
  let shown = items, sel = 0;
  const paint = () => {
    list.innerHTML = shown.length ? shown.map((it, i) => `<li role="option" id="opt-${i}" aria-selected="${i === sel}" data-i="${i}"><span>${esc(it[0])}</span><em>${it[1]}</em></li>`).join('') : '<li class="muted">Nothing matches.</li>';
    input.setAttribute('aria-activedescendant', `opt-${sel}`);
    list.querySelector('[aria-selected=true]')?.scrollIntoView({ block: 'nearest' });
  };
  const run = (i: number) => { const it = shown[i]; if (!it) return; dlg.close(); it[2](); };
  const openIt = () => { input.value = ''; shown = items; sel = 0; paint(); dlg.showModal(); input.focus(); };
  input.addEventListener('input', () => { const q = input.value.toLowerCase(); shown = items.filter(i => `${i[0]} ${i[1]}`.toLowerCase().includes(q)); sel = 0; paint(); });
  input.addEventListener('keydown', e => {
    if (e.key === 'ArrowDown') { sel = Math.min(sel + 1, shown.length - 1); paint(); e.preventDefault(); }
    if (e.key === 'ArrowUp') { sel = Math.max(sel - 1, 0); paint(); e.preventDefault(); }
    if (e.key === 'Enter') { run(sel); e.preventDefault(); }
  });
  list.addEventListener('click', e => { const li = (e.target as Element).closest<HTMLElement>('[data-i]'); if (li) run(Number(li.dataset.i)); });
  dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
  addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); dlg.open ? dlg.close() : openIt(); } });
  $('#open-palette').addEventListener('click', openIt);
}
