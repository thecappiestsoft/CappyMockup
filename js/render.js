/* CappyMockup · rysowanie: ramki urządzeń, ekrany, elementy, połączenia prototypu, eksport SVG */
'use strict';
(function () {
const { t, esc, F, geo, color } = KM;

/* ---------- interakcje prototypu: akcje i efekty po najechaniu ---------- */
KM.isClick = e => !!(e && (e.link || e.act));
KM.FX = { glow: () => t('blask', 'glow'), lift: () => t('uniesienie', 'lift'), zoom: () => t('powiększenie', 'zoom'), bright: () => t('jaśniej', 'brighter'), border: () => t('ramka', 'outline'), none: () => t('brak', 'none') };
/** CSS dla elementu klikalnego: { base, hover, active } */
KM.fxCSS = e => {
  const a = color(KM.P.accent, '#4f46e5'); const fx = e.fx || 'glow'; let base = 'transition:transform .15s ease, box-shadow .15s ease, filter .15s ease, background .15s ease, outline-color .15s;border-radius:8px;', hover = '', active = fx === 'none' ? '' : 'transform:scale(.97);';
  if (fx === 'glow') hover = `box-shadow:0 0 0 3px ${a}66, 0 6px 16px ${a}40;background:${a}14;`;
  if (fx === 'lift') hover = 'transform:translateY(-3px);box-shadow:0 12px 22px rgba(15,23,42,.28);';
  if (fx === 'zoom') hover = 'transform:scale(1.06);';
  if (fx === 'bright') hover = 'filter:brightness(1.15) saturate(1.25);';
  if (fx === 'border') hover = `outline:3px solid ${a};outline-offset:3px;`;
  const clean = s => String(s || '').replace(/[{}<>]/g, '').trim();
  if (e.css) base += clean(e.css) + ';'; if (e.hover) hover += clean(e.hover) + ';';
  return { base, hover, active };
};
KM.actLabel = e => {
  if (e.act) { const a = e.act; if (a.k === 'url') return t('otwórz', 'open') + ' ' + (a.v || ''); if (a.k === 'msg') return t('komunikat', 'message') + ': „' + (a.v || '') + '”'; if (a.k === 'toggle') { const x = KM.el(a.v); return t('pokaż/ukryj', 'show/hide') + ': ' + (x ? KM.comp(x.type).name() : '?'); } }
  if (e.link === '@back') return t('poprzedni ekran (wstecz)', 'previous screen (back)');
  return (KM.scr(e.link) || {}).name || '';
};
/** elementy do warstwy interaktywnej podglądu: klikalne i ukryte na starcie (pokazywane akcją) */
KM.liveEls = (sc, shown) => KM.elsOf(sc).filter(e => KM.isClick(e) || e.startHidden).filter(e => !e.startHidden || (shown && shown.has(e.id)));
KM.drawEl = (e, o = {}) => {
  e = geo(e); const c = KM.comp(e.type); const S = KM.style(o.mono ? 'mono' : KM.P.style, KM.P.accent, e.id);
  let inner = ''; try { inner = c.draw(e, S, e.id); } catch (err) { console.error(err); inner = S.xbox(0, 0, e.w, e.h); }
  const clk = KM.isClick(e); const cls = o.plain ? '' : ` class="km-e${o.sel && o.sel.has(e.id) ? ' sel' : ''}${e.locked ? ' locked' : ''}${clk ? ' haslink' : ''}" data-id="${esc(e.id)}"`;
  const badge = !o.plain && clk && KM.P.showLinks ? `<g class="km-badge" transform="translate(${F(e.w - 4)},-6)"><circle r="8" fill="#6366f1" stroke="#fff" stroke-width="1.5"/><path d="M-2.5 -4.5L-0.5 0.5H2.5L0 4.5" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/><title>${KM.esc(KM.actLabel(e))}</title></g>` : '';
  const op = !o.plain && (e.hidden ? 0.25 : 1);
  return `<g${cls} transform="translate(${F(e.x)},${F(e.y)})"${op && op < 1 ? ` opacity="${op}"` : ''}>${o.plain ? '' : `<rect class="km-hit" width="${Math.max(e.w, 6)}" height="${Math.max(e.h, 6)}" fill="transparent"/>`}${inner}${badge}</g>`;
};

/* ---------- ramki urządzeń ---------- */
function frame(sc, S, o) {
  const fb = KM.frameBox(sc); const dark = S.sk || S.mono ? '#ffffff' : '#1f2937'; const st = S.sk || S.mono ? S.ink : 'none'; const sw = S.sk ? 2.6 : 2;
  const pr = { phone: 40, tablet: 18, watch: 46 }[sc.device] || 0;
  let back = '', front = '';
  if (sc.device === 'phone' || sc.device === 'tablet' || sc.device === 'watch') {
    const R = { phone: 54, tablet: 38, watch: 64 }[sc.device];
    back = S.rect(fb.x, fb.y, fb.w, fb.h, { r: R, fill: dark, stroke: st, sw }) + (S.sk || S.mono ? S.rect(sc.x, sc.y, sc.w, sc.h, { r: pr, fill: 'none', stroke: S.ln, sw: 1.2 }) : '');
    if (sc.device === 'phone') front = `<rect x="${F(sc.x + sc.w / 2 - 60)}" y="${F(sc.y + 8)}" width="120" height="30" rx="15" fill="${S.mono ? '#fff' : S.sk ? '#fff' : '#0b0f19'}" stroke="${S.sk || S.mono ? S.ink : 'none'}" stroke-width="1.4"/>`;
    if (sc.device === 'watch') back += S.rect(fb.x + fb.w - 3, sc.y + 40, 12, 40, { r: 4, fill: dark, stroke: st, sw });
  } else if (sc.device === 'browser') {
    back = S.rect(fb.x, fb.y, fb.w, fb.h, { r: 10, fill: S.mono ? '#fff' : S.sk ? '#fff' : '#e2e8f0', stroke: S.sk || S.mono ? S.ink : '#cbd5e1', sw: S.sk ? 2 : 1, shadow: true });
    const y = fb.y + 22; ['#ef4444', '#f59e0b', '#22c55e'].forEach((c, i) => { back += S.circle(fb.x + 18 + i * 18, y, 6, { fill: S.sk || S.mono ? '#fff' : c, stroke: S.sk || S.mono ? S.ink : 'none', sw: 1.2 }); });
    back += S.rect(fb.x + 80, fb.y + 9, Math.min(fb.w - 160, 640), 26, { r: 13, fill: '#ffffff', stroke: S.sk || S.mono ? S.ink : '#cbd5e1', sw: 1 }) + S.icon('lock', fb.x + 92, fb.y + 15, 14, S.muted) + S.text(fb.x + 112, fb.y + 9, sc.url || 'https://', { h: 26, valign: 'middle', size: 13, color: S.muted, w: Math.min(fb.w - 200, 600), maxLines: 1 });
  } else if (sc.device === 'desktop') {
    back = S.rect(fb.x, fb.y, fb.w, fb.h, { r: 8, fill: S.mono || S.sk ? '#fff' : '#f1f5f9', stroke: S.sk || S.mono ? S.ink : '#cbd5e1', sw: S.sk ? 2 : 1, shadow: true });
    back += S.text(fb.x + 14, fb.y, sc.name, { h: 34, valign: 'middle', size: 13, bold: true, color: S.muted, w: fb.w - 140, maxLines: 1 });
    const cx = fb.x + fb.w; back += S.line(cx - 96, fb.y + 17, cx - 86, fb.y + 17, { stroke: S.muted }) + S.rect(cx - 62, fb.y + 12, 10, 10, { r: 1, fill: 'none', stroke: S.muted }) + S.icon('close', cx - 32, fb.y + 9, 16, S.muted);
  } else back = S.rect(fb.x, fb.y, fb.w, fb.h, { r: 0, fill: 'none', stroke: S.sk || S.mono ? S.ink : '#cbd5e1', sw: 1, shadow: true });
  return { back, front, r: pr };
}

/* ---------- ekran ---------- */
KM.drawScreen = (sc, els, o = {}) => {
  sc = geo(sc);
  const S = KM.style(o.mono ? 'mono' : KM.P.style, KM.P.accent, sc.id); const fr = frame(sc, S, o);
  const cid = esc('cl' + sc.id + (o.idp || ''));
  const bg = o.mono ? '#ffffff' : esc(sc.bg || '#ffffff');
  let s = fr.back + `<defs><clipPath id="${cid}"><rect x="${F(sc.x)}" y="${F(sc.y)}" width="${sc.w}" height="${sc.h}" rx="${fr.r}"/></clipPath></defs>`;
  s += `<rect class="km-scr-bg" data-scr="${esc(sc.id)}" x="${F(sc.x)}" y="${F(sc.y)}" width="${sc.w}" height="${sc.h}" rx="${fr.r}" fill="${bg}"/>`;
  // elementy „ukryte na starcie”: w edytorze na wierzchu z oznaczeniem, w eksportach statycznych pominięte (ekran w stanie początkowym)
  const vis = els.filter(e => !e.startHidden), hid = els.filter(e => e.startHidden);
  const showHid = !o.plain ? KM.P.showHidden !== false : !!o.showHidden;
  s += `<g clip-path="url(#${cid})">${vis.map(e => KM.drawEl(e, o)).join('')}${showHid ? hid.map(e => KM.drawEl(e, o)).join('') : ''}</g>` + fr.front;
  if (!o.plain && showHid) s += hid.map(e => `<g class="km-hidtag" pointer-events="none"><rect x="${F(e.x - 3)}" y="${F(e.y - 3)}" width="${F(e.w + 6)}" height="${F(e.h + 6)}" rx="6" fill="none" stroke="#6366f1" stroke-width="1.6" stroke-dasharray="6 4"/><g transform="translate(${F(e.x - 3)},${F(e.y - 22)})"><rect width="118" height="18" rx="9" fill="#6366f1"/><text x="9" y="13" font-size="11" font-weight="700" fill="#fff" font-family="${esc(KM.FONT)}">🙈 ${esc(t('ukryty na starcie', 'hidden at start'))}</text></g></g>`).join('');
  if (!o.plain) { const fb = KM.frameBox(sc); s += `<g class="km-scr-lbl${o.selScr === sc.id ? ' sel' : ''}" data-scr="${esc(sc.id)}"><rect x="${F(fb.x)}" y="${F(fb.y - 30)}" width="${Math.max(80, fb.w)}" height="26" fill="transparent"/><text x="${F(fb.x + 2)}" y="${F(fb.y - 11)}" font-size="14" font-weight="600" font-family="${esc(KM.FONT)}">${KM.P.start === sc.id ? '▶ ' : ''}${esc(sc.name)}<tspan font-weight="400" opacity="0.6">  ${sc.w}×${sc.h}</tspan></text></g>`; }
  return s;
};

/* ---------- połączenia prototypu (strzałki element → ekran) ---------- */
KM.drawLinks = (o = {}) => {
  let s = '';
  for (const e of KM.P.els) {
    if (!e.link || e.link === '@back') continue; const to = KM.scr(e.link); if (!to) continue; const from = KM.screenOf(e); if (from === to) continue;
    const fb = KM.frameBox(to); const p0 = { x: e.x + e.w, y: e.y + e.h / 2 }; let p1 = { x: fb.x - 6, y: Math.max(fb.y + 30, Math.min(fb.y + fb.h - 30, p0.y)) };
    if (fb.x + fb.w < e.x) { p0.x = e.x; p1 = { x: fb.x + fb.w + 6, y: Math.max(fb.y + 30, Math.min(fb.y + fb.h - 30, p0.y)) }; }
    const dx = Math.max(60, Math.abs(p1.x - p0.x) / 2) * Math.sign(p1.x - p0.x || 1);
    const on = o.sel && o.sel.has(e.id);
    s += `<g class="km-link${on ? ' on' : ''}"><circle cx="${F(p0.x)}" cy="${F(p0.y)}" r="4.5"/><path d="M${F(p0.x)} ${F(p0.y)}C${F(p0.x + dx)} ${F(p0.y)} ${F(p1.x - dx)} ${F(p1.y)} ${F(p1.x)} ${F(p1.y)}"/><path class="hd" d="M${F(p1.x)} ${F(p1.y)}l${F(-Math.sign(dx) * 11)} -6v12z"/></g>`;
  }
  return s;
};

/* ---------- cały obszar roboczy ---------- */
KM.drawWorld = (o = {}) => {
  const P = KM.P; const buckets = new Map(P.screens.map(s => [s.id, []])); const free = [];
  for (const e of P.els) { const sc = KM.screenOf(e); if (sc) buckets.get(sc.id).push(e); else free.push(e); }
  let s = P.screens.map(sc => KM.drawScreen(sc, buckets.get(sc.id), o)).join('');
  s += free.map(e => KM.drawEl(e, o)).join('');
  if (P.showLinks && !o.plain) s += `<g class="km-links">${KM.drawLinks(o)}</g>`;
  return s;
};
KM.worldBounds = () => { const P = KM.P; const bs = P.screens.map(KM.frameBox).map(b => ({ x: b.x, y: b.y - 32, w: b.w, h: b.h + 32 })).concat(P.els.map(e => ({ x: e.x, y: e.y, w: e.w, h: e.h }))); return bs.length ? KM.bboxOf(bs) : { x: 0, y: 0, w: 800, h: 600 }; };

/* ---------- samodzielny SVG ---------- */
/** sc – ekran (albo null = cały obszar); o: { frame, mono, bg, pad, title, scale } */
KM.screenSVG = (sc, o = {}) => {
  const pad = o.pad == null ? 24 : o.pad; const titleH = o.title ? 40 : 0; let b, body; if (sc) sc = geo(sc);
  if (sc) { b = o.frame === false ? { x: sc.x, y: sc.y, w: sc.w, h: sc.h } : KM.frameBox(sc); const els = KM.elsOf(sc).filter(e => !(o.hide && o.hide.has(e.id)));
    if (o.frame === false) { const S = KM.style(o.mono ? 'mono' : KM.P.style, KM.P.accent, sc.id); body = `<rect x="${F(sc.x)}" y="${F(sc.y)}" width="${sc.w}" height="${sc.h}" fill="${o.mono ? '#fff' : esc(sc.bg || '#fff')}"/><defs><clipPath id="clx${esc(sc.id)}"><rect x="${F(sc.x)}" y="${F(sc.y)}" width="${sc.w}" height="${sc.h}"/></clipPath></defs><g clip-path="url(#clx${esc(sc.id)})">${els.map(e => KM.drawEl(e, { plain: true, mono: o.mono })).join('')}</g>`; void S; }
    else body = KM.drawScreen(sc, els, { plain: true, mono: o.mono, idp: 'x' });
  } else { b = KM.worldBounds(); body = KM.drawWorld({ plain: true, mono: o.mono }); }
  const W = Math.ceil(b.w + pad * 2), H = Math.ceil(b.h + pad * 2 + titleH); const sc2 = o.scale || 1; const bg = o.bg === undefined ? '#ffffff' : o.bg;
  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${Math.round(W * sc2)}" height="${Math.round(H * sc2)}" viewBox="0 0 ${W} ${H}">${KM.svgDefs()}${bg ? `<rect width="${W}" height="${H}" fill="${bg}"/>` : ''}${o.title ? `<text x="${pad}" y="${pad + 18}" font-size="20" font-weight="700" fill="${o.mono ? '#000' : '#1e293b'}" font-family="${esc(KM.FONT)}">${esc(o.title)}</text>` : ''}<g transform="translate(${F(pad - b.x)},${F(pad - b.y + titleH)})">${body}</g></svg>`;
};
})();
