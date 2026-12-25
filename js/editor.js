/* CappyMockup · edytor: widok, zaznaczanie, przesuwanie z prowadnicami, zmiana rozmiaru, edycja tekstu, schowek */
'use strict';
(function () {
const { t, $, clamp, F } = KM;
const ED = KM.ed = { sel: new Set(), selScr: null, curScr: null, editing: null, space: false };

/* ---------- widok ---------- */
const view = () => { if (!KM.P.view) KM.P.view = { x: 60, y: 60, z: 0.6 }; return KM.P.view; };
ED.view = view;
const SR = () => $('#stage').getBoundingClientRect();
ED.toWorld = (cx, cy) => { const r = SR(), v = view(); return { x: (cx - r.left - v.x) / v.z, y: (cy - r.top - v.y) / v.z }; };
ED.toScreen = (x, y) => { const r = SR(), v = view(); return { x: x * v.z + v.x + r.left, y: y * v.z + v.y + r.top }; };
function applyView() { const v = view(); const tr = `translate(${v.x},${v.y}) scale(${v.z})`; $('#world').setAttribute('transform', tr); $('#over').setAttribute('transform', tr); $('#zoomLbl').textContent = Math.round(v.z * 100) + '%'; const g = 16 * v.z * (KM.P.grid / 8); const st = $('#stage'); st.style.backgroundSize = `${g}px ${g}px`; st.style.backgroundPosition = `${v.x}px ${v.y}px`; if (ED.editing) placeEditor(); drawOver(); }
ED.applyView = applyView;
let anim = 0;
ED.animateTo = (tv, ms = 300) => { cancelAnimationFrame(anim); const v = view(); const s = Object.assign({}, v); const t0 = performance.now(); const step = now => { const k = Math.min(1, (now - t0) / ms); const e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; v.x = s.x + (tv.x - s.x) * e; v.y = s.y + (tv.y - s.y) * e; v.z = s.z + (tv.z - s.z) * e; applyView(); if (k < 1) anim = requestAnimationFrame(step); else KM.app.saveView(); }; anim = requestAnimationFrame(step); };
ED.fitRect = (b, pad = 60, max = 1.5) => { const r = SR(); const z = clamp(Math.min((r.width - pad * 2) / Math.max(b.w, 1), (r.height - pad * 2) / Math.max(b.h, 1)), 0.05, max); return { z, x: r.width / 2 - (b.x + b.w / 2) * z, y: r.height / 2 - (b.y + b.h / 2) * z }; };
ED.fit = (animate) => { const tv = ED.fitRect(KM.worldBounds()); animate ? ED.animateTo(tv) : (Object.assign(view(), tv), applyView()); };
ED.focusScreen = (id, animate = true) => { const sc = KM.scr(id); if (!sc) return; ED.curScr = id; const b = KM.frameBox(sc); const tv = ED.fitRect({ x: b.x, y: b.y - 30, w: b.w, h: b.h + 30 }, 40, 1.4); animate ? ED.animateTo(tv) : (Object.assign(view(), tv), applyView()); };
ED.zoomAt = (z, cx, cy) => { const r = SR(), v = view(); z = clamp(z, 0.05, 6); if (cx == null) { cx = r.left + r.width / 2; cy = r.top + r.height / 2; } const wx = (cx - r.left - v.x) / v.z, wy = (cy - r.top - v.y) / v.z; v.z = z; v.x = cx - r.left - wx * z; v.y = cy - r.top - wy * z; applyView(); KM.app.saveView(); };

/* ---------- rysowanie ---------- */
KM.render = () => {
  for (const id of [...ED.sel]) if (!KM.el(id)) ED.sel.delete(id);
  if (ED.selScr && !KM.scr(ED.selScr)) ED.selScr = null; if (ED.curScr && !KM.scr(ED.curScr)) ED.curScr = null;
  $('#world').innerHTML = KM.drawWorld({ sel: ED.sel, selScr: ED.selScr });
  $('#stage').classList.toggle('nogrid', !KM.P.snap);
  applyView(); KM.ui && KM.ui.afterRender();
};
ED.selEls = () => [...ED.sel].map(KM.el).filter(Boolean);
ED.sel1 = () => (ED.sel.size === 1 ? KM.el([...ED.sel][0]) : null);
const bbox = els => KM.bboxOf(els.map(e => ({ x: e.x, y: e.y, w: e.w, h: e.h })));
let guides = [], rubber = null;
function drawOver() {
  const o = $('#over'); if (!o) return; const z = view().z; const hs = 8 / z, sw = 1.5 / z; let s = '';
  const els = ED.selEls();
  for (const e of els) s += `<rect class="ov-sel" x="${F(e.x)}" y="${F(e.y)}" width="${F(e.w)}" height="${F(e.h)}" stroke-width="${sw}"/>`;
  const handles = b => ['nw', 'n', 'ne', 'e', 'se', 's', 'sw', 'w'].map(h => { const x = b.x + (h.includes('w') ? 0 : h.includes('e') ? b.w : b.w / 2), y = b.y + (h.includes('n') ? 0 : h.includes('s') ? b.h : b.h / 2); return `<rect class="ov-h" data-h="${h}" x="${F(x - hs / 2)}" y="${F(y - hs / 2)}" width="${F(hs)}" height="${F(hs)}" stroke-width="${sw}" style="cursor:${h}-resize"/>`; }).join('');
  if (els.length > 1) { const b = bbox(els); s += `<rect class="ov-multi" x="${F(b.x - 4 / z)}" y="${F(b.y - 4 / z)}" width="${F(b.w + 8 / z)}" height="${F(b.h + 8 / z)}" stroke-width="${sw}" stroke-dasharray="${6 / z} ${4 / z}"/>`; }
  if (els.length === 1 && !els[0].locked && !ED.editing) { s += handles(els[0]); const sz = `${F(els[0].w)} × ${F(els[0].h)}`; s += `<g class="ov-size" transform="translate(${F(els[0].x + els[0].w / 2)},${F(els[0].y + els[0].h + 18 / z)}) scale(${1 / z})"><rect x="-34" y="-10" width="68" height="18" rx="9"/><text y="3.5" text-anchor="middle">${sz}</text></g>`; }
  if (ED.selScr) { const sc = KM.scr(ED.selScr); if (sc) { s += `<rect class="ov-scr" x="${F(sc.x)}" y="${F(sc.y)}" width="${F(sc.w)}" height="${F(sc.h)}" stroke-width="${2 / z}"/>` + handles(sc).replace(/data-h="(nw|ne|sw|n|w)"[^>]*>/g, m => m.replace('class="ov-h"', 'class="ov-h dim"')); } }
  for (const g of guides) s += g.v ? `<path class="ov-g" d="M${F(g.v)} ${F(g.a)}V${F(g.b)}" stroke-width="${1 / z}"/>` : `<path class="ov-g" d="M${F(g.a)} ${F(g.h)}H${F(g.b)}" stroke-width="${1 / z}"/>`;
  if (rubber) s += `<rect class="ov-rub" x="${F(Math.min(rubber.x0, rubber.x1))}" y="${F(Math.min(rubber.y0, rubber.y1))}" width="${F(Math.abs(rubber.x1 - rubber.x0))}" height="${F(Math.abs(rubber.y1 - rubber.y0))}" stroke-width="${1 / z}"/>`;
  o.innerHTML = s;
}
ED.drawOver = drawOver;
ED.select = (ids, add) => { if (!add) ED.sel.clear(); ED.selScr = null; for (const id of [].concat(ids || [])) { const e = KM.el(id); if (!e) continue; for (const g of KM.groupOf(e)) { if (add && ED.sel.has(g.id) && ids.length === 1) ED.sel.delete(g.id); else ED.sel.add(g.id); } const sc = KM.screenOf(e); if (sc) ED.curScr = sc.id; } KM.render(); };
ED.selectScreen = id => { ED.sel.clear(); ED.selScr = id; ED.curScr = id; KM.render(); };
ED.clear = () => { ED.sel.clear(); ED.selScr = null; KM.render(); };

/* ---------- dodawanie ---------- */
const DOCK = { statusbar: 'top', webnav: 'top1', navbar: 'top2', bottomnav: 'bottom', homebar: 'bottom0', keyboard: 'bottom', sidebar: 'left' };
ED.targetScreen = () => KM.scr(ED.curScr) || (ED.sel1() && KM.screenOf(ED.sel1())) || KM.P.screens[0] || null;
ED.add = (type, wx, wy, dropped) => {
  const c = KM.comp(type); let sc = wx != null ? KM.P.screens.find(s => wx >= s.x && wx <= s.x + s.w && wy >= s.y && wy <= s.y + s.h) : ED.targetScreen();
  let w = c.w, h = c.h; let x, y;
  if (wx != null) { x = wx - w / 2; y = wy - h / 2; } else if (sc) { const vis = KM.elsOf(sc).length; x = sc.x + (sc.w - w) / 2 + (vis % 5) * 12; y = sc.y + Math.min(sc.h - h - 20, 120 + (vis % 8) * 24); } else { const r = SR(); const p = ED.toWorld(r.left + r.width / 2, r.top + r.height / 2); x = p.x - w / 2; y = p.y - h / 2; }
  if (sc) {
    if (w > sc.w) { w = sc.w; }
    const dk = DOCK[type];
    if (dk && dk.startsWith('top') || dk && dk.startsWith('bottom')) { x = sc.x; w = sc.w; if (!dropped) { if (dk === 'top') y = sc.y; else if (dk === 'top1') y = sc.y + (sc.device === 'phone' ? 28 : 0); else if (dk === 'top2') y = sc.y + (KM.elsOf(sc).some(e => e.type === 'statusbar' && e.y === sc.y) ? 28 : 0); else if (dk === 'bottom0') y = sc.y + sc.h - h; else y = sc.y + sc.h - h - (KM.elsOf(sc).some(e => e.type === 'homebar') ? 24 : 0); } }
    if (dk === 'left' && !dropped) { x = sc.x; y = sc.y; h = sc.h; }
    x = clamp(x, sc.x - w + 20, sc.x + sc.w - 20); y = clamp(y, sc.y - h + 20, sc.y + sc.h - 20);
  }
  if (KM.P.snap && !DOCK[type]) { const g = KM.P.grid; x = Math.round(x / g) * g; y = Math.round(y / g) * g; }
  const e = KM.newEl(type, x, y, w, h); KM.change(() => { KM.P.els.push(e); }); ED.sel.clear(); ED.sel.add(e.id); if (sc) ED.curScr = sc.id; KM.render(); return e;
};
ED.addScreen = (device = 'phone', name) => {
  const pos = KM.nextScreenPos(device); const s = KM.newScreen(name || (KM.DEV[device].name() + ' ' + (KM.P.screens.length + 1)), device, pos.x, pos.y);
  KM.change(() => { KM.P.screens.push(s); if (!KM.P.start) KM.P.start = s.id; }); ED.selectScreen(s.id); ED.focusScreen(s.id); return s;
};
ED.dupScreen = id => { const sc = KM.scr(id); if (!sc) return; const n = Object.assign(KM.deep(sc), { id: KM.uid('s'), name: sc.name + ' (2)' }); const pos = KM.nextScreenPos(sc.device); const dx = pos.x - sc.x, dy = pos.y - sc.y; n.x += dx; n.y += dy; const els = KM.elsOf(sc).map(e => Object.assign(KM.deep(e), { id: KM.uid('e'), x: e.x + dx, y: e.y + dy }));
  KM.change(() => { KM.P.screens.push(n); KM.P.els.push(...els); }); ED.selectScreen(n.id); ED.focusScreen(n.id); };
ED.delScreen = id => { const sc = KM.scr(id); if (!sc) return; const ids = new Set(KM.elsOf(sc).map(e => e.id)); KM.change(() => { KM.P.els = KM.P.els.filter(e => !ids.has(e.id)); KM.P.screens = KM.P.screens.filter(s => s !== sc); for (const e of KM.P.els) if (e.link === id) delete e.link; if (KM.P.start === id) KM.P.start = KM.P.screens[0] ? KM.P.screens[0].id : ''; }); ED.selScr = null; KM.render(); };

/* ---------- operacje ---------- */
ED.remove = () => { if (ED.selScr && !ED.sel.size) { const sc = KM.scr(ED.selScr); const n = KM.elsOf(sc).length; return KM.ui.confirm(t('Usunąć ekran?', 'Delete screen?'), `${KM.esc(sc.name)} – ${t('razem z elementami', 'with its elements')}: ${n}`, () => ED.delScreen(sc.id), t('Usuń', 'Delete')); } const ids = new Set(ED.selEls().filter(e => !e.locked).map(e => e.id)); if (!ids.size) return; KM.change(() => { KM.P.els = KM.P.els.filter(e => !ids.has(e.id)); }); ED.sel.clear(); KM.render(); };
ED.nudge = (dx, dy) => { const els = ED.selEls().filter(e => !e.locked); if (els.length) { KM.change(() => els.forEach(e => { e.x += dx; e.y += dy; }), { merge: 'nudge' }); return; } if (ED.selScr) { const sc = KM.scr(ED.selScr); const inner = KM.elsOf(sc); KM.change(() => { sc.x += dx; sc.y += dy; inner.forEach(e => { e.x += dx; e.y += dy; }); }, { merge: 'nudge' }); } };
ED.order = (dir) => { const ids = ED.sel; if (!ids.size) return; KM.change(() => { const A = KM.P.els; const sel = A.filter(e => ids.has(e.id)), rest = A.filter(e => !ids.has(e.id));
  if (dir === 'front') KM.P.els = rest.concat(sel); else if (dir === 'back') KM.P.els = sel.concat(rest);
  else { const arr = A.slice(); const idx = arr.map((e, i) => (ids.has(e.id) ? i : -1)).filter(i => i >= 0); if (dir === 'up') for (const i of idx.reverse()) { if (i < arr.length - 1 && !ids.has(arr[i + 1].id)) [arr[i], arr[i + 1]] = [arr[i + 1], arr[i]]; } else for (const i of idx) { if (i > 0 && !ids.has(arr[i - 1].id)) [arr[i], arr[i - 1]] = [arr[i - 1], arr[i]]; } KM.P.els = arr; } }); };
ED.group = () => { const els = ED.selEls(); if (els.length < 2) return; const g = KM.uid('g'); KM.change(() => els.forEach(e => { e.group = g; })); };
ED.ungroup = () => { const els = ED.selEls(); if (!els.some(e => e.group)) return; KM.change(() => els.forEach(e => { delete e.group; })); };
ED.lock = () => { const els = ED.selEls(); if (!els.length) return; const v = !els.every(e => e.locked); KM.change(() => els.forEach(e => { if (v) e.locked = true; else delete e.locked; })); };
ED.align = (how) => { const els = ED.selEls(); if (!els.length) return; const b = els.length > 1 ? bbox(els) : (KM.screenOf(els[0]) || bbox(els)); KM.change(() => els.forEach(e => { if (how === 'l') e.x = b.x; if (how === 'r') e.x = b.x + b.w - e.w; if (how === 'c') e.x = Math.round(b.x + (b.w - e.w) / 2); if (how === 't') e.y = b.y; if (how === 'b') e.y = b.y + b.h - e.h; if (how === 'm') e.y = Math.round(b.y + (b.h - e.h) / 2); })); };
ED.distribute = (ax) => { const els = ED.selEls(); if (els.length < 3) return; const k = ax === 'h' ? 'x' : 'y', d = ax === 'h' ? 'w' : 'h'; els.sort((a, b) => a[k] - b[k]); const tot = els.reduce((a, e) => a + e[d], 0); const b = bbox(els); const gap = ((ax === 'h' ? b.w : b.h) - tot) / (els.length - 1); KM.change(() => { let p = els[0][k]; for (const e of els) { e[k] = Math.round(p); p += e[d] + gap; } }); };
ED.setP = (k, v, els) => { els = els || ED.selEls(); if (!els.length) return; KM.change(() => els.forEach(e => { if (v === null || v === undefined) delete e.p[k]; else e.p[k] = v; }), { merge: 'p' + k + els.map(e => e.id).join() }); };

/* ---------- schowek ---------- */
ED.copy = cut => { const els = ED.selEls(); if (!els.length) return; KM.clip = { els: KM.deep(els), from: (KM.screenOf(els[0]) || {}).id }; if (cut) { const ids = new Set(els.map(e => e.id)); KM.change(() => { KM.P.els = KM.P.els.filter(e => !ids.has(e.id)); }); } KM.ui.toast((cut ? '✂️ ' : '📋 ') + t('Skopiowano elementy', 'Copied elements') + ': ' + els.length); };
ED.paste = () => { const c = KM.clip; if (!c) return; const to = ED.targetScreen(); const fr = KM.scr(c.from); let dx = 16, dy = 16; if (to && fr && to !== fr) { dx = to.x - fr.x; dy = to.y - fr.y; } const gmap = {}; const els = c.els.map(e => Object.assign(KM.deep(e), { id: KM.uid('e'), x: e.x + dx, y: e.y + dy, group: e.group ? (gmap[e.group] = gmap[e.group] || KM.uid('g')) : undefined }));
  KM.change(() => KM.P.els.push(...els)); c.els = KM.deep(els); c.from = to && fr && to !== fr ? to.id : c.from; ED.sel = new Set(els.map(e => e.id)); KM.render(); };
ED.duplicate = () => { const keep = KM.clip; ED.copy(); ED.paste(); KM.clip = keep; };

/* ---------- edycja tekstu ---------- */
function placeEditor() { const e = KM.el(ED.editing && ED.editing.id); if (!e) return; const v = view(); const ta = $('#ted'); const multi = ED.editing.multi; ta.style.left = (e.x * v.z + v.x) + 'px'; ta.style.top = (e.y * v.z + v.y) + 'px'; ta.style.width = Math.max(160, e.w * v.z) + 'px'; ta.style.height = Math.max(multi ? 110 : 34, Math.min(e.h * v.z, 400)) + 'px'; ta.style.fontSize = Math.max(13, Math.min(22, 15 * v.z)) + 'px'; }
ED.edit = (id) => { const e = KM.el(id); if (!e || e.locked) return; const c = KM.comp(e.type); if (!c.edit) { KM.ui.showTab && KM.ui.toast('ℹ️ ' + t('Ten element zmienisz w panelu właściwości po prawej.', 'Edit this element in the properties panel on the right.')); return; } ED.editing = { id, k: c.edit, multi: c.edit === 'items' || /area/.test((c.props.find(p => p.k === c.edit) || {}).type || '') };
  const ta = $('#ted'); ta.value = e.p[c.edit] || ''; ta.style.display = 'block'; ta.classList.toggle('multi', ED.editing.multi); placeEditor(); ta.focus(); ta.select(); drawOver(); };
ED.commitEdit = cancel => { const ed = ED.editing; if (!ed) return; ED.editing = null; const ta = $('#ted'); ta.style.display = 'none'; const e = KM.el(ed.id); if (e && !cancel && ta.value !== (e.p[ed.k] || '')) KM.change(() => { e.p[ed.k] = ta.value; }); else KM.render(); $('#stage').focus({ preventScroll: true }); };
function tedKeys(ev) { const m = ED.editing && ED.editing.multi; if (ev.key === 'Escape') { ev.preventDefault(); ED.commitEdit(true); } else if (ev.key === 'Enter' && (!m && !ev.shiftKey || ev.ctrlKey)) { ev.preventDefault(); ED.commitEdit(); } ev.stopPropagation(); }

/* ---------- prowadnice przy przesuwaniu ---------- */
function snapMove(b, others, sc, z) {
  const thr = 6 / z; const xs = [], ys = [];
  for (const o of others) { xs.push([o.x, o], [o.x + o.w / 2, o], [o.x + o.w, o]); ys.push([o.y, o], [o.y + o.h / 2, o], [o.y + o.h, o]); }
  if (sc) { xs.push([sc.x, sc], [sc.x + sc.w / 2, sc], [sc.x + sc.w, sc]); ys.push([sc.y, sc], [sc.y + sc.h / 2, sc], [sc.y + sc.h, sc]); }
  let dx = null, dy = null, gx = null, gy = null;
  for (const [mx] of [[b.x], [b.x + b.w / 2], [b.x + b.w]]) for (const [v, o] of xs) { const d = v - mx; if (Math.abs(d) < thr && (dx === null || Math.abs(d) < Math.abs(dx))) { dx = d; gx = [v, o]; } }
  for (const [my] of [[b.y], [b.y + b.h / 2], [b.y + b.h]]) for (const [v, o] of ys) { const d = v - my; if (Math.abs(d) < thr && (dy === null || Math.abs(d) < Math.abs(dy))) { dy = d; gy = [v, o]; } }
  const g = [];
  if (gx) { const o = gx[1]; g.push({ v: gx[0], a: Math.min(b.y, o.y) - 10, b: Math.max(b.y + b.h, o.y + o.h) + 10 }); }
  if (gy) { const o = gy[1]; g.push({ h: gy[0], a: Math.min(b.x, o.x) - 10, b: Math.max(b.x + b.w, o.x + o.w) + 10 }); }
  return { dx, dy, g };
}

/* ---------- mysz ---------- */
let D = null; const ptrs = new Map();
function onDown(ev) {
  if (KM.ui.previewing) return;
  $('#stage').focus({ preventScroll: true }); ptrs.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
  if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; D = { k: 'pinch', d0: Math.hypot(a.x - b.x, a.y - b.y), z0: view().z }; return; }
  if (ED.editing) ED.commitEdit();
  const w = ED.toWorld(ev.clientX, ev.clientY); const tg = ev.target;
  if (ev.button === 1 || ED.space) { D = { k: 'pan', sx: ev.clientX, sy: ev.clientY, vx: view().x, vy: view().y }; capture(ev); return; }
  if (ev.button === 2) return;
  const h = tg.closest('.ov-h');
  if (h) { const e = ED.sel1(); const sc = !e && KM.scr(ED.selScr); const tgt = e || sc; if (tgt) { KM.pushHist(); D = { k: 'rs', h: h.dataset.h, tgt, isScr: !e, o: { x: tgt.x, y: tgt.y, w: tgt.w, h: tgt.h }, w0: w }; capture(ev); return; } }
  const g = tg.closest('.km-e'); const lbl = tg.closest('.km-scr-lbl'); const bg = tg.closest('.km-scr-bg');
  if (g && !(KM.el(g.dataset.id) || {}).locked) {
    const id = g.dataset.id; const e = KM.el(id);
    if (ev.shiftKey || ev.ctrlKey || ev.metaKey) { ED.select([id], true); return; }
    if (!ED.sel.has(id)) { if (ev.altKey) { ED.sel.clear(); ED.sel.add(id); ED.selScr = null; KM.render(); } else ED.select([id]); }
    const sc = KM.screenOf(e); if (sc) ED.curScr = sc.id;
    D = { k: 'move', w0: w, els: ED.selEls().filter(x => !x.locked), started: false, alt: ev.altKey, sx: ev.clientX, sy: ev.clientY };
    D.o = D.els.map(x => ({ x: x.x, y: x.y })); capture(ev); return;
  }
  if (lbl) { const sc = KM.scr(lbl.dataset.scr); ED.selectScreen(sc.id); D = { k: 'mscr', sc, w0: w, o: { x: sc.x, y: sc.y }, inner: KM.elsOf(sc).map(e => [e, e.x, e.y]), started: false, sx: ev.clientX, sy: ev.clientY }; capture(ev); return; }
  if (bg || g) { const scId = (bg || {}).dataset ? bg.dataset.scr : null; if (scId) ED.curScr = scId; rubber = { x0: w.x, y0: w.y, x1: w.x, y1: w.y, add: ev.shiftKey, scr: scId }; D = { k: 'rub', sx: ev.clientX, sy: ev.clientY }; capture(ev); return; }
  D = { k: 'pan', sx: ev.clientX, sy: ev.clientY, vx: view().x, vy: view().y, click: true }; capture(ev); $('#stage').classList.add('panning');
}
const capture = ev => { try { $('#cv').setPointerCapture(ev.pointerId); } catch (e) { } };
function onMove(ev) {
  if (ptrs.has(ev.pointerId)) ptrs.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
  if (!D) return; const w = ED.toWorld(ev.clientX, ev.clientY); const z = view().z;
  if (D.k === 'pinch' && ptrs.size === 2) { const [a, b] = [...ptrs.values()]; ED.zoomAt(D.z0 * Math.hypot(a.x - b.x, a.y - b.y) / D.d0, (a.x + b.x) / 2, (a.y + b.y) / 2); return; }
  if (D.k === 'pan') { const v = view(); if (Math.abs(ev.clientX - D.sx) + Math.abs(ev.clientY - D.sy) > 3) D.click = false; v.x = D.vx + ev.clientX - D.sx; v.y = D.vy + ev.clientY - D.sy; applyView(); return; }
  if (D.k === 'rub') { rubber.x1 = w.x; rubber.y1 = w.y; drawOver(); return; }
  if (D.k === 'move') {
    if (!D.started) { if (Math.hypot(ev.clientX - D.sx, ev.clientY - D.sy) < 4) return; D.started = true; KM.pushHist();
      if (D.alt) { const copies = D.els.map(e => Object.assign(KM.deep(e), { id: KM.uid('e'), group: undefined })); KM.P.els.push(...copies); D.els = copies; ED.sel = new Set(copies.map(e => e.id)); } }
    let dx = w.x - D.w0.x, dy = w.y - D.w0.y; const b0 = bbox(D.o.map((o, i) => ({ x: o.x, y: o.y, w: D.els[i].w, h: D.els[i].h })));
    const b = { x: b0.x + dx, y: b0.y + dy, w: b0.w, h: b0.h };
    const sc = KM.P.screens.find(s => b.x + b.w / 2 >= s.x && b.x + b.w / 2 <= s.x + s.w && b.y + b.h / 2 >= s.y && b.y + b.h / 2 <= s.y + s.h);
    guides = [];
    if (!ev.altKey || D.alt) { const ids = new Set(D.els.map(e => e.id)); const others = (sc ? KM.elsOf(sc) : KM.P.els.filter(e => !KM.screenOf(e))).filter(e => !ids.has(e.id)); const sn = snapMove(b, others, sc, z); if (sn.dx !== null) dx += sn.dx; else if (KM.P.snap) dx = Math.round((b0.x + dx) / KM.P.grid) * KM.P.grid - b0.x; if (sn.dy !== null) dy += sn.dy; else if (KM.P.snap) dy = Math.round((b0.y + dy) / KM.P.grid) * KM.P.grid - b0.y; guides = sn.g; }
    if (ev.shiftKey) { if (Math.abs(dx) > Math.abs(dy)) dy = 0; else dx = 0; }
    D.els.forEach((e, i) => { e.x = Math.round(D.o[i].x + dx); e.y = Math.round(D.o[i].y + dy); });
    if (sc) ED.curScr = sc.id;
    $('#world').innerHTML = KM.drawWorld({ sel: ED.sel, selScr: ED.selScr }); drawOver(); return;
  }
  if (D.k === 'mscr') { if (!D.started) { if (Math.hypot(ev.clientX - D.sx, ev.clientY - D.sy) < 4) return; D.started = true; KM.pushHist(); } let dx = Math.round(w.x - D.w0.x), dy = Math.round(w.y - D.w0.y); if (KM.P.snap) { dx = Math.round(dx / KM.P.grid) * KM.P.grid; dy = Math.round(dy / KM.P.grid) * KM.P.grid; } D.sc.x = D.o.x + dx; D.sc.y = D.o.y + dy; for (const [e, x, y] of D.inner) { e.x = x + dx; e.y = y + dy; } $('#world').innerHTML = KM.drawWorld({ sel: ED.sel, selScr: ED.selScr }); drawOver(); return; }
  if (D.k === 'rs') {
    const o = D.o, h = D.h, T = D.tgt; let x1 = o.x, y1 = o.y, x2 = o.x + o.w, y2 = o.y + o.h; const g = KM.P.snap ? KM.P.grid : 1; const sn = v => Math.round(v / g) * g;
    if (D.isScr) { x2 = Math.max(o.x + 120, sn(w.x)); y2 = Math.max(o.y + 120, sn(w.y)); if (!h.includes('e')) x2 = o.x + o.w; if (!h.includes('s')) y2 = o.y + o.h; }
    else { if (h.includes('w')) x1 = Math.min(sn(w.x), x2 - 4); if (h.includes('e')) x2 = Math.max(sn(w.x), x1 + 4); if (h.includes('n')) y1 = Math.min(sn(w.y), y2 - 4); if (h.includes('s')) y2 = Math.max(sn(w.y), y1 + 4);
      if (ev.shiftKey && h.length === 2) { const k = o.w / o.h; const nw = x2 - x1, nh = y2 - y1; if (nw / nh > k) { const ww = nh * k; if (h.includes('w')) x1 = x2 - ww; else x2 = x1 + ww; } else { const hh = nw / k; if (h.includes('n')) y1 = y2 - hh; else y2 = y1 + hh; } } }
    T.x = Math.round(x1); T.y = Math.round(y1); T.w = Math.round(x2 - x1); T.h = Math.round(y2 - y1);
    $('#world').innerHTML = KM.drawWorld({ sel: ED.sel, selScr: ED.selScr }); drawOver();
  }
}
function onUp(ev) {
  ptrs.delete(ev.pointerId); const d = D; D = null; guides = []; $('#stage').classList.remove('panning'); if (!d) return;
  if (d.k === 'pan') { if (d.click) { ED.clear(); } KM.app.saveView(); return; }
  if (d.k === 'rub') { const r = rubber; rubber = null; const x1 = Math.min(r.x0, r.x1), x2 = Math.max(r.x0, r.x1), y1 = Math.min(r.y0, r.y1), y2 = Math.max(r.y0, r.y1);
    if (x2 - x1 < 3 && y2 - y1 < 3) { if (!r.add) { ED.sel.clear(); ED.selScr = null; } KM.render(); return; }
    const hit = KM.P.els.filter(e => !e.locked && e.x < x2 && e.x + e.w > x1 && e.y < y2 && e.y + e.h > y1 && e.w < (x2 - x1) * 50); if (!r.add) ED.sel.clear(); ED.selScr = null; hit.forEach(e => KM.groupOf(e).forEach(g => ED.sel.add(g.id))); KM.render(); return; }
  if ((d.k === 'move' || d.k === 'mscr') && !d.started) { if (d.k === 'mscr') { KM.render(); } return; }
  if (d.k === 'move' || d.k === 'mscr' || d.k === 'rs') { KM.dirty(); KM.render(); }
}
function onWheel(ev) { ev.preventDefault(); if (ev.ctrlKey || ev.metaKey) { ED.zoomAt(view().z * Math.pow(1.0018, -ev.deltaY), ev.clientX, ev.clientY); return; } const v = view(); v.x -= ev.deltaX; v.y -= ev.deltaY; applyView(); clearTimeout(onWheel.t); onWheel.t = setTimeout(() => KM.app.saveView(), 300); }
function onDbl(ev) { const tg = document.elementFromPoint(ev.clientX, ev.clientY) || ev.target; const g = tg.closest('.km-e'); if (g) { ED.select([g.dataset.id]); ED.edit(g.dataset.id); return; } const l = tg.closest('.km-scr-lbl'); if (l) { const sc = KM.scr(l.dataset.scr); KM.ui.ask(t('Nazwa ekranu', 'Screen name'), sc.name, v => { if (v.trim()) KM.change(() => { sc.name = v.trim(); }); }); return; } const bg = tg.closest('.km-scr-bg'); if (bg) ED.focusScreen(bg.dataset.scr); }
function onCtx(ev) { ev.preventDefault(); const g = ev.target.closest('.km-e'); const l = ev.target.closest('.km-scr-lbl,.km-scr-bg'); if (g && !ED.sel.has(g.dataset.id)) ED.select([g.dataset.id]); else if (!g && l && !ED.sel.size) ED.selectScreen(l.dataset.scr); KM.ui.contextMenu(ev.clientX, ev.clientY, !!g, !g && !!l); }

/* ---------- klawiatura ---------- */
function onKey(ev) {
  if (ev.key === ' ' && !isInput(ev.target)) { if (!ED.space) { ED.space = true; $('#stage').classList.add('spacepan'); } if (!ED.editing) ev.preventDefault(); }
  if (ED.editing || document.querySelector('.modal-wrap') || isInput(ev.target)) return;
  if (KM.ui.previewing) return KM.ui.previewKey(ev);
  const k = ev.key, c = ev.ctrlKey || ev.metaKey; const go = f => { ev.preventDefault(); f(); };
  if (c) { const kk = k.toLowerCase();
    if (kk === 'z' && !ev.shiftKey) return go(KM.ui.undo); if (kk === 'y' || kk === 'z') return go(KM.ui.redo);
    if (kk === 's') return go(() => KM.app.save(ev.shiftKey)); if (kk === 'o') return go(KM.app.open); if (kk === 'e') return go(() => KM.ui.exportDlg()); if (kk === 'p') return go(() => KM.ui.printDlg());
    if (kk === 'c') return go(() => ED.copy()); if (kk === 'x') return go(() => ED.copy(true)); if (kk === 'v') return; if (kk === 'd') return go(ED.duplicate);
    if (kk === 'a') return go(() => { const sc = ED.targetScreen(); ED.sel = new Set((sc ? KM.elsOf(sc) : KM.P.els).filter(e => !e.locked).map(e => e.id)); ED.selScr = null; KM.render(); });
    if (kk === 'g') return go(ev.shiftKey ? ED.ungroup : ED.group); if (kk === 'l') return go(ED.lock);
    if (k === ']') return go(() => ED.order(ev.shiftKey ? 'front' : 'up')); if (k === '[') return go(() => ED.order(ev.shiftKey ? 'back' : 'down'));
    if (k === '0') return go(() => ED.fit(true)); if (k === '1') return go(() => ED.zoomAt(1)); if (k === '=' || k === '+') return go(() => ED.zoomAt(view().z * 1.2)); if (k === '-') return go(() => ED.zoomAt(view().z / 1.2));
    return; }
  const st = ev.shiftKey ? 10 : 1;
  switch (k) {
    case 'Delete': case 'Backspace': return go(ED.remove);
    case 'ArrowLeft': return go(() => ED.nudge(-st, 0)); case 'ArrowRight': return go(() => ED.nudge(st, 0)); case 'ArrowUp': return go(() => ED.nudge(0, -st)); case 'ArrowDown': return go(() => ED.nudge(0, st));
    case 'Escape': return go(ED.clear); case 'Enter': case 'F2': return go(() => { const e = ED.sel1(); if (e) ED.edit(e.id); });
    case 'F1': return go(KM.ui.help); case 'F5': return go(() => KM.ui.preview());
  }
  if (k.length === 1 && !ev.altKey && ED.sel1()) { const e = ED.sel1(); const cp = KM.comp(e.type); if (cp.edit && cp.edit !== 'items') { ev.preventDefault(); ED.edit(e.id); $('#ted').value = k; } }
}
const isInput = el => el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.tagName === 'SELECT' || el.isContentEditable);

ED.init = () => {
  const cv = $('#cv'); cv.addEventListener('pointerdown', onDown); cv.addEventListener('pointermove', onMove); cv.addEventListener('pointerup', onUp); cv.addEventListener('pointercancel', onUp);
  cv.addEventListener('wheel', onWheel, { passive: false }); cv.addEventListener('dblclick', onDbl); cv.addEventListener('contextmenu', onCtx);
  document.addEventListener('keydown', onKey); document.addEventListener('keyup', ev => { if (ev.key === ' ') { ED.space = false; $('#stage').classList.remove('spacepan'); } });
  const ta = $('#ted'); ta.addEventListener('keydown', tedKeys); ta.addEventListener('blur', () => setTimeout(() => { if (ED.editing && document.activeElement !== ta) ED.commitEdit(); }, 60));
  document.addEventListener('paste', ev => { if (ED.editing || isInput(ev.target) || document.querySelector('.modal-wrap')) return; const items = [...(ev.clipboardData && ev.clipboardData.items || [])]; const img = items.find(i => i.type.startsWith('image/')); if (img) { ev.preventDefault(); KM.io.insertImage(img.getAsFile()); return; } if (KM.clip) { ev.preventDefault(); ED.paste(); } });
  window.addEventListener('resize', applyView);
};
})();
