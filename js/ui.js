/* CappyMockup · interfejs: menu, paleta, ekrany, warstwy, właściwości, okna dialogowe, podgląd prototypu */
'use strict';
(function () {
const { t, esc, $, $$ } = KM;
const UI = KM.ui = {};
const ED = () => KM.ed;

/* ---------- preferencje ---------- */
KM.prefs = (() => { try { return KM.cleanPrefs(JSON.parse(localStorage.getItem('kapimockup.prefs')), { ltab: ['pal', 'scr', 'lay'], palOpen: {}, lastExport: v => typeof v === 'string', expOpts: KM.OUT_OPTS, printOpts: KM.OUT_OPTS }); } catch (e) { return {}; } })();
KM.savePrefs = () => { try { localStorage.setItem('kapimockup.prefs', JSON.stringify(KM.prefs)); } catch (e) { } };

/* ---------- powiadomienia, menu, okna ---------- */
UI.toast = (msg, kind = '') => { const box = $('#toasts'); const d = document.createElement('div'); d.className = 'toast ' + kind; d.textContent = msg; box.appendChild(d); setTimeout(() => d.classList.add('out'), kind === 'err' ? 5200 : 2800); setTimeout(() => d.remove(), kind === 'err' ? 5700 : 3300); };
UI.copy = txt => { navigator.clipboard.writeText(txt).then(() => UI.toast('📋 ' + t('Skopiowano', 'Copied'))).catch(() => UI.toast('⛔ ' + t('Nie udało się skopiować', 'Copy failed'), 'err')); };
UI.closeMenus = () => { $$('.menu').forEach(m => m.remove()); $$('.tb-menu.open').forEach(b => b.classList.remove('open')); };
UI.menuAt = (x, y, items) => {
  UI.closeMenus(); const m = document.createElement('div'); m.className = 'menu'; m.setAttribute('role', 'menu');
  m.innerHTML = items.map((it, i) => it === '-' ? '<div class="m-sep"></div>' : it.head ? `<div class="m-head">${esc(it.head)}</div>` : `<button class="m-it${it.danger ? ' danger' : ''}" data-i="${i}" role="menuitem"${it.disabled ? ' disabled' : ''}><span class="m-ic">${it.icon || ''}</span><span class="m-l">${esc(it.label)}</span>${it.key ? `<span class="m-k">${esc(it.key)}</span>` : ''}</button>`).join('');
  document.body.appendChild(m); const r = m.getBoundingClientRect(); m.style.left = Math.max(4, Math.min(x, innerWidth - r.width - 6)) + 'px'; m.style.top = Math.max(4, Math.min(y, innerHeight - r.height - 6)) + 'px';
  m.addEventListener('click', ev => { const b = ev.target.closest('[data-i]'); if (!b) return; const it = items[+b.dataset.i]; UI.closeMenus(); if (it && it.on) it.on(); });
};
document.addEventListener('pointerdown', ev => { if (!ev.target.closest('.menu') && !ev.target.closest('.tb-menu') && !ev.target.closest('[data-menu-btn]')) UI.closeMenus(); }, true);
UI.modal = (html, cls = '') => { UI.closeModal(); const w = document.createElement('div'); w.className = 'modal-wrap'; w.innerHTML = `<div class="modal ${cls}" role="dialog" aria-modal="true">${html}</div>`; document.body.appendChild(w); w.addEventListener('pointerdown', ev => { if (ev.target === w && !cls.includes('sticky')) UI.closeModal(); }); w.addEventListener('click', ev => { if (ev.target.closest('[data-close]')) UI.closeModal(); }); return w.firstElementChild; };
UI.closeModal = () => { $$('.modal-wrap').forEach(m => m.remove()); };
document.addEventListener('keydown', ev => { if (ev.key === 'Escape' && $('.modal-wrap')) { UI.closeModal(); ev.stopPropagation(); } }, true);
UI.ask = (title, val, cb, multi) => { const m = UI.modal(`<div class="mh">${esc(title)}</div><div class="mb">${multi ? `<textarea class="big" rows="6">${esc(val)}</textarea>` : `<input class="big" value="${esc(val)}">`}</div><div class="mf"><button class="btn" data-close>${t('Anuluj', 'Cancel')}</button><button class="btn pri" data-ok>OK</button></div>`, 'small'); const i = m.querySelector('input,textarea'); i.focus(); i.select && i.select(); const ok = () => { const v = i.value; UI.closeModal(); cb(v); }; m.querySelector('[data-ok]').onclick = ok; i.addEventListener('keydown', e => { if (e.key === 'Enter' && (!multi || e.ctrlKey)) { e.preventDefault(); ok(); } }); };
UI.confirm = (title, msg, cb, okLbl) => { const m = UI.modal(`<div class="mh">${esc(title)}</div><div class="mb"><p>${msg}</p></div><div class="mf"><button class="btn" data-close>${t('Anuluj', 'Cancel')}</button><button class="btn pri danger" data-ok>${esc(okLbl || 'OK')}</button></div>`, 'small'); m.querySelector('[data-ok]').onclick = () => { UI.closeModal(); cb(); }; };

/* ---------- górny pasek i menu ---------- */
UI.renderTop = () => {
  $('#title').value = KM.P.title; $('#title').style.width = Math.max(140, Math.min(280, KM.measure(KM.P.title, 15, true) + 30)) + 'px'; $('#langBtn').textContent = KM.lang.toUpperCase();
  $$('[data-l]').forEach(el => { const [pl, en] = el.dataset.l.split('|'); if (el.dataset.lt === 'title') el.title = t(pl, en); else if (el.dataset.lt === 'ph') el.placeholder = t(pl, en); else el.textContent = t(pl, en); });
  $('#undoBtn').disabled = !KM.hist.undo.length; $('#redoBtn').disabled = !KM.hist.redo.length; document.title = `${KM.P.title} – CappyMockup`;
};
UI.undo = () => { if (KM.undo()) { KM.render(); KM.dirty(); } };
UI.redo = () => { if (KM.redo()) { KM.render(); KM.dirty(); } };
const devItems = () => Object.entries(KM.DEV).map(([k, d]) => ({ icon: d.icon, label: `${d.name()} (${d.w}×${d.h})`, on: () => ED().addScreen(k) }));
const MENUS = {
  file: () => [{ icon: '🆕', label: t('Nowy projekt…', 'New project…'), on: () => UI.start() }, { icon: '📂', label: t('Otwórz…', 'Open…'), key: 'Ctrl+O', on: () => KM.app.open() }, { icon: '💾', label: t('Zapisz', 'Save'), key: 'Ctrl+S', on: () => KM.app.save() }, { icon: '📑', label: t('Zapisz jako…', 'Save as…'), key: 'Ctrl+Shift+S', on: () => KM.app.save(true) }, '-',
    { icon: '🖼️', label: t('Wstaw obraz z pliku…', 'Insert image from file…'), on: UI.pickImage }, { icon: '📤', label: t('Eksportuj…', 'Export…'), key: 'Ctrl+E', on: () => UI.exportDlg() }, { icon: '🖨️', label: t('Drukuj…', 'Print…'), key: 'Ctrl+P', on: () => UI.printDlg() }, { icon: '📋', label: t('Kopiuj obraz ekranu', 'Copy screen image'), on: () => KM.io.copyImage() }],
  edit: () => [{ icon: '↶', label: t('Cofnij', 'Undo'), key: 'Ctrl+Z', on: UI.undo }, { icon: '↷', label: t('Ponów', 'Redo'), key: 'Ctrl+Y', on: UI.redo }, '-', { icon: '✂️', label: t('Wytnij', 'Cut'), key: 'Ctrl+X', on: () => ED().copy(true) }, { icon: '📄', label: t('Kopiuj', 'Copy'), key: 'Ctrl+C', on: () => ED().copy() }, { icon: '📋', label: t('Wklej', 'Paste'), key: 'Ctrl+V', on: () => ED().paste() }, { icon: '⧉', label: t('Duplikuj', 'Duplicate'), key: 'Ctrl+D', on: () => ED().duplicate() }, { icon: '🗑', label: t('Usuń', 'Delete'), key: 'Del', on: () => ED().remove() }, '-',
    { icon: '▦', label: t('Zaznacz wszystko na ekranie', 'Select all on screen'), key: 'Ctrl+A', on: () => { const sc = ED().targetScreen(); ED().sel = new Set((sc ? KM.elsOf(sc) : KM.P.els).map(e => e.id)); KM.render(); } }, { icon: '🔗', label: t('Grupuj', 'Group'), key: 'Ctrl+G', on: () => ED().group() }, { icon: '⛓', label: t('Rozgrupuj', 'Ungroup'), key: 'Ctrl+Shift+G', on: () => ED().ungroup() }, { icon: '🔒', label: t('Zablokuj / odblokuj', 'Lock / unlock'), key: 'Ctrl+L', on: () => ED().lock() }, { icon: '🔓', label: t('Odblokuj wszystko', 'Unlock all'), on: () => KM.change(() => KM.P.els.forEach(e => { delete e.locked; })) }],
  insert: () => [{ head: t('Nowy ekran', 'New screen') }, ...devItems(), '-', { icon: '🖼️', label: t('Obraz z pliku…', 'Image from file…'), on: UI.pickImage }, { icon: '🟨', label: t('Karteczka', 'Sticky note'), on: () => ED().add('note') }],
  arrange: () => [{ head: t('Wyrównaj (do ekranu lub zaznaczenia)', 'Align (to screen or selection)') }, { icon: '⇤', label: t('Do lewej', 'Left'), on: () => ED().align('l') }, { icon: '↔', label: t('Do środka w poziomie', 'Centre horizontally'), on: () => ED().align('c') }, { icon: '⇥', label: t('Do prawej', 'Right'), on: () => ED().align('r') }, { icon: '⤒', label: t('Do góry', 'Top'), on: () => ED().align('t') }, { icon: '↕', label: t('Do środka w pionie', 'Centre vertically'), on: () => ED().align('m') }, { icon: '⤓', label: t('Do dołu', 'Bottom'), on: () => ED().align('b') }, '-',
    { icon: '⫼', label: t('Rozłóż równo w poziomie', 'Distribute horizontally'), on: () => ED().distribute('h') }, { icon: '☰', label: t('Rozłóż równo w pionie', 'Distribute vertically'), on: () => ED().distribute('v') }, '-', { icon: '⏫', label: t('Na wierzch', 'Bring to front'), key: 'Ctrl+Shift+]', on: () => ED().order('front') }, { icon: '🔼', label: t('Do przodu', 'Bring forward'), key: 'Ctrl+]', on: () => ED().order('up') }, { icon: '🔽', label: t('Do tyłu', 'Send backward'), key: 'Ctrl+[', on: () => ED().order('down') }, { icon: '⏬', label: t('Na spód', 'Send to back'), key: 'Ctrl+Shift+[', on: () => ED().order('back') }],
  view: () => [{ icon: '🔍', label: t('Pokaż wszystko', 'Fit all'), key: 'Ctrl+0', on: () => ED().fit(true) }, { icon: '📱', label: t('Przybliż bieżący ekran', 'Zoom to current screen'), on: () => { const s = ED().targetScreen(); if (s) ED().focusScreen(s.id); } }, { icon: '1:1', label: '100%', key: 'Ctrl+1', on: () => ED().zoomAt(1) }, '-',
    { icon: KM.P.snap ? '✅' : '⬜', label: t('Siatka i przyciąganie', 'Grid & snapping'), on: () => KM.change(() => { KM.P.snap = !KM.P.snap; }) }, { icon: KM.P.showLinks ? '✅' : '⬜', label: t('Pokaż przejścia między ekranami', 'Show screen links'), on: () => KM.change(() => { KM.P.showLinks = !KM.P.showLinks; }) }, { icon: KM.P.showHidden !== false ? '✅' : '⬜', label: t('Pokaż elementy ukryte na starcie 🙈', 'Show elements hidden at start 🙈'), on: () => KM.change(() => { KM.P.showHidden = KM.P.showHidden === false; }) }, '-', { icon: '▶', label: t('Podgląd prototypu', 'Prototype preview'), key: 'F5', on: () => UI.preview() },
    { icon: document.body.classList.contains('dark') ? '☀️' : '🌙', label: document.body.classList.contains('dark') ? t('Jasny interfejs', 'Light interface') : t('Ciemny interfejs', 'Dark interface'), on: () => KM.app.theme() }],
  help: () => [{ icon: '⌨️', label: t('Skróty i wskazówki', 'Shortcuts & tips'), key: 'F1', on: UI.help }, { icon: '🦫', label: t('Ekran startowy', 'Start screen'), on: () => UI.start() }, { icon: 'ℹ️', label: t('O programie', 'About'), on: UI.about }],
};
UI.contextMenu = (x, y, onEl, onScr) => {
  if (onEl) { const e = ED().sel1(); const scs = KM.P.screens; return UI.menuAt(x, y, [{ icon: '✏️', label: t('Edytuj tekst', 'Edit text'), key: 'Enter', on: () => e && ED().edit(e.id), disabled: !e || !KM.comp(e.type).edit }, { icon: '⧉', label: t('Duplikuj', 'Duplicate'), key: 'Ctrl+D', on: () => ED().duplicate() }, { icon: '📄', label: t('Kopiuj', 'Copy'), on: () => ED().copy() }, '-',
    { head: t('Po kliknięciu…', 'On click…') }, ...scs.filter(s => !e || KM.screenOf(e) !== s).slice(0, 8).map(s => ({ icon: e && e.link === s.id ? '✅' : '➡', label: s.name, on: () => KM.change(() => ED().selEls().forEach(z => { z.link = s.id; })) })), { icon: '＋', label: t('nowy ekran…', 'new screen…'), on: () => UI.setAction(ED().selEls(), '@new') }, { icon: '↩', label: t('poprzedni ekran (wstecz)', 'previous screen (back)'), on: () => UI.setAction(ED().selEls(), '@back') }, { icon: '👁', label: t('pokaż / ukryj element…', 'show / hide element…'), on: () => { UI.setAction(ED().selEls(), '@toggle'); } }, { icon: '💬', label: t('pokaż komunikat…', 'show a message…'), on: () => UI.ask(t('Treść komunikatu', 'Message text'), t('Gotowe!', 'Done!'), v => { UI.setAction(ED().selEls(), '@msg'); KM.change(() => ED().selEls().forEach(z => { z.act.v = v; }), { merge: 'actv' }); }) }, { icon: '🌐', label: t('otwórz adres WWW…', 'open a web address…'), on: () => UI.ask(t('Adres strony', 'Web address'), 'https://', v => { UI.setAction(ED().selEls(), '@url'); KM.change(() => ED().selEls().forEach(z => { z.act.v = v; }), { merge: 'actv' }); }) }, { icon: '✖', label: t('bez akcji', 'no action'), on: () => UI.setAction(ED().selEls(), '') }, '-',
    { icon: '⏫', label: t('Na wierzch', 'Bring to front'), on: () => ED().order('front') }, { icon: '⏬', label: t('Na spód', 'Send to back'), on: () => ED().order('back') }, { icon: '🔗', label: t('Grupuj', 'Group'), on: () => ED().group(), disabled: ED().sel.size < 2 }, { icon: '🔒', label: t('Zablokuj / odblokuj', 'Lock / unlock'), on: () => ED().lock() }, { icon: '🗑', label: t('Usuń', 'Delete'), danger: true, on: () => ED().remove() }]); }
  if (onScr) { const sc = KM.scr(ED().selScr || ED().curScr); if (!sc) return; return UI.menuAt(x, y, [{ icon: '✏️', label: t('Zmień nazwę…', 'Rename…'), on: () => UI.ask(t('Nazwa ekranu', 'Screen name'), sc.name, v => v.trim() && KM.change(() => { sc.name = v.trim(); })) }, { icon: '▶', label: t('Ustaw jako ekran startowy', 'Set as start screen'), on: () => KM.change(() => { KM.P.start = sc.id; }) }, { icon: '👁', label: t('Podgląd od tego ekranu', 'Preview from here'), on: () => UI.preview(sc.id) }, { icon: '📋', label: t('Wklej', 'Paste'), on: () => ED().paste(), disabled: !KM.clip }, '-', { icon: '⧉', label: t('Duplikuj ekran', 'Duplicate screen'), on: () => ED().dupScreen(sc.id) }, { icon: '🗑', label: t('Usuń ekran', 'Delete screen'), danger: true, on: () => { ED().selectScreen(sc.id); ED().remove(); } }]); }
  UI.menuAt(x, y, [{ head: t('Dodaj ekran', 'Add screen') }, ...devItems(), '-', { icon: '📋', label: t('Wklej', 'Paste'), on: () => ED().paste(), disabled: !KM.clip }, { icon: '🔍', label: t('Pokaż wszystko', 'Fit all'), on: () => ED().fit(true) }]);
};
UI.pickImage = () => { const i = document.createElement('input'); i.type = 'file'; i.accept = 'image/*'; i.onchange = () => { if (i.files[0]) KM.io.insertImage(i.files[0]); }; i.click(); };

/* ---------- lewy panel: paleta, ekrany, warstwy ---------- */
UI.ltab = KM.prefs.ltab || 'pal';
const THUMB = {};
UI.thumb = (type, style) => {
  const key = type + style + KM.P.accent + KM.lang; if (THUMB[key]) return THUMB[key];
  const c = KM.comp(type); const e = KM.newEl(type, 0, 0, c.w, c.h); e.id = 'pv' + type;
  const S = KM.style(style, KM.P.accent, e.id); let inner = ''; try { inner = c.draw(e, S, e.id); } catch (err) { inner = ''; }
  const pad = 4; return (THUMB[key] = `<svg viewBox="${-pad} ${-pad} ${e.w + pad * 2} ${e.h + pad * 2}" preserveAspectRatio="xMidYMid meet">${inner}</svg>`);
};
UI.renderLeft = () => {
  $('#leftTabs').innerHTML = [['pal', '🧩', t('Elementy', 'Elements')], ['scr', '📱', t('Ekrany', 'Screens')], ['lay', '🗂', t('Warstwy', 'Layers')]].map(([id, ic, nm]) => `<button class="${UI.ltab === id ? 'on' : ''}" data-ltab="${id}">${ic} ${esc(nm)}</button>`).join('');
  $('#palSearch').style.display = UI.ltab === 'pal' ? '' : 'none';
  const el = $('#leftBody'); const q = ($('#palQ').value || '').trim().toLowerCase();
  if (UI.ltab === 'pal') {
    const open = KM.prefs.palOpen || {}; el.innerHTML = KM.CATS.map(([cat, ic, pl, en]) => { const items = Object.values(KM.C).filter(c => c.cat === cat && (!q || c.name().toLowerCase().includes(q) || c.type.includes(q))); if (!items.length) return ''; const isOpen = q || open[cat] !== false;
      return `<div class="pal-grp${isOpen ? '' : ' closed'}"><button class="pal-h" data-cat="${cat}">${ic} ${esc(t(pl, en))}<span>${items.length}</span></button><div class="pal-items">${items.map(c => `<button class="pal-it" data-type="${c.type}" title="${esc(c.name())}"><span class="pal-th">${UI.thumb(c.type, KM.P.style === 'color' ? 'color' : KM.P.style)}</span><span class="pal-n">${esc(c.name())}</span></button>`).join('')}</div></div>`; }).join('') || `<div class="hint">${t('Nic nie znaleziono.', 'Nothing found.')}</div>`;
  } else if (UI.ltab === 'scr') {
    el.innerHTML = `<div class="scr-add"><button class="btn pri" data-menu-btn="add">＋ ${t('Dodaj ekran', 'Add screen')}</button></div>` + KM.P.screens.map(sc => `<div class="scr-it${ED().curScr === sc.id ? ' on' : ''}" data-scr="${esc(sc.id)}"><span class="scr-ic">${KM.DEV[sc.device] ? KM.DEV[sc.device].icon : '⬜'}</span><span class="scr-n"><b>${KM.P.start === sc.id ? '▶ ' : ''}${esc(sc.name)}</b><small>${esc(sc.w)}×${esc(sc.h)} · ${KM.elsOf(sc).length} ${t('el.', 'el.')}</small></span><button class="ib sm" data-sact="prev" title="${t('Podgląd', 'Preview')}">▶</button><button class="ib sm" data-sact="dup" title="${t('Duplikuj', 'Duplicate')}">⧉</button><button class="ib sm" data-sact="del" title="${t('Usuń', 'Delete')}">🗑</button></div>`).join('') + (KM.P.screens.length ? '' : `<div class="hint">${t('Projekt nie ma jeszcze ekranów. Dodaj telefon, stronę WWW albo inne urządzenie.', 'No screens yet. Add a phone, a web page or another device.')}</div>`);
  } else {
    const sc = ED().targetScreen(); const els = (sc ? KM.elsOf(sc) : KM.P.els.filter(e => !KM.screenOf(e))).slice().reverse();
    el.innerHTML = `<div class="lay-h">${sc ? `${KM.DEV[sc.device] ? KM.DEV[sc.device].icon : ''} <b>${esc(sc.name)}</b>` : t('Poza ekranami', 'Outside screens')} <small>(${t('górne = na wierzchu', 'top = in front')})</small></div>` + els.map(e => `<div class="lay-it${ED().sel.has(e.id) ? ' on' : ''}${e.hidden ? ' hid' : ''}" data-eid="${esc(e.id)}"><span class="lay-th">${UI.thumb(e.type, 'clean')}</span><span class="lay-n">${esc(KM.io.elLabel(e))}${e.link ? ' 🔗' : ''}${e.group ? ' ⛓' : ''}</span><button class="ib sm" data-lact="eye" title="${t('Pokaż / ukryj', 'Show / hide')}">${e.hidden ? '🙈' : '👁'}</button><button class="ib sm" data-lact="lock" title="${t('Zablokuj', 'Lock')}">${e.locked ? '🔒' : '🔓'}</button></div>`).join('') + (els.length ? '' : `<div class="hint">${t('Brak elementów. Przeciągnij coś z zakładki „Elementy”.', 'No elements. Drag something from the “Elements” tab.')}</div>`);
  }
};
function leftEvents() {
  $('#leftTabs').addEventListener('click', ev => { const b = ev.target.closest('[data-ltab]'); if (!b) return; UI.ltab = b.dataset.ltab; KM.prefs.ltab = UI.ltab; KM.savePrefs(); UI.renderLeft(); });
  $('#palQ').addEventListener('input', UI.renderLeft);
  const body = $('#leftBody');
  body.addEventListener('click', ev => {
    const h = ev.target.closest('.pal-h'); if (h) { const o = KM.prefs.palOpen = KM.prefs.palOpen || {}; o[h.dataset.cat] = h.parentElement.classList.contains('closed'); KM.savePrefs(); UI.renderLeft(); return; }
    const add = ev.target.closest('[data-menu-btn="add"]'); if (add) { const r = add.getBoundingClientRect(); UI.menuAt(r.left, r.bottom + 4, devItems()); return; }
    const sa = ev.target.closest('[data-sact]'); const si = ev.target.closest('.scr-it');
    if (sa && si) { const id = si.dataset.scr; if (sa.dataset.sact === 'prev') UI.preview(id); if (sa.dataset.sact === 'dup') ED().dupScreen(id); if (sa.dataset.sact === 'del') { ED().selectScreen(id); ED().remove(); } return; }
    if (si) { ED().selectScreen(si.dataset.scr); ED().focusScreen(si.dataset.scr); return; }
    const la = ev.target.closest('[data-lact]'); const li = ev.target.closest('.lay-it');
    if (la && li) { const e = KM.el(li.dataset.eid); KM.change(() => { const k = la.dataset.lact === 'eye' ? 'hidden' : 'locked'; if (e[k]) delete e[k]; else e[k] = true; }); return; }
    if (li) { ED().select([li.dataset.eid], ev.shiftKey || ev.ctrlKey); return; }
  });
  // przeciąganie elementu z palety
  let drag = null;
  body.addEventListener('pointerdown', ev => { const it = ev.target.closest('.pal-it'); if (!it || ev.button !== 0) return; drag = { type: it.dataset.type, sx: ev.clientX, sy: ev.clientY, ghost: null }; ev.preventDefault(); });
  window.addEventListener('pointermove', ev => { if (!drag) return; if (!drag.ghost && Math.hypot(ev.clientX - drag.sx, ev.clientY - drag.sy) > 6) { const g = document.createElement('div'); g.className = 'pal-ghost'; g.innerHTML = UI.thumb(drag.type, KM.P.style); document.body.appendChild(g); drag.ghost = g; } if (drag.ghost) { drag.ghost.style.left = ev.clientX + 'px'; drag.ghost.style.top = ev.clientY + 'px'; } });
  window.addEventListener('pointerup', ev => { if (!drag) return; const d = drag; drag = null; if (d.ghost) { d.ghost.remove(); const r = $('#stage').getBoundingClientRect(); if (ev.clientX > r.left && ev.clientX < r.right && ev.clientY > r.top && ev.clientY < r.bottom) { const w = ED().toWorld(ev.clientX, ev.clientY); ED().add(d.type, w.x, w.y, true); UI.ltab === 'lay' && UI.renderLeft(); } } else if (Math.hypot(ev.clientX - d.sx, ev.clientY - d.sy) < 6) ED().add(d.type); });
}

/* ---------- prawy panel: właściwości ---------- */
const SW = ['#4f46e5', '#7c3aed', '#db2777', '#dc2626', '#ea580c', '#d97706', '#16a34a', '#0f766e', '#0284c7', '#2563eb', '#475569', '#111827'];
const colorRow = (kind, key, val, auto = true) => `<div class="colors">${auto ? `<button class="sw none${!val ? ' on' : ''}" data-ck="${kind}" data-key="${key}" data-cv="" title="auto"></button>` : ''}${SW.map(c => `<button class="sw${val === c ? ' on' : ''}" style="background:${c}" data-ck="${kind}" data-key="${key}" data-cv="${c}"></button>`).join('')}<label class="sw pick" title="${t('inny kolor', 'custom colour')}"><input type="color" data-ck="${kind}" data-key="${key}" data-ci="1" value="${/^#[0-9a-f]{6}$/i.test(val || '') ? val : '#4f46e5'}"></label></div>`;
function applyColor(kind, key, v, merge) { const ed = ED(); if (kind === 'p') return ed.setP(key, v || null); if (kind === 'sbg') { const sc = KM.scr(ed.selScr); if (sc) KM.change(() => { sc.bg = v || '#ffffff'; }, merge ? { merge: 'sbg' } : {}); return; } if (kind === 'acc' && v) { KM.change(() => { KM.P.accent = v; }, merge ? { merge: 'acc' } : {}); UI.renderLeft(); } }
function propField(e, p) {
  const v = e.p[p.k]; const L = `<span class="pl">${esc(p.l())}</span>`;
  switch (p.type) {
    case 'text': return `<label class="fld">${L}<input data-p="${p.k}" value="${esc(v == null ? '' : v)}"></label>`;
    case 'area': case 'items': return `<label class="fld">${L}<textarea data-p="${p.k}" rows="${p.type === 'items' ? 5 : 3}" spellcheck="${p.type === 'area'}">${esc(v == null ? '' : v)}</textarea>${p.type === 'items' ? `<small class="hint">${t('Każda pozycja w osobnym wierszu. Ikonę dodasz nazwą na początku, np. „home Start”.', 'One item per line. Add an icon by name at the start, e.g. “home Home”.')}</small>` : ''}</label>`;
    case 'num': return `<label class="fld inl">${L}<input type="number" data-p="${p.k}" data-num="1" value="${esc(v)}" min="${p.opt ? p.opt[0] : ''}" max="${p.opt ? p.opt[1] : ''}"></label>`;
    case 'range': return `<label class="fld">${L} <b>${+v || 0}</b><input type="range" min="0" max="100" data-p="${p.k}" data-num="1" value="${+v || 0}"></label>`;
    case 'chk': return `<label class="chk"><input type="checkbox" data-p="${p.k}"${v ? ' checked' : ''}> ${esc(p.l())}</label>`;
    case 'seg': return `<div class="fld">${L}<div class="seg">${p.opt.map(([ov, ol]) => `<button class="${String(v) === String(ov) ? 'on' : ''}" data-pk="${p.k}" data-pv="${esc(ov)}" data-pnum="${typeof ov === 'number' ? 1 : ''}">${esc(ol())}</button>`).join('')}</div></div>`;
    case 'color': return `<div class="fld">${L}${colorRow('p', p.k, v)}</div>`;
    case 'icon': return `<div class="fld">${L}<div class="icgrid">${e.type !== 'icon' ? `<button class="${!v ? 'on' : ''}" data-pi="" title="${t('brak', 'none')}">∅</button>` : ''}${KM.iconNames().map(n => `<button class="${v === n ? 'on' : ''}" data-pi="${n}" title="${n}"><svg viewBox="0 0 24 24"><path d="${KM.ICONS[n]}" fill="${n === 'play' ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></button>`).join('')}</div></div>`;
    case 'image': return `<div class="fld">${L}<div class="row"><button class="btn sm" data-act="img">📂 ${t('Wybierz obraz…', 'Choose image…')}</button>${v ? `<button class="btn sm" data-act="noimg">✖ ${t('Usuń obraz', 'Remove')}</button>` : ''}</div></div>`;
  }
  return '';
}
function linkField(els) {
  const e = els[0]; const sc = KM.screenOf(e); const same = (x, y) => (x.link || '') === (y.link || '') && JSON.stringify(x.act || null) === JSON.stringify(y.act || null);
  const all = els.every(x => same(x, e)); const v = !all ? '?' : e.act ? '@' + e.act.k : e.link || '';
  const others = sc ? KM.elsOf(sc).filter(x => !els.includes(x)) : [];
  const opt = (val, lbl) => `<option value="${esc(val)}"${v === val ? ' selected' : ''}>${lbl}</option>`;
  let h = `<div class="ins-sec link-sec"><div class="ins-h">⚡ ${t('Po kliknięciu (prototyp)', 'On click (prototype)')}</div><select data-link="1">${opt('', t('— nic się nie dzieje —', '— nothing happens —'))}<optgroup label="${t('Przejdź do ekranu', 'Go to screen')}">${KM.P.screens.filter(s => s !== sc).map(s => opt(s.id, '➡ ' + esc(s.name))).join('')}${opt('@new', '＋ ' + t('nowy ekran…', 'new screen…'))}${opt('@back', '↩ ' + t('poprzedni ekran (wstecz)', 'previous screen (back)'))}</optgroup><optgroup label="${t('Inne akcje', 'Other actions')}">${opt('@toggle', '👁 ' + t('pokaż / ukryj element', 'show / hide element'))}${opt('@msg', '💬 ' + t('pokaż komunikat', 'show a message'))}${opt('@url', '🌐 ' + t('otwórz adres WWW', 'open a web address'))}</optgroup></select>`;
  if (all && e.act && e.act.k === 'url') h += `<label class="fld"><span class="pl">${t('Adres', 'Address')}</span><input data-actv="1" value="${esc(e.act.v || '')}" placeholder="https://…"></label>`;
  if (all && e.act && e.act.k === 'msg') h += `<label class="fld"><span class="pl">${t('Treść komunikatu', 'Message text')}</span><input data-actv="1" value="${esc(e.act.v || '')}"></label>`;
  if (all && e.act && e.act.k === 'toggle') h += `<label class="fld"><span class="pl">${t('Który element pokazać / ukryć', 'Element to show / hide')}</span><select data-actv="1"><option value="">—</option>${others.map(x => `<option value="${esc(x.id)}"${e.act.v === x.id ? ' selected' : ''}>${esc(KM.io.elLabel(x))}${x.startHidden ? ' 🙈' : ''}</option>`).join('')}</select></label>${e.act.v && KM.el(e.act.v) && !KM.el(e.act.v).startHidden ? `<button class="btn sm" data-act="mkhidden">🙈 ${t('Ukryj ten element na starcie', 'Hide that element at start')}</button>` : ''}`;
  if (all && KM.isClick(e)) {
    h += `<div class="fld"><span class="pl">✨ ${t('Podświetlenie po najechaniu', 'Hover highlight')}</span><div class="seg wrap">${Object.entries(KM.FX).map(([k, f]) => `<button class="${(e.fx || 'glow') === k ? 'on' : ''}" data-fx="${k}">${esc(f())}</button>`).join('')}</div></div>`;
    h += `<details class="css-box"${e.css || e.hover ? ' open' : ''}><summary>🎨 ${t('Własny CSS', 'Custom CSS')}</summary><label class="fld"><span class="pl">${t('Zawsze', 'Always')}</span><textarea data-css="css" rows="2" spellcheck="false" placeholder="cursor: pointer; border-radius: 12px;">${esc(e.css || '')}</textarea></label><label class="fld"><span class="pl">${t('Po najechaniu', 'On hover')} <code>:hover</code></span><textarea data-css="hover" rows="2" spellcheck="false" placeholder="transform: rotate(-2deg); box-shadow: 0 0 12px gold;">${esc(e.hover || '')}</textarea></label><small class="hint">${t('Działa w podglądzie ▶, w eksporcie prototypu i w kodzie HTML+CSS.', 'Works in ▶ preview, in the prototype export and in the HTML+CSS code.')}</small></details>`;
  }
  h += `<label class="chk"><input type="checkbox" data-sh="1"${els.every(x => x.startHidden) ? ' checked' : ''}> 🙈 ${t('Ukryty na starcie (pokaże go akcja „pokaż / ukryj”)', 'Hidden at start (shown by a “show / hide” action)')}</label>`;
  return h + '</div>';
}
/** zmiana akcji z listy */
UI.setAction = (els, v) => {
  const sc = KM.screenOf(els[0]);
  if (v === '@new') { const dev = sc ? sc.device : 'phone'; const pos = KM.nextScreenPos(dev); const ns = KM.newScreen(KM.DEV[dev].name() + ' ' + (KM.P.screens.length + 1), dev, pos.x, pos.y); KM.change(() => { KM.P.screens.push(ns); els.forEach(e => { e.link = ns.id; delete e.act; }); }); UI.toast('＋ ' + t(`Utworzono ekran „${ns.name}” – kliknięcie przeniesie do niego.`, `Created screen “${ns.name}” – a click goes there.`)); return; }
  KM.change(() => els.forEach(e => { delete e.link; delete e.act; if (!v) return; if (v === '@url') e.act = { k: 'url', v: 'https://' }; else if (v === '@msg') e.act = { k: 'msg', v: t('Gotowe!', 'Done!') }; else if (v === '@toggle') e.act = { k: 'toggle', v: '' }; else e.link = v; }));
};
UI.renderSide = () => {
  const el = $('#insp'); const ed = ED(); const els = ed.selEls();
  if (els.length === 1) {
    const e = els[0]; const c = KM.comp(e.type); const sc = KM.screenOf(e); const ox = sc ? sc.x : 0, oy = sc ? sc.y : 0;
    el.innerHTML = `<div class="ins-title"><span class="big-th">${UI.thumb(e.type, 'clean')}</span><b>${esc(c.name())}</b>${e.locked ? ' 🔒' : ''}</div>
<div class="ins-sec geo"><label>X<input type="number" data-g="x" value="${+(e.x - ox)}"></label><label>Y<input type="number" data-g="y" value="${+(e.y - oy)}"></label><label>${t('Szer.', 'W')}<input type="number" data-g="w" value="${esc(e.w)}" min="1"></label><label>${t('Wys.', 'H')}<input type="number" data-g="h" value="${esc(e.h)}" min="1"></label></div>
${c.props.length ? `<div class="ins-sec">${c.props.map(p => propField(e, p)).join('')}</div>` : ''}${linkField(els)}
<div class="ins-sec"><div class="row act-row"><button class="btn sm" data-act="dup">⧉ ${t('Duplikuj', 'Duplicate')}</button><button class="btn sm" data-act="front">⏫ ${t('Na wierzch', 'Front')}</button><button class="btn sm" data-act="back">⏬ ${t('Na spód', 'Back')}</button><button class="btn sm" data-act="lock">${e.locked ? '🔓 ' + t('Odblokuj', 'Unlock') : '🔒 ' + t('Zablokuj', 'Lock')}</button>${e.group ? `<button class="btn sm" data-act="ungroup">⛓ ${t('Rozgrupuj', 'Ungroup')}</button>` : ''}<button class="btn sm danger" data-act="del">🗑 ${t('Usuń', 'Delete')}</button></div></div>`;
  } else if (els.length > 1) {
    el.innerHTML = `<div class="ins-title"><span class="big-ic">▦</span><b>${t('Zaznaczone elementy', 'Selected elements')}: ${els.length}</b></div><div class="ins-sec"><div class="ins-h">${t('Wyrównaj', 'Align')}</div><div class="seg al">${[['l', '⇤'], ['c', '↔'], ['r', '⇥'], ['t', '⤒'], ['m', '↕'], ['b', '⤓']].map(([k, i]) => `<button data-al="${k}">${i}</button>`).join('')}</div><div class="ins-h">${t('Rozłóż równo', 'Distribute')}</div><div class="seg"><button data-dist="h">⫼ ${t('w poziomie', 'horizontally')}</button><button data-dist="v">☰ ${t('w pionie', 'vertically')}</button></div></div>${linkField(els)}<div class="ins-sec"><div class="row act-row"><button class="btn sm" data-act="group">🔗 ${t('Grupuj', 'Group')}</button><button class="btn sm" data-act="ungroup">⛓ ${t('Rozgrupuj', 'Ungroup')}</button><button class="btn sm" data-act="dup">⧉ ${t('Duplikuj', 'Duplicate')}</button><button class="btn sm" data-act="lock">🔒 ${t('Zablokuj', 'Lock')}</button><button class="btn sm danger" data-act="del">🗑 ${t('Usuń', 'Delete')}</button></div></div>`;
  } else if (ed.selScr) {
    const sc = KM.scr(ed.selScr);
    el.innerHTML = `<div class="ins-title"><span class="big-ic">${KM.DEV[sc.device] ? KM.DEV[sc.device].icon : '⬜'}</span><b>${t('Ekran', 'Screen')}</b></div><div class="ins-sec"><label class="fld"><span class="pl">${t('Nazwa', 'Name')}</span><input data-s="name" value="${esc(sc.name)}"></label>
<div class="fld"><span class="pl">${t('Urządzenie', 'Device')}</span><div class="seg wrap">${Object.entries(KM.DEV).map(([k, d]) => `<button class="${sc.device === k ? 'on' : ''}" data-dev="${k}" title="${esc(d.name())}">${d.icon} ${esc(d.name())}</button>`).join('')}</div></div>
<div class="geo"><label>${t('Szer.', 'W')}<input type="number" data-s="w" data-num="1" value="${esc(sc.w)}"></label><label>${t('Wys.', 'H')}<input type="number" data-s="h" data-num="1" value="${esc(sc.h)}"></label></div>
${sc.device === 'browser' ? `<label class="fld"><span class="pl">${t('Adres w pasku przeglądarki', 'Address bar URL')}</span><input data-s="url" value="${esc(sc.url || '')}"></label>` : ''}<div class="fld"><span class="pl">${t('Tło ekranu', 'Background')}</span>${colorRow('sbg', 'bg', sc.bg === '#ffffff' ? '' : sc.bg)}</div>
<label class="fld"><span class="pl">📝 ${t('Opis ekranu (trafia do specyfikacji)', 'Screen description (goes to the spec)')}</span><textarea data-s="notes" rows="4" placeholder="${t('Co użytkownik robi na tym ekranie?', 'What does the user do here?')}">${esc(sc.notes || '')}</textarea></label>
<label class="chk"><input type="checkbox" data-start="1"${KM.P.start === sc.id ? ' checked' : ''}> ▶ ${t('Ekran startowy prototypu', 'Prototype start screen')}</label></div>
<div class="ins-sec"><div class="row act-row"><button class="btn sm pri" data-act="sprev">▶ ${t('Podgląd od tego ekranu', 'Preview from here')}</button><button class="btn sm" data-act="sdup">⧉ ${t('Duplikuj', 'Duplicate')}</button><button class="btn sm" data-act="sexp">📤 ${t('Eksportuj', 'Export')}</button><button class="btn sm danger" data-act="del">🗑 ${t('Usuń ekran', 'Delete screen')}</button></div><div class="stats">${t('Elementów', 'Elements')}: <b>${KM.elsOf(sc).length}</b> · ${t('przejść', 'links')}: <b>${KM.elsOf(sc).filter(e => e.link).length}</b></div></div>`;
  } else {
    const P = KM.P; const demo = st => { const e1 = KM.newEl('button', 10, 8, 100, 36, { text: 'OK' }); e1.id = 'd1' + st; const e2 = KM.newEl('checkbox', 122, 14, 90, 24, { text: t('Tak', 'Yes') }); e2.id = 'd2' + st; const S1 = KM.style(st, P.accent, e1.id), S2 = KM.style(st, P.accent, e2.id); return `<svg viewBox="0 0 220 52"><g transform="translate(10,8)">${KM.comp('button').draw(e1, S1)}</g><g transform="translate(122,14)">${KM.comp('checkbox').draw(e2, S2)}</g></svg>`; };
    el.innerHTML = `<div class="ins-title"><span class="big-ic">🦫</span><b>${t('Projekt', 'Project')}</b></div><div class="ins-sec"><div class="ins-h">✏️ ${t('Styl makiety', 'Mockup style')}</div><div class="styles">${Object.entries(KM.STYLES).map(([k, f]) => `<button class="st-card2${P.style === k ? ' on' : ''}" data-style="${k}">${demo(k)}<span>${esc(f())}</span></button>`).join('')}</div>
<div class="ins-h">🎨 ${t('Kolor przewodni', 'Accent colour')}</div>${colorRow('acc', 'accent', P.accent, false)}</div>
<div class="ins-sec"><label class="chk"><input type="checkbox" data-pp="snap"${P.snap ? ' checked' : ''}> ${t('Siatka i przyciąganie', 'Grid & snapping')}</label><label class="fld inl"><span class="pl">${t('Krok siatki', 'Grid step')}</span><input type="number" min="2" max="64" data-pp="grid" data-num="1" value="${esc(P.grid)}"></label><label class="chk"><input type="checkbox" data-pp="showLinks"${P.showLinks ? ' checked' : ''}> ${t('Pokaż strzałki przejść między ekranami', 'Show link arrows between screens')}</label></div>
<div class="ins-sec"><div class="stats">${t('Ekrany', 'Screens')}: <b>${P.screens.length}</b> · ${t('elementy', 'elements')}: <b>${P.els.length}</b> · ${t('przejścia', 'links')}: <b>${P.els.filter(e => e.link).length}</b></div></div>
<div class="ins-sec tips"><div class="ins-h">💡 ${t('Jak pracować', 'How to work')}</div><ul><li>${t('Przeciągnij element z lewej na ekran albo po prostu go kliknij.', 'Drag an element from the left onto a screen, or just click it.')}</li><li>${t('Dwuklik na elemencie zmienia jego tekst. Pozostałe ustawienia są w tym panelu.', 'Double-click an element to edit its text. Other settings are in this panel.')}</li><li>${t('Połącz przycisk z innym ekranem (sekcja „Po kliknięciu”), a potem uruchom ▶ Podgląd.', 'Link a button to another screen (“On click”), then press ▶ Preview.')}</li><li>${t('Spacja + przeciąganie przesuwa widok, Ctrl + kółko przybliża.', 'Space + drag pans, Ctrl + wheel zooms.')}</li><li>${t('Alt + przeciąganie kopiuje element.', 'Alt + drag copies an element.')}</li></ul></div>`;
  }
};
function sideEvents() {
  const el = $('#insp');
  el.addEventListener('click', ev => {
    const b = ev.target.closest('button'); if (!b) return; const d = b.dataset; const ed = ED(); const els = ed.selEls();
    if (d.pk) { const v = d.pnum ? +d.pv : d.pv; return ed.setP(d.pk, v); }
    if (d.ck && d.cv != null) return applyColor(d.ck, d.key, d.cv);
    if (d.pi != null) return ed.setP('icon', d.pi || '');
    if (d.al) return ed.align(d.al); if (d.dist) return ed.distribute(d.dist);
    if (d.dev) { const sc = KM.scr(ed.selScr); const D = KM.DEV[d.dev]; const inner = KM.elsOf(sc); return KM.change(() => { sc.device = d.dev; sc.w = D.w; sc.h = D.h; for (const e of inner) { if (e.x + e.w > sc.x + sc.w) e.x = Math.max(sc.x, sc.x + sc.w - e.w); if (e.y + e.h > sc.y + sc.h) e.y = Math.max(sc.y, sc.y + sc.h - e.h); } if (d.dev === 'browser' && !sc.url) sc.url = 'https://www.example.com'; }); }
    if (d.style) { KM.change(() => { KM.P.style = d.style; }); return UI.renderLeft(); }
    const a = d.act; if (!a) return;
    if (a === 'dup') ed.duplicate(); if (a === 'front') ed.order('front'); if (a === 'back') ed.order('back'); if (a === 'lock') ed.lock(); if (a === 'ungroup') ed.ungroup(); if (a === 'group') ed.group(); if (a === 'del') ed.remove();
    if (a === 'img') { const i = document.createElement('input'); i.type = 'file'; i.accept = 'image/*'; i.onchange = async () => { if (!i.files[0]) return; const url = await KM.readFileAs(i.files[0], 'url'); ed.setP('src', url, els); }; i.click(); }
    if (a === 'noimg') ed.setP('src', null, els);
    if (a === 'mkhidden') { const x = KM.el(els[0].act.v); if (x) KM.change(() => { x.startHidden = true; }); }
    if (d.fx) KM.change(() => els.forEach(e => { if (d.fx === 'glow') delete e.fx; else e.fx = d.fx; }));
    if (a === 'sprev') UI.preview(ed.selScr); if (a === 'sdup') ed.dupScreen(ed.selScr); if (a === 'sexp') UI.exportDlg('png');
  });
  el.addEventListener('input', ev => {
    const i = ev.target; const ed = ED(); const els = ed.selEls(); const val = i.type === 'checkbox' ? i.checked : i.dataset.num ? (i.value === '' ? null : +i.value) : i.value;
    if (i.dataset.p) { if (i.type === 'range') i.previousElementSibling && (i.parentElement.querySelector('b').textContent = i.value); return ed.setP(i.dataset.p, val, els); }
    if (i.dataset.ci) return applyColor(i.dataset.ck, i.dataset.key, i.value, true);
    if (i.dataset.g) { const e = els[0]; const sc = KM.screenOf(e); const v = +i.value; if (!isFinite(v)) return; KM.change(() => { if (i.dataset.g === 'x') e.x = v + (sc ? sc.x : 0); else if (i.dataset.g === 'y') e.y = v + (sc ? sc.y : 0); else e[i.dataset.g] = Math.max(1, v); }, { merge: 'g' + i.dataset.g + e.id }); return; }
    if (i.dataset.s) { const sc = KM.scr(ed.selScr); if (!sc) return; KM.change(() => { sc[i.dataset.s] = i.dataset.num ? Math.max(60, +i.value || 60) : i.value; }, { merge: 's' + i.dataset.s + sc.id }); if (i.dataset.s === 'name') UI.renderLeft(); return; }
    if (i.dataset.pp) { KM.change(() => { KM.P[i.dataset.pp] = i.dataset.num ? Math.max(2, Math.min(64, +i.value || 8)) : i.checked; }, { merge: 'pp' + i.dataset.pp }); return; }
    if (i.dataset.start) { KM.change(() => { KM.P.start = i.checked ? ed.selScr : (KM.P.screens.find(s => s.id !== ed.selScr) || {}).id || ed.selScr; }); return; }
    if (i.dataset.link) { UI.setAction(els, i.value); return; }
    if (i.dataset.actv) { KM.change(() => els.forEach(e => { if (e.act) e.act.v = i.value; }), { merge: 'actv' }); return; }
    if (i.dataset.css) { KM.change(() => els.forEach(e => { if (i.value.trim()) e[i.dataset.css] = i.value; else delete e[i.dataset.css]; }), { merge: 'css' + i.dataset.css }); return; }
    if (i.dataset.sh) { KM.change(() => els.forEach(e => { if (i.checked) e.startHidden = true; else delete e.startHidden; })); return; }
  });
}
/* ---------- status ---------- */
UI.status = () => { const sc = ED().targetScreen(); const s = ED().sel.size; $('#stLeft').innerHTML = `<span>📱 ${t('ekrany', 'screens')}: <b>${KM.P.screens.length}</b></span><span>🧩 ${t('elementy', 'elements')}: <b>${KM.P.els.length}</b></span>${sc ? `<span>${t('bieżący', 'current')}: <b>${esc(sc.name)}</b></span>` : ''}${s ? `<span>${t('zaznaczone', 'selected')}: <b>${s}</b></span>` : ''}<span>${esc(KM.STYLES[KM.P.style] ? KM.STYLES[KM.P.style]() : '')}</span><span class="st-save">${esc(KM.app.savedLabel())}</span>`; };
UI.afterRender = () => { UI.renderTop(); UI.status(); const ae = document.activeElement; const inSide = ae && $('#insp').contains(ae) && /INPUT|TEXTAREA|SELECT/.test(ae.tagName) && ae.type !== 'checkbox'; if (!inSide) UI.renderSide(); if (UI.ltab !== 'pal') UI.renderLeft(); };
UI.renderAll = () => { UI.renderTop(); UI.renderLeft(); KM.render(); UI.renderSide(); };

/* ---------- podgląd prototypu ---------- */
UI.previewing = false; let pHist = [], pCur = null;
UI.preview = (from) => {
  if (!KM.P.screens.length) { UI.toast('ℹ️ ' + t('Najpierw dodaj ekran.', 'Add a screen first.')); return; }
  if (ED().editing) ED().commitEdit(); UI.previewing = true; pHist = []; document.body.classList.add('previewing');
  const box = $('#preview'); box.style.display = 'flex';
  box.querySelector('.pv-sel').innerHTML = KM.P.screens.map(s => `<option value="${esc(s.id)}">${esc(s.name)}</option>`).join('');
  pShown = new Set(); showP(from || KM.P.start || KM.P.screens[0].id, false);
};
let pShown = new Set();
/** warstwa interaktywna: element jako osobny obrazek w pozycji %, z efektem CSS */
UI.liveLayer = (sc, fb, pad, W, H, shown) => {
  const live = KM.liveEls(sc, shown); let css = '';
  const html = live.map(e => { e = KM.geo(e); const f = KM.fxCSS(e); const clk = KM.isClick(e); if (clk) { const q = '#' + CSS.escape('h_' + e.id); css += `${q}{${f.base}}${q}:hover{${f.hover}}${q}:active{${f.active}}`; } const go = e.act ? `data-act="${esc(e.act.k)}" data-v="${esc(e.act.v || '')}"` : `data-go="${esc(e.link || '')}"`;
    return `<${clk ? 'a' : 'div'} class="${clk ? 'hot' : 'live'}" id="h_${esc(e.id)}" ${clk ? go : ''} title="${esc(clk ? KM.actLabel(e) : '')}" style="left:${(e.x - fb.x + pad) / W * 100}%;top:${(e.y - fb.y + pad) / H * 100}%;width:${e.w / W * 100}%;height:${e.h / H * 100}%"><svg viewBox="0 0 ${e.w} ${e.h}" preserveAspectRatio="none" overflow="visible">${KM.drawEl(Object.assign({}, e, { x: 0, y: 0 }), { plain: true })}</svg></${clk ? 'a' : 'div'}>`; }).join('');
  return { html, css, ids: new Set(KM.elsOf(sc).filter(e => KM.isClick(e) || e.startHidden).map(e => e.id)) };
};
function showP(id, push) {
  const sc = KM.scr(id); if (!sc) return; if (push !== undefined) { if (push && pCur) pHist.push(pCur); if (pCur !== id) pShown = new Set(); } pCur = id;
  const pad = 20; const fb = KM.frameBox(sc); const W = fb.w + pad * 2, H = fb.h + pad * 2;
  const L = UI.liveLayer(sc, fb, pad, W, H, pShown);
  const st = $('#preview .pv-stage'); st.innerHTML = `<style>${L.css}</style><div class="pv-wrap" style="aspect-ratio:${W}/${H}">${KM.screenSVG(sc, { frame: true, pad, bg: '', hide: L.ids })}${L.html}<div class="pv-msg"></div></div>`;
  const r = st.getBoundingClientRect(); const k = Math.min((r.width - 20) / W, (r.height - 20) / H); const wrap = st.querySelector('.pv-wrap'); wrap.style.width = W * k + 'px'; wrap.style.height = H * k + 'px';
  $('#preview .pv-sel').value = id; $('#preview .pv-back').disabled = !pHist.length;
  $('#preview .pv-info').textContent = `${KM.P.screens.indexOf(sc) + 1} / ${KM.P.screens.length} · ${KM.elsOf(sc).filter(KM.isClick).length} ${t('klikalnych elementów', 'clickable elements')}`;
}
function runAct(a) {
  const k = a.dataset.act, v = a.dataset.v;
  if (k === 'url') { if (v && /^https?:\/\//i.test(v)) window.open(v, '_blank', 'noopener'); else UI.toast('🌐 ' + (v || '?')); }
  if (k === 'msg') { const m = $('#preview .pv-msg'); m.textContent = v; m.classList.remove('on'); void m.offsetWidth; m.classList.add('on'); }
  if (k === 'toggle') { if (pShown.has(v)) pShown.delete(v); else pShown.add(v); const el = KM.el(v); if (el && !el.startHidden) { /* zwykły element – ukrywanie */ } showP(pCur); }
}
UI.previewBack = () => { if (pHist.length) { pShown = new Set(); showP(pHist.pop(), false); } };
UI.endPreview = () => { UI.previewing = false; document.body.classList.remove('previewing'); $('#preview').style.display = 'none'; if (pCur && KM.scr(pCur)) { ED().curScr = pCur; } };
UI.previewKey = ev => { if (ev.key === 'Escape') { ev.preventDefault(); UI.endPreview(); } else if (ev.key === 'Backspace' || ev.key === 'ArrowLeft') { ev.preventDefault(); UI.previewBack(); } };
function previewEvents() {
  const box = $('#preview');
  box.addEventListener('click', ev => { const a = ev.target.closest('.hot'); if (a) { ev.preventDefault(); if (a.dataset.act) return runAct(a); const g = a.dataset.go; if (g === '@back') UI.previewBack(); else if (g) showP(g, true); return; }
    if (ev.target.closest('.pv-back')) return UI.previewBack(); if (ev.target.closest('.pv-x')) return UI.endPreview();
    if (ev.target.closest('.pv-wrap')) { box.classList.add('flash'); setTimeout(() => box.classList.remove('flash'), 550); } });
  box.querySelector('.pv-sel').addEventListener('change', ev => showP(ev.target.value, true));
  window.addEventListener('resize', () => { if (UI.previewing && pCur) showP(pCur); });
}

/* ---------- eksport ---------- */
function optsHtml(op, o) {
  const seg = (k, list) => `<div class="seg">${list.map(([v, l]) => `<button class="${o[k] === v ? 'on' : ''}" data-o="${k}" data-v="${v}">${l}</button>`).join('')}</div>`;
  return (op.includes('what') ? `<div class="fld"><span>${t('Co eksportować', 'What to export')}</span>${seg('what', [['cur', t('bieżący ekran', 'current screen')], ['all', t('wszystkie ekrany', 'all screens') + ` (${KM.P.screens.length})`], ['canvas', t('cały obszar', 'whole canvas')]])}</div>` : '') +
    (op.includes('scale') ? `<div class="fld"><span>${t('Rozdzielczość', 'Resolution')}</span>${seg('scale', [[1, '1×'], [2, '2×'], [3, '3×']])}</div>` : '') +
    (op.includes('quality') ? `<label class="fld">${t('Jakość', 'Quality')} ${Math.round(o.quality * 100)}%<input type="range" min="0.5" max="1" step="0.02" value="${+o.quality}" data-o="quality"></label>` : '') +
    (op.includes('mono') ? `<div class="fld"><span>${t('Kolory', 'Colours')}</span>${seg('mono', [[false, '🎨 ' + t('kolorowo', 'colour')], [true, '🖤 ' + t('oszczędzanie tuszu', 'ink saver')]])}</div>` : '') +
    (op.includes('paper') ? `<div class="fld"><span>${t('Papier', 'Paper')}</span>${seg('paper', [['a4', 'A4'], ['a3', 'A3'], ['letter', 'Letter'], ['fit', t('dopasuj', 'fit')]])}</div><div class="fld"><span>${t('Orientacja', 'Orientation')}</span>${seg('orient', [['auto', t('auto', 'auto')], ['portrait', t('pionowa', 'portrait')], ['landscape', t('pozioma', 'landscape')]])}</div>` : '') +
    (op.includes('frame') ? `<label class="chk"><input type="checkbox" data-o="frame"${o.frame ? ' checked' : ''}> ${t('z ramką urządzenia', 'with device frame')}</label><br>` : '') +
    (op.includes('transparent') ? `<label class="chk"><input type="checkbox" data-o="transparent"${o.transparent ? ' checked' : ''}> ${t('przezroczyste tło', 'transparent background')}</label><br>` : '') +
    (op.includes('title') ? `<label class="chk"><input type="checkbox" data-o="title"${o.title ? ' checked' : ''}> ${t('dodaj nazwę ekranu', 'add screen name')}</label>` : '');
}
const HINT = () => ({ kmk: t('Plik projektu – otworzysz go ponownie w CappyMockup.', 'Project file – reopen it in CappyMockup.'), png: t('Obraz bezstratny – idealny do prezentacji i dokumentacji.', 'Lossless image – great for slides and docs.'), jpg: t('Mniejszy plik, pełne tło.', 'Smaller file, solid background.'), webp: t('Nowoczesny format do stron WWW.', 'Modern web format.'), bmp: t('Dla starszych programów.', 'For older programs.'), svg: t('Grafika wektorowa – ostra przy każdym powiększeniu.', 'Vector – sharp at any zoom.'), pdf: t('Każdy ekran na osobnej stronie.', 'Each screen on its own page.'), docx: t('Specyfikacja: obraz każdego ekranu, opis i lista przejść.', 'Spec: every screen, its description and links.'), pptx: t('Slajd dla każdego ekranu z opisem i przejściami.', 'One slide per screen with notes and links.'), md: t('Tekstowa specyfikacja ekranów i elementów.', 'Text spec of screens and elements.'), proto: t('Jeden plik HTML – klikasz przyciski i przechodzisz między ekranami jak w prawdziwej aplikacji.', 'One HTML file – click buttons to move between screens like a real app.'), code: t('Prawdziwe znaczniki HTML (button, input, nav…) i CSS – punkt wyjścia do zakodowania strony.', 'Real HTML tags (button, input, nav…) and CSS – a starting point for coding the page.'), drawio: t('Otwórz i edytuj w diagrams.net albo w CappyDiagram.', 'Open and edit in diagrams.net or CappyDiagram.'), excal: t('Otwórz w Excalidraw (excalidraw.com).', 'Open in Excalidraw (excalidraw.com).') });
UI.exportDlg = (sel) => {
  const F = KM.io.formats(); const G = KM.io.groups(); let cur = F.find(f => f.id === (sel || KM.prefs.lastExport)) || F[1];
  const o = Object.assign({ what: 'cur', scale: 2, quality: 0.92, paper: 'a4', orient: 'auto', frame: true, transparent: false, title: false, mono: false }, KM.prefs.expOpts || {});
  const m = UI.modal(`<div class="mh">📤 ${t('Eksportuj', 'Export')}<button class="btn xs ghost" data-close>✕</button></div><div class="mb exp"><div class="exp-list"></div><div class="exp-r"><div class="exp-prev"></div><div class="exp-opts"></div></div></div><div class="mf"><span class="hint">${t('Wszystko powstaje w przeglądarce – nic nie jest wysyłane.', 'Everything is made in your browser – nothing is uploaded.')}</span><span class="sp"></span><button class="btn" data-close>${t('Anuluj', 'Cancel')}</button><button class="btn pri" data-act="go">${t('Eksportuj', 'Export')}</button></div>`, 'wide');
  const list = m.querySelector('.exp-list'); list.innerHTML = Object.entries(G).map(([g, gn]) => `<div class="exp-g">${esc(gn)}</div>` + F.filter(f => f.grp === g).map(f => `<button class="exp-it" data-f="${f.id}"><span class="ei">${f.icon}</span><span>${esc(f.name)}</span><small>${esc(f.ext)}</small></button>`).join('')).join('');
  const draw = () => {
    list.querySelectorAll('.exp-it').forEach(b => b.classList.toggle('on', b.dataset.f === cur.id)); const prev = m.querySelector('.exp-prev');
    if (cur.text) prev.innerHTML = `<pre class="code small">${esc(String(cur.text()).split('\n').slice(0, 60).join('\n'))}</pre><button class="btn xs" data-act="copytxt">📋 ${t('Kopiuj tekst', 'Copy text')}</button>`;
    else { const sc = (cur.opts || []).includes('what') && o.what === 'canvas' ? null : ED().targetScreen(); prev.innerHTML = `<div class="thumb">${KM.screenSVG(sc, { frame: o.frame, mono: (cur.opts || []).includes('mono') && o.mono, title: o.title && (cur.opts || []).includes('title') ? (sc ? sc.name : '') : '', bg: o.transparent && /png|svg/.test(cur.id) ? '' : '#ffffff' })}</div>`; }
    m.querySelector('.exp-opts').innerHTML = optsHtml(cur.opts || [], o) + `<div class="hint">${esc(HINT()[cur.id] || '')}</div>`;
  };
  m.addEventListener('click', async ev => {
    const f = ev.target.closest('[data-f]'); if (f) { cur = F.find(x => x.id === f.dataset.f); draw(); return; }
    const ob = ev.target.closest('[data-o][data-v]'); if (ob) { const v = ob.dataset.v; o[ob.dataset.o] = v === 'true' ? true : v === 'false' ? false : isNaN(+v) ? v : +v; draw(); return; }
    const a = ev.target.closest('[data-act]'); if (!a) return;
    if (a.dataset.act === 'copytxt') UI.copy(cur.text());
    if (a.dataset.act === 'go') { a.disabled = true; a.textContent = '⏳ ' + t('Przygotowuję…', 'Preparing…'); KM.prefs.lastExport = cur.id; KM.prefs.expOpts = o; KM.savePrefs(); try { await cur.run(o); if (cur.id !== 'kmk') UI.toast('✅ ' + t('Wyeksportowano', 'Exported') + ': ' + cur.name); UI.closeModal(); } catch (e) { console.error(e); UI.toast('⛔ ' + e.message, 'err'); a.disabled = false; a.textContent = t('Eksportuj', 'Export'); } }
  });
  m.addEventListener('change', ev => { const el = ev.target; if (!el.dataset.o) return; o[el.dataset.o] = el.type === 'checkbox' ? el.checked : +el.value; draw(); });
  draw();
};

/* ---------- druk ---------- */
UI.printDlg = () => {
  const o = Object.assign({ what: KM.P.screens.length > 1 ? 'all' : 'cur', paper: 'a4', orient: 'auto', title: true, mono: false, frame: true, notes: true }, KM.prefs.printOpts || {});
  const m = UI.modal(`<div class="mh">🖨️ ${t('Drukuj', 'Print')}<button class="btn xs ghost" data-close>✕</button></div><div class="mb exp pr"><div class="exp-prev"><div class="thumb"></div></div><div class="exp-opts"></div></div><div class="mf"><span class="hint">${t('W oknie drukowania możesz też wybrać „Zapisz jako PDF”.', 'In the print window you can also choose “Save as PDF”.')}</span><span class="sp"></span><button class="btn" data-close>${t('Anuluj', 'Cancel')}</button><button class="btn pri" data-act="go">🖨️ ${t('Drukuj', 'Print')}</button></div>`, 'wide');
  const draw = () => {
    const sc = o.what === 'canvas' ? null : ED().targetScreen(); m.querySelector('.thumb').innerHTML = KM.screenSVG(sc, { frame: o.frame, mono: o.mono, title: o.title ? KM.P.title + (sc ? ' – ' + sc.name : '') : '' });
    const seg = (k, list) => `<div class="seg">${list.map(([v, l]) => `<button class="${o[k] === v ? 'on' : ''}" data-o="${k}" data-v="${v}">${l}</button>`).join('')}</div>`;
    m.querySelector('.exp-opts').innerHTML = `<div class="fld"><span>${t('Co drukować', 'What to print')}</span>${seg('what', [['cur', t('bieżący ekran', 'current screen')], ['all', t('wszystkie ekrany', 'all screens') + ` (${KM.P.screens.length})`], ['canvas', t('cały obszar', 'whole canvas')]])}</div>` +
      `<div class="fld"><span>${t('Kolory', 'Colours')}</span>${seg('mono', [[false, '🎨 ' + t('kolorowo', 'colour')], [true, '🖤 ' + t('oszczędzanie tuszu', 'ink saver')]])}<small class="hint">${o.mono ? t('Czarne linie i teksty, białe wypełnienia i tła, bez cieni i kolorowych przycisków.', 'Black lines and text, white fills and backgrounds, no shadows or coloured buttons.') : t('Makieta w wybranym stylu i kolorach.', 'The mockup in its style and colours.')}</small></div>` +
      `<div class="fld"><span>${t('Papier', 'Paper')}</span>${seg('paper', [['a4', 'A4'], ['a3', 'A3'], ['letter', 'Letter']])}</div><div class="fld"><span>${t('Orientacja', 'Orientation')}</span>${seg('orient', [['auto', t('automatyczna', 'automatic')], ['portrait', t('pionowa', 'portrait')], ['landscape', t('pozioma', 'landscape')]])}</div>` +
      `<label class="chk"><input type="checkbox" data-o="frame"${o.frame ? ' checked' : ''}> ${t('z ramką urządzenia', 'with device frame')}</label><br><label class="chk"><input type="checkbox" data-o="title"${o.title ? ' checked' : ''}> ${t('tytuł na górze strony', 'title at the top')}</label><br><label class="chk"><input type="checkbox" data-o="notes"${o.notes ? ' checked' : ''}> ${t('opis ekranu i lista przejść pod obrazem', 'screen description and links under the image')}</label>`;
  };
  m.addEventListener('click', ev => { const b = ev.target.closest('[data-o][data-v]'); if (b) { const v = b.dataset.v; o[b.dataset.o] = v === 'true' ? true : v === 'false' ? false : v; draw(); return; } if (ev.target.closest('[data-act="go"]')) { KM.prefs.printOpts = o; KM.savePrefs(); UI.closeModal(); KM.io.print(o); } });
  m.addEventListener('change', ev => { const el = ev.target; if (el.dataset.o) { o[el.dataset.o] = el.checked; draw(); } });
  draw();
};

/* ---------- ekran startowy ---------- */
UI.start = (first) => {
  const recent = KM.app.recent();
  const thumbs = KM.TEMPLATES.map(tp => { const keep = KM.P; KM.P = tp.make(); const s = KM.screenSVG(null, { pad: 10 }).replace(/width="[\d.]+" height="[\d.]+"/, 'width="100%" height="100%" preserveAspectRatio="xMidYMid meet"'); KM.P = keep; return s; });
  const m = UI.modal(`<div class="start"><div class="st-hero"><div class="st-logo">${KM.LOGO(64)}</div><div><h1>CappyMockup</h1><p>${t('Projektuj makiety aplikacji i stron WWW: przeciągnij przyciski, pola i menu na ekran, połącz ekrany i kliknij ▶, aby przetestować prototyp.', 'Design app and website mockups: drag buttons, fields and menus onto a screen, link screens and press ▶ to try the prototype.')}</p></div>${first ? '' : '<button class="btn xs ghost st-x" data-close>✕</button>'}</div>
<div class="st-sec">${t('Nowy pusty projekt – wybierz urządzenie', 'New blank project – choose a device')}</div><div class="st-devs">${Object.entries(KM.DEV).map(([k, d]) => `<button class="st-dev" data-dev="${k}"><span>${d.icon}</span><b>${esc(d.name())}</b><small>${d.w}×${d.h}</small></button>`).join('')}</div>
<div class="st-sec">${t('…albo zacznij od przykładu', '…or start from an example')}</div><div class="st-grid">${KM.TEMPLATES.map((tp, i) => `<button class="st-card" data-tpl="${tp.id}"><div class="st-th">${thumbs[i]}</div><b>${tp.icon} ${esc(tp.name())}</b></button>`).join('')}</div>
<div class="st-row"><button class="btn" data-act="open">📂 ${t('Otwórz plik…', 'Open file…')}</button>${KM.app.hasAutosave() && first ? `<button class="btn pri" data-act="continue">↩ ${t('Wróć do ostatniej pracy', 'Continue last work')}</button>` : ''}</div>
${recent.length ? `<div class="st-sec">${t('Ostatnie projekty', 'Recent projects')}</div><div class="st-recent">${recent.map((r, i) => `<button data-recent="${i}"><b>${esc(r.title)}</b><span>${esc(new Date(r.at).toLocaleString(KM.lang === 'en' ? 'en-GB' : 'pl-PL'))} · ${+r.screens || 0} ${t('ekr.', 'scr.')}</span></button>`).join('')}</div>` : ''}<div class="st-foot">© 2026 CappySoft.pl</div></div>`, 'startm' + (first ? ' sticky' : ''));
  m.addEventListener('click', ev => {
    const dv = ev.target.closest('[data-dev]'); if (dv) { UI.closeModal(); KM.app.newProject(null, dv.dataset.dev); return; }
    const tp = ev.target.closest('[data-tpl]'); if (tp) { UI.closeModal(); KM.app.newProject(KM.template(tp.dataset.tpl)); return; }
    const r = ev.target.closest('[data-recent]'); if (r) { UI.closeModal(); KM.app.openRecent(+r.dataset.recent); return; }
    const a = ev.target.closest('[data-act]'); if (!a) return; if (a.dataset.act === 'open') { UI.closeModal(); KM.app.open(); } if (a.dataset.act === 'continue') UI.closeModal();
  });
};
UI.help = () => {
  const K = [[t('przeciągnij z palety', 'drag from palette'), t('dodaje element na ekran (albo kliknij)', 'adds an element (or just click)')], [t('dwuklik / Enter', 'double-click / Enter'), t('edycja tekstu elementu', 'edit element text')], ['Shift + ' + t('klik', 'click'), t('dodaj do zaznaczenia', 'add to selection')], [t('przeciągnij po ekranie', 'drag on a screen'), t('zaznacz ramką', 'box select')], ['Alt + ' + t('przeciągnij', 'drag'), t('kopiuj element', 'copy element')], ['Shift + ' + t('przeciągnij', 'drag'), t('ruch tylko w poziomie / pionie; przy uchwycie – zachowaj proporcje', 'move straight; on a handle – keep ratio')], [t('strzałki (Shift)', 'arrows (Shift)'), t('przesuń o 1 px (10 px)', 'nudge 1 px (10 px)')], ['Del', t('usuń', 'delete')], ['Ctrl+C / X / V / D', t('kopiuj / wytnij / wklej / duplikuj', 'copy / cut / paste / duplicate')], ['Ctrl+G / Ctrl+Shift+G', t('grupuj / rozgrupuj', 'group / ungroup')], ['Ctrl+] / [', t('do przodu / do tyłu', 'forward / backward')], ['Ctrl+L', t('zablokuj', 'lock')], ['Ctrl+Z / Y', t('cofnij / ponów', 'undo / redo')], [t('Spacja + przeciągnij', 'Space + drag'), t('przesuń widok', 'pan')], ['Ctrl + ' + t('kółko', 'wheel'), t('powiększenie', 'zoom')], ['Ctrl+0 / Ctrl+1', t('pokaż wszystko / 100%', 'fit all / 100%')], ['F5', t('podgląd prototypu', 'prototype preview')], ['Ctrl+S / O / E / P', t('zapisz / otwórz / eksportuj / drukuj', 'save / open / export / print')]];
  UI.modal(`<div class="mh">⌨️ ${t('Skróty i wskazówki', 'Shortcuts & tips')}<button class="btn xs ghost" data-close>✕</button></div><div class="mb help"><table>${K.map(([k, v]) => `<tr><td><kbd>${esc(k)}</kbd></td><td>${esc(v)}</td></tr>`).join('')}</table><ul><li>${t('Kliknij nazwę ekranu nad ramką, aby go zaznaczyć i przesunąć razem z zawartością.', 'Click the screen name above the frame to select and move it with its content.')}</li><li>${t('Wklej (Ctrl+V) zrzut ekranu albo upuść obraz, aby odrysować istniejący projekt. Zablokuj go Ctrl+L.', 'Paste (Ctrl+V) a screenshot or drop an image to trace an existing design. Lock it with Ctrl+L.')}</li><li>${t('Na liście (lista, menu, zakładki) każda pozycja to osobny wiersz. Ikonę dodasz nazwą na początku, np. „home Start”.', 'In lists (list, menu, tabs) each item is one line. Add an icon by name at the start, e.g. “home Home”.')}</li><li>${t('Eksport „Kod HTML + CSS” zamienia makietę w prawdziwe znaczniki HTML.', 'The “HTML + CSS code” export turns the mockup into real HTML tags.')}</li></ul></div>`, 'wide');
};
UI.about = () => UI.modal(`<div class="mh">ℹ️ ${t('O programie', 'About')}<button class="btn xs ghost" data-close>✕</button></div><div class="mb about"><div class="st-logo">${KM.LOGO(72)}</div><h2>CappyMockup 1.0</h2><p>${t('Projektant makiet interfejsu w przeglądarce: aplikacje mobilne, strony WWW i programy. Działa bez instalacji i bez internetu.', 'A UI mockup designer in your browser: mobile apps, websites and desktop programs. No install, works offline.')}</p><p>${t('Licencja', 'Licence')}: MIT · © 2026 <a href="https://cappysoft.pl" target="_blank" rel="noopener">CappySoft.pl</a></p></div>`, 'small');

/* ---------- start interfejsu ---------- */
UI.init = () => {
  $('#newBtn').onclick = () => UI.start(); $('#openBtn').onclick = () => KM.app.open(); $('#saveBtn').onclick = () => KM.app.save(); $('#printBtn').onclick = () => UI.printDlg();
  $('#undoBtn').onclick = UI.undo; $('#redoBtn').onclick = UI.redo; $('#scrBtn').onclick = ev => { const r = ev.currentTarget.getBoundingClientRect(); UI.menuAt(r.left, r.bottom + 4, devItems()); }; $('#imgBtn').onclick = UI.pickImage; $('#prevBtn').onclick = () => UI.preview();
  $('#expBtn').onclick = () => UI.exportDlg(); $('#langBtn').onclick = () => KM.app.setLang(KM.lang === 'pl' ? 'en' : 'pl'); $('#themeBtn').onclick = () => KM.app.theme(); $('#helpBtn').onclick = UI.help;
  $('#zIn').onclick = () => ED().zoomAt(ED().view().z * 1.2); $('#zOut').onclick = () => ED().zoomAt(ED().view().z / 1.2); $('#zFit').onclick = () => ED().fit(true); $('#zoomLbl').onclick = () => ED().zoomAt(1);
  $('#title').addEventListener('change', e => KM.change(() => { KM.P.title = e.target.value.trim() || 'CappyMockup'; })); $('#title').addEventListener('keydown', e => { if (e.key === 'Enter') e.target.blur(); });
  $$('.tb-menu').forEach(b => b.addEventListener('click', () => { const open = b.classList.contains('open'); UI.closeMenus(); if (open) return; const r = b.getBoundingClientRect(); UI.menuAt(r.left, r.bottom + 4, MENUS[b.dataset.menu]()); b.classList.add('open'); }));
  leftEvents(); sideEvents(); previewEvents();
  window.addEventListener('dragover', e => { if (e.dataTransfer && [...e.dataTransfer.types].includes('Files')) e.preventDefault(); });
  window.addEventListener('drop', e => { if (!e.dataTransfer || !e.dataTransfer.files.length) return; e.preventDefault(); const r = $('#stage').getBoundingClientRect(); const at = e.clientX > r.left && e.clientY > r.top ? ED().toWorld(e.clientX, e.clientY) : null; [...e.dataTransfer.files].forEach(f => KM.io.openFile(f, at)); });
};
})();
