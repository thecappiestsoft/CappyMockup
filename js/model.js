/* CappyMockup · model: projekt, ekrany (urządzenia), elementy, historia zmian */
'use strict';
(function () {
const { t, uid, deep, plain, own, isObj, text, oneOf, safeId, color, uniqueIds, num, geo } = KM;
KM.FORMAT = 'KapiMockup'; KM.VERSION = 1; KM.EXT = '.CappyMockup';

KM.DEV = {
  phone: { w: 390, h: 844, icon: '📱', name: () => t('Telefon', 'Phone') },
  tablet: { w: 820, h: 1180, icon: '📲', name: () => t('Tablet', 'Tablet') },
  browser: { w: 1280, h: 800, icon: '🌐', name: () => t('Strona WWW', 'Web page') },
  desktop: { w: 1024, h: 680, icon: '🖥️', name: () => t('Okno programu', 'Desktop app') },
  watch: { w: 198, h: 242, icon: '⌚', name: () => t('Zegarek', 'Watch') },
  free: { w: 800, h: 600, icon: '⬜', name: () => t('Dowolny', 'Custom') },
};
Object.setPrototypeOf(KM.DEV, null);
/** marginesy ramki urządzenia wokół treści: [góra, prawo, dół, lewo] */
KM.framePad = sc => ({ phone: [14, 14, 14, 14], tablet: [22, 22, 22, 22], browser: [44, 1, 1, 1], desktop: [34, 1, 1, 1], watch: [18, 18, 18, 18], free: [0, 0, 0, 0] }[sc.device] || [0, 0, 0, 0]);
KM.frameBox = sc => { sc = geo(sc); const p = KM.framePad(sc); return { x: sc.x - p[3], y: sc.y - p[0], w: sc.w + p[1] + p[3], h: sc.h + p[0] + p[2] }; };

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

/* ---------- normalizacja (dane z pliku, pamięci przeglądarki i cofania) ---------- */
const flags = (x, ...keys) => { for (const k of keys) if (k in x) x[k] = !!x[k]; };
/** adres obrazu: wbudowany plik, strona WWW albo ścieżka */
const imgSrc = s => { s = text(s); return /^(?:data:image\/|https?:|blob:|file:)/i.test(s) || !/^[^/?#]*:/.test(s.replace(/[\0- ]/g, '')) ? s : ''; };
/** właściwości elementu według opisu pól w bibliotece; niepoprawna wartość wraca do domyślnej */
const PROP = {
  text: v => text(v), area: v => text(v), items: v => text(v), icon: v => text(v), chk: v => !!v, image: imgSrc,
  num: v => num(v, undefined), range: v => num(v, undefined), color: v => (v === '' ? '' : color(v, undefined)),
  seg: (v, f) => (f.opt.find(o => String(o[0]) === String(v)) || [])[0],
};
const cleanP = (type, p) => {
  const c = KM.comp(type), d = c.d ? c.d() : {}, src = isObj(p) ? p : {}, r = Object.assign({}, d, src);
  for (const f of c.props || []) if (own(src, f.k)) { const v = src[f.k] === null ? null : PROP[f.type](src[f.k], f); if (v === undefined) { if (own(d, f.k)) r[f.k] = d[f.k]; else delete r[f.k]; } else r[f.k] = v; }
  return r;
};
const cleanScreen = v => {
  if (!isObj(v) || !isFinite(v.x)) return null; const x = Object.assign(KM.newScreen(text(v.name), oneOf(v.device || 'free', Object.keys(KM.DEV), 'free')), v); x.device = oneOf(x.device, Object.keys(KM.DEV), 'free'); const D = KM.DEV[x.device];
  x.id = safeId(x.id) || uid('s'); x.name = text(x.name); x.x = num(x.x); x.y = num(x.y); x.w = num(x.w, D.w, 0); x.h = num(x.h, D.h, 0); x.bg = color(x.bg, '#ffffff'); x.notes = text(x.notes); x.url = text(x.url); return x;
};
const cleanEl = v => {
  if (!isObj(v) || typeof v.type !== 'string' || !own(KM.C, v.type) || !isFinite(v.x)) return null; const c = KM.comp(v.type), x = Object.assign({}, v, { id: safeId(v.id) || uid('e'), x: num(v.x), y: num(v.y), w: num(v.w, c.w, 0), h: num(v.h, c.h, 0), p: cleanP(v.type, v.p) });
  flags(x, 'startHidden', 'hidden', 'locked'); if ('fx' in x && !own(KM.FX, x.fx)) delete x.fx; for (const k of ['css', 'hover']) if (k in x) x[k] = text(x[k]);
  if ('group' in x && !(x.group = safeId(x.group))) delete x.group; if ('link' in x && x.link !== '@back' && !(x.link = safeId(x.link))) delete x.link;
  if ('act' in x) { const a = x.act; if (isObj(a) && ['url', 'msg', 'toggle'].includes(a.k)) x.act = Object.assign(a, { v: a.k === 'toggle' ? safeId(a.v) : text(a.v) }); else delete x.act; }
  return x;
};
KM.normalize = P => {
  if (!P || P.format !== KM.FORMAT || !Array.isArray(P.screens) || !Array.isArray(P.els)) throw new Error(t('To nie jest plik CappyMockup.', 'This is not a CappyMockup file.'));
  const d = KM.newProject(), src = plain(P); P = Object.assign({}, d, src, { format: KM.FORMAT, version: num(src.version, KM.VERSION) });
  P.title = text(P.title, d.title); P.style = oneOf(P.style, Object.keys(KM.STYLES), 'clean'); P.accent = color(P.accent, d.accent); P.grid = num(P.grid, 8, 2, 64); flags(P, 'snap', 'showLinks', 'showHidden'); P.start = safeId(P.start);
  P.view = isObj(P.view) && ['x', 'y', 'z'].every(k => typeof P.view[k] === 'number') && P.view.z > 0 ? P.view : null;
  P.screens = uniqueIds(P.screens.map(cleanScreen).filter(Boolean));
  P.els = uniqueIds(P.els.map(cleanEl).filter(Boolean));
  const ids = new Set(P.screens.map(s => s.id)); for (const e of P.els) if (e.link && e.link !== '@back' && !ids.has(e.link)) delete e.link;
  const eids = new Set(P.els.map(e => e.id)); for (const e of P.els) if (e.act && e.act.k === 'toggle' && e.act.v && !eids.has(e.act.v)) delete e.act;
  if (!ids.has(P.start)) P.start = P.screens[0] ? P.screens[0].id : '';
  return P;
};

/* ---------- historia ---------- */
KM.hist = { undo: [], redo: [] };
const snap = () => JSON.stringify(Object.assign({}, KM.P, { view: null }));
KM.pushHist = () => { KM.hist.undo.push(snap()); if (KM.hist.undo.length > 120) KM.hist.undo.shift(); KM.hist.redo = []; };
KM.clearHist = () => { KM.hist.undo = []; KM.hist.redo = []; };
const restore = s => { const v = KM.P.view; KM.P = KM.normalize(JSON.parse(s)); KM.P.view = v; };
KM.undo = () => { if (!KM.hist.undo.length) return false; KM.hist.redo.push(snap()); restore(KM.hist.undo.pop()); return true; };
KM.redo = () => { if (!KM.hist.redo.length) return false; KM.hist.undo.push(snap()); restore(KM.hist.redo.pop()); return true; };
let lastKey = '', lastAt = 0;
KM.change = (fn, o = {}) => { const now = Date.now(); if (!(o.merge && o.merge === lastKey && now - lastAt < 1500)) KM.pushHist(); lastKey = o.merge || ''; lastAt = now; fn(); KM.dirty(); KM.render(); };
KM.dirty = () => { KM.app && KM.app.autosave(); };
KM.deep = deep;
})();
