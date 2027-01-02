/* CappyMockup · aplikacja: start, zapis i odczyt .CappyMockup, autozapis, ostatnie projekty, język, motyw */
'use strict';
(function () {
const { t, $ } = KM;
const APP = KM.app = {};
const Q = new URLSearchParams(location.search);
const AUTO = 'kapimockup.autosave', RECENT = 'kapimockup.recent';
/* Tytuł karty: stały opis, dopóki widać projekt przykładowy z pierwszego uruchomienia, potem „nazwa projektu – CappyMockup” */
let wzor; KM.tytul = () => { if (wzor === undefined) wzor = APP.hasAutosave() || Q.get('template') || location.hash ? null : KM.P.title; document.title = KM.P.title === wzor ? t('CappyMockup – projektant makiet aplikacji i stron WWW', 'CappyMockup – app and website mockup designer') : `${KM.P.title} – CappyMockup`; };
KM.LOGO = (s = 32) => { const id = "lg" + s + Math.random().toString(36).slice(2, 6); return `<svg width="${s}" height="${s}" viewBox="0 0 100 100" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0f766e"/><stop offset="1" stop-color="#6366f1"/></linearGradient></defs><rect x="4" y="4" width="92" height="92" rx="24" fill="url(#${id})"/><rect x="13" y="13" width="46" height="56" rx="7" fill="#ffffff" opacity=".96"/><rect x="13" y="13" width="46" height="10" rx="7" fill="#c7d2fe"/><rect x="13" y="19" width="46" height="4" fill="#c7d2fe"/><rect x="19" y="29" width="34" height="14" rx="2" fill="#e2e8f0"/><path d="M19 29L53 43M53 29L19 43" stroke="#94a3b8" stroke-width="1.2"/><rect x="19" y="47" width="34" height="5" rx="2.5" fill="#e2e8f0"/><rect x="19" y="56" width="22" height="7" rx="3.5" fill="#6366f1"/><rect x="64" y="16" width="22" height="7" rx="3.5" fill="#fde68a"/><rect x="64" y="27" width="22" height="7" rx="3.5" fill="#a7f3d0"/><ellipse cx="58" cy="85" rx="26" ry="4" fill="#000" opacity=".15"/><g transform="translate(40 50) scale(1.2)"><ellipse cx="18" cy="19" rx="16" ry="10" fill="#b98258"/><rect x="6" y="24" width="4.5" height="8" rx="2" fill="#7a4f31"/><rect x="11.5" y="24.5" width="4.5" height="7.5" rx="2" fill="#8a5c3b"/><rect x="21" y="24" width="4.5" height="8" rx="2" fill="#7a4f31"/><rect x="26" y="24.5" width="4.5" height="7.5" rx="2" fill="#8a5c3b"/><ellipse cx="14" cy="15" rx="10" ry="4" fill="#c8946a" opacity=".55"/><ellipse cx="27" cy="13" rx="9" ry="8" fill="#b98258"/><rect x="28" y="8" width="13" height="13" rx="6" fill="#a3714b"/><ellipse cx="23" cy="6" rx="3.2" ry="2.8" fill="#7a4f31"/><ellipse cx="23" cy="6.4" rx="1.7" ry="1.5" fill="#5d3a22"/><circle cx="29" cy="11.5" r="1.9" fill="#2b1a10"/><circle cx="29.6" cy="10.9" r=".6" fill="#fff"/><ellipse cx="38.6" cy="12.6" rx=".9" ry="1.5" fill="#3b2414"/><circle cx="31.5" cy="16.5" r="2" fill="#ff8fa3" opacity=".5"/><path d="M35 17.5 q2 1.8 4 0" stroke="#5a3a24" stroke-width=".8" fill="none"/></g></svg>`; };

APP.setLang = l => { KM.lang = l; KM.prefs.lang = l; KM.savePrefs(); document.documentElement.lang = l; KM.ui.renderAll(); };
APP.theme = () => { const d = !document.body.classList.contains('dark'); document.body.classList.toggle('dark', d); KM.prefs.dark = d; KM.savePrefs(); };

APP.newProject = (tpl, device) => {
  let P; if (tpl) P = tpl.make(); else { P = KM.newProject(); KM.P = P; const s = KM.newScreen(KM.DEV[device || 'phone'].name() + ' 1', device || 'phone', 0, 0); const pad = KM.framePad(s); s.x = pad[3]; s.y = pad[0]; P.screens.push(s); P.start = s.id; if (device === 'phone' || !device) P.els.push(KM.newEl('statusbar', s.x, s.y, s.w, 28), KM.newEl('homebar', s.x, s.y + s.h - 24, s.w, 24)); }
  KM.P = KM.normalize(P); APP.handle = null; KM.clearHist(); KM.ed.sel.clear(); KM.ed.selScr = null; KM.ed.curScr = KM.P.screens[0] ? KM.P.screens[0].id : null;
  KM.ui.renderAll(); APP.autosave(); setTimeout(() => { if (KM.P.screens.length === 1) KM.ed.focusScreen(KM.P.screens[0].id, false); else KM.ed.fit(); }, 30);
};
APP.loadProject = (obj, name) => {
  try { obj = KM.normalize(obj); } catch (e) { KM.ui.toast('⛔ ' + e.message, 'err'); return; }
  const nf = !obj.view; KM.P = obj; KM.clearHist(); KM.ed.sel.clear(); KM.ed.selScr = null; KM.ed.curScr = KM.P.start || null; KM.ui.renderAll(); setTimeout(() => { if (nf) KM.ed.fit(); else KM.render(); }, 30);
  APP.autosave(); APP.addRecent(); if (name) KM.ui.toast('📂 ' + t('Otwarto', 'Opened') + ': ' + name);
};
const serialize = () => JSON.stringify(Object.assign({}, KM.P, { format: KM.FORMAT, version: KM.VERSION, app: 'CappyMockup 1.0 – CappySoft.pl', modified: new Date().toISOString() }));
APP.serialize = serialize;
APP.save = async (asNew) => {
  if (KM.ed.editing) KM.ed.commitEdit(); const data = serialize(); const name = KM.safeName(KM.P.title) + KM.EXT;
  if (window.showSaveFilePicker) { try { if (!APP.handle || asNew) APP.handle = await showSaveFilePicker({ suggestedName: name, types: [{ description: 'CappyMockup', accept: { 'application/json': [KM.EXT] } }] }); const w = await APP.handle.createWritable(); await w.write(data); await w.close(); KM.ui.toast('💾 ' + t('Zapisano', 'Saved') + ': ' + APP.handle.name); APP.addRecent(); return; } catch (e) { if (e && e.name === 'AbortError') return; APP.handle = null; } }
  KM.download(name, data, 'application/json'); APP.addRecent(); KM.ui.toast('💾 ' + t('Pobrano plik', 'Downloaded') + ': ' + name);
};
APP.open = async () => {
  if (window.showOpenFilePicker) { try { const [h] = await showOpenFilePicker({ types: [{ description: 'CappyMockup', accept: { 'application/octet-stream': KM.io.accept.split(',') } }] }); const f = await h.getFile(); if (/\.(?:cappy|kapi)mockup$/i.test(f.name)) APP.handle = h; await KM.io.openFile(f); return; } catch (e) { if (e && e.name === 'AbortError') return; } }
  const i = document.createElement('input'); i.type = 'file'; i.accept = KM.io.accept; i.onchange = () => { if (i.files[0]) KM.io.openFile(i.files[0]); }; i.click();
};
let saveT = 0;
APP.autosave = () => { clearTimeout(saveT); saveT = setTimeout(() => { try { localStorage.setItem(AUTO, serialize()); APP.autoAt = new Date(); } catch (e) { APP.autoAt = null; } KM.ui.status(); }, 700); };
APP.saveView = () => APP.autosave();
APP.hasAutosave = () => { try { return !!localStorage.getItem(AUTO); } catch (e) { return false; } };
APP.savedLabel = () => (APP.autoAt ? `✓ ${t('autozapis', 'autosaved')} ${APP.autoAt.toLocaleTimeString(KM.lang === 'en' ? 'en-GB' : 'pl-PL', { hour: '2-digit', minute: '2-digit' })}` : '');
APP.recent = () => { try { const L = JSON.parse(localStorage.getItem(RECENT)); return Array.isArray(L) ? L.filter(r => r && typeof r.title === 'string' && typeof r.data === 'string') : []; } catch (e) { return []; } };
APP.addRecent = () => { try { const data = serialize(); if (data.length > 2500000) return; const L = APP.recent().filter(r => r.title !== KM.P.title); L.unshift({ title: KM.P.title, at: Date.now(), screens: KM.P.screens.length, data }); localStorage.setItem(RECENT, JSON.stringify(L.slice(0, 5))); } catch (e) { } };
APP.openRecent = i => { const r = APP.recent()[i]; if (!r) return; let P = null; try { P = JSON.parse(r.data); } catch (e) { } APP.loadProject(P); };

APP.init = () => {
  KM.lang = KM.oneOf(Q.get('lang'), ['pl', 'en'], '') || KM.prefs.lang || ((navigator.language || 'pl').startsWith('pl') ? 'pl' : 'en'); document.documentElement.lang = KM.lang;
  if (Q.get('dark') === '1' || (Q.get('dark') !== '0' && KM.prefs.dark)) document.body.classList.add('dark');
  $('#logo').innerHTML = KM.LOGO(30);
  let P = null; try { P = JSON.parse(localStorage.getItem(AUTO)); if (P) P = KM.normalize(P); } catch (e) { P = null; }
  const tp = Q.get('template') && KM.template(Q.get('template')); if (tp) P = KM.normalize(tp.make());
  if (!P) P = KM.normalize(KM.TEMPLATES[0].make());
  KM.P = P; const needFit = !P.view || !!tp; KM.ed.curScr = P.start || (P.screens[0] || {}).id || null;
  KM.ed.init(); KM.ui.init(); KM.ui.renderAll();
  requestAnimationFrame(() => { if (needFit) KM.ed.fit(); else KM.render(); });
  if (!Q.get('nostart') && !tp && !KM.prefs.seen) KM.ui.start(true);
  KM.prefs.seen = true; KM.savePrefs();
  window.addEventListener('beforeunload', () => { try { localStorage.setItem(AUTO, serialize()); } catch (e) { } });
};
document.addEventListener('DOMContentLoaded', APP.init);
})();
