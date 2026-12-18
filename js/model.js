/* KapiMockup · model: projekt, ekrany (urządzenia), elementy, historia zmian */
'use strict';
(function () {
const { t, uid, deep } = KM;
KM.FORMAT = 'KapiMockup'; KM.VERSION = 1; KM.EXT = '.KapiMockup';

KM.DEV = {
  phone: { w: 390, h: 844, icon: '📱', name: () => t('Telefon', 'Phone') },
  tablet: { w: 820, h: 1180, icon: '📲', name: () => t('Tablet', 'Tablet') },
  browser: { w: 1280, h: 800, icon: '🌐', name: () => t('Strona WWW', 'Web page') },
  desktop: { w: 1024, h: 680, icon: '🖥️', name: () => t('Okno programu', 'Desktop app') },
  watch: { w: 198, h: 242, icon: '⌚', name: () => t('Zegarek', 'Watch') },
  free: { w: 800, h: 600, icon: '⬜', name: () => t('Dowolny', 'Custom') },
};
/** marginesy ramki urządzenia wokół treści: [góra, prawo, dół, lewo] */
KM.framePad = sc => ({ phone: [14, 14, 14, 14], tablet: [22, 22, 22, 22], browser: [44, 1, 1, 1], desktop: [34, 1, 1, 1], watch: [18, 18, 18, 18], free: [0, 0, 0, 0] }[sc.device] || [0, 0, 0, 0]);
KM.frameBox = sc => { const p = KM.framePad(sc); return { x: sc.x - p[3], y: sc.y - p[0], w: sc.w + p[1] + p[3], h: sc.h + p[0] + p[2] }; };

KM.newScreen = (name, device = 'phone', x = 0, y = 0) => { const d = KM.DEV[device] || KM.DEV.phone; return { id: uid('s'), name: name || d.name(), device, x, y, w: d.w, h: d.h, bg: '#ffffff', notes: '', url: device === 'browser' ? 'https://www.example.com' : '' }; };
KM.newEl = (type, x, y, w, h, p) => { const c = KM.comp(type); return { id: uid('e'), type, x: Math.round(x), y: Math.round(y), w: Math.round(w || c.w), h: Math.round(h || c.h), p: Object.assign(c.d ? c.d() : {}, p || {}) }; };
KM.newProject = () => ({ format: KM.FORMAT, version: KM.VERSION, title: t('Nowa makieta', 'New mockup'), style: 'clean', accent: '#4f46e5', grid: 8, snap: true, showLinks: true, screens: [], els: [], view: null, start: '' });

/* ---------- zapytania ---------- */
KM.el = id => KM.P.els.find(e => e.id === id) || null;
KM.scr = id => KM.P.screens.find(s => s.id === id) || null;
KM.inside = (e, sc) => { const cx = e.x + e.w / 2, cy = e.y + e.h / 2; return cx >= sc.x && cx <= sc.x + sc.w && cy >= sc.y && cy <= sc.y + sc.h; };
KM.screenOf = e => KM.P.screens.find(sc => KM.inside(e, sc)) || null;
KM.elsOf = sc => KM.P.els.filter(e => KM.inside(e, sc));
KM.nextScreenPos = (device) => { const d = KM.DEV[device] || KM.DEV.phone; if (!KM.P.screens.length) return { x: 0, y: 0 }; const last = KM.P.screens.reduce((a, s) => (s.x + s.w > a.x + a.w ? s : a)); const fb = KM.frameBox(last); const pad = KM.framePad({ device }); return { x: fb.x + fb.w + 90 + pad[3], y: last.y + (d.h < last.h ? 0 : 0) }; };
KM.groupOf = e => (e.group ? KM.P.els.filter(x => x.group === e.group) : [e]);

/* ---------- normalizacja ---------- */
KM.normalize = P => {
  if (!P || P.format !== KM.FORMAT || !Array.isArray(P.screens) || !Array.isArray(P.els)) throw new Error(t('To nie jest plik KapiMockup.', 'This is not a KapiMockup file.'));
  const d = KM.newProject(); P = Object.assign(d, P);
  P.screens = P.screens.filter(s => s && isFinite(s.x)).map(s => Object.assign(KM.newScreen(s.name, s.device || 'free'), s, { id: String(s.id || uid('s')) }));
  P.els = P.els.filter(e => e && KM.C[e.type] && isFinite(e.x)).map(e => Object.assign({ p: {} }, e, { id: String(e.id || uid('e')), p: Object.assign(KM.comp(e.type).d ? KM.comp(e.type).d() : {}, e.p || {}) }));
  const ids = new Set(P.screens.map(s => s.id)); for (const e of P.els) if (e.link && e.link !== '@back' && !ids.has(e.link)) delete e.link;
  const eids = new Set(P.els.map(e => e.id)); for (const e of P.els) if (e.act && (!['url', 'msg', 'toggle'].includes(e.act.k) || e.act.k === 'toggle' && e.act.v && !eids.has(e.act.v))) delete e.act;
  if (!ids.has(P.start)) P.start = P.screens[0] ? P.screens[0].id : '';
  return P;
};

/* ---------- historia ---------- */
KM.hist = { undo: [], redo: [] };
const snap = () => JSON.stringify(Object.assign({}, KM.P, { view: null }));
KM.pushHist = () => { KM.hist.undo.push(snap()); if (KM.hist.undo.length > 120) KM.hist.undo.shift(); KM.hist.redo = []; };
KM.clearHist = () => { KM.hist.undo = []; KM.hist.redo = []; };
const restore = s => { const v = KM.P.view; KM.P = JSON.parse(s); KM.P.view = v; };
KM.undo = () => { if (!KM.hist.undo.length) return false; KM.hist.redo.push(snap()); restore(KM.hist.undo.pop()); return true; };
KM.redo = () => { if (!KM.hist.redo.length) return false; KM.hist.undo.push(snap()); restore(KM.hist.redo.pop()); return true; };
let lastKey = '', lastAt = 0;
KM.change = (fn, o = {}) => { const now = Date.now(); if (!(o.merge && o.merge === lastKey && now - lastAt < 1500)) KM.pushHist(); lastKey = o.merge || ''; lastAt = now; fn(); KM.dirty(); KM.render(); };
KM.dirty = () => { KM.app && KM.app.autosave(); };
KM.deep = deep;
})();
