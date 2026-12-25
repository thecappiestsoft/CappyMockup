/* CappyMockup · style rysowania (szkic odręczny, czysty szkielet, kolorowy, druk) i ikony */
'use strict';
(function () {
const { esc, color, wrap, measure, FONT } = KM;
const F = v => Math.round(v * 10) / 10;
KM.F = F;
const HAND = '"Comic Sans MS", "Segoe Print", "Chalkboard SE", "Comic Neue", "Patrick Hand", cursive';
KM.HAND = HAND;

/* ---------- ikony (obrys 24×24) ---------- */
KM.ICONS = {
  menu: 'M4 7h16M4 12h16M4 17h16', search: 'M17 11a6 6 0 1 1-12 0a6 6 0 1 1 12 0M20 20l-4.6-4.6', user: 'M12 12a4 4 0 1 0 0-8a4 4 0 1 0 0 8M4 21c0-4 4-6 8-6s8 2 8 6',
  home: 'M3 11l9-7l9 7M5 10v10h5v-6h4v6h5V10', settings: 'M12 15a3 3 0 1 0 0-6a3 3 0 1 0 0 6M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1',
  heart: 'M12 20s-7.5-4.6-7.5-10.2A4.2 4.2 0 0 1 12 7.3a4.2 4.2 0 0 1 7.5 2.5C19.5 15.4 12 20 12 20z', star: 'M12 3l2.7 5.6l6.1.9l-4.4 4.3l1 6.1L12 17l-5.4 2.9l1-6.1L3.2 9.5l6.1-.9z',
  bell: 'M6 16v-5a6 6 0 0 1 12 0v5l2 2H4zM10 20.5a2 2 0 0 0 4 0', cart: 'M3 4h3l2.5 11h10L21 7H7M10 20h.01M17 20h.01', close: 'M6 6l12 12M18 6L6 18',
  back: 'M15 5l-7 7l7 7', next: 'M9 5l7 7l-7 7', down: 'M5 9l7 7l7-7', up: 'M5 15l7-7l7 7', plus: 'M12 5v14M5 12h14', minus: 'M5 12h14', check: 'M5 12.5l4.5 4.5L20 7',
  play: 'M8 5v14l11-7z', mail: 'M3 6h18v12H3zM3 7l9 6l9-6', lock: 'M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3', calendar: 'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4',
  camera: 'M4 8h4l2-3h4l2 3h4v11H4zM12 17a3.5 3.5 0 1 0 0-7a3.5 3.5 0 1 0 0 7', trash: 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13', edit: 'M4 20h4L19 9l-4-4L4 16zM14 6l4 4',
  share: 'M12 3v12M7 8l5-5l5 5M5 14v6h14v-6', more: 'M5 12h.01M12 12h.01M19 12h.01', filter: 'M3 5h18l-7 8v6l-4 2v-8z', download: 'M12 4v11M7 10l5 5l5-5M5 20h14',
  upload: 'M12 16V5M7 10l5-5l5 5M5 20h14', info: 'M12 21a9 9 0 1 0 0-18a9 9 0 1 0 0 18M12 11v6M12 7.5v.01', warning: 'M12 3l10 18H2zM12 10v5M12 18v.01',
  image: 'M3 5h18v14H3zM3 16l5-5l5 5l3-3l5 5M16 9h.01', globe: 'M12 21a9 9 0 1 0 0-18a9 9 0 1 0 0 18M3 12h18M12 3c3.5 3.5 3.5 14.5 0 18M12 3c-3.5 3.5-3.5 14.5 0 18',
  phone: 'M7 3h10v18H7zM11 18h2', chat: 'M4 5h16v11H9l-5 4z', clock: 'M12 21a9 9 0 1 0 0-18a9 9 0 1 0 0 18M12 7v5l3 2', pin: 'M12 21s-6-6-6-11a6 6 0 0 1 12 0c0 5-6 11-6 11zM12 11.5h.01',
  music: 'M9 18V5l11-2v13M9 18a3 3 0 1 1-6 0a3 3 0 1 1 6 0M20 16a3 3 0 1 1-6 0a3 3 0 1 1 6 0', logout: 'M10 4H4v16h6M15 8l4 4l-4 4M19 12H9',
  grid: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z', list: 'M8 6h13M8 12h13M8 18h13M3.5 6h.01M3.5 12h.01M3.5 18h.01', eye: 'M2 12s4-7 10-7s10 7 10 7s-4 7-10 7S2 12 2 12zM12 15a3 3 0 1 0 0-6a3 3 0 1 0 0 6',
  bookmark: 'M6 3h12v18l-6-4l-6 4z', game: 'M6 8h12a4 4 0 0 1 4 4v1a4 4 0 0 1-7 2.5H9A4 4 0 0 1 2 13v-1a4 4 0 0 1 4-4zM7 10.5v4M5 12.5h4M16 12h.01M18.5 14h.01',
  trophy: 'M8 4h8v5a4 4 0 0 1-8 0zM8 6H4.5a3.5 3.5 0 0 0 3.5 4M16 6h3.5a3.5 3.5 0 0 1-3.5 4M12 13v4M8 20h8', volume: 'M4 9h4l5-4v14l-5-4H4zM17 9a4 4 0 0 1 0 6',
  send: 'M3 11l18-8l-8 18l-2-8z', attach: 'M20 11l-8.5 8.5a5 5 0 0 1-7-7L13 4a3.5 3.5 0 0 1 5 5l-8.5 8.5a2 2 0 0 1-3-3L14 7', mic: 'M9 4a3 3 0 0 1 6 0v7a3 3 0 0 1-6 0zM5 11a7 7 0 0 0 14 0M12 18v3',
  book: 'M4 5a2 2 0 0 1 2-2h14v16H6a2 2 0 0 0-2 2zM4 19V5', chart: 'M4 20V4M4 20h16M8 16v-5M12 16V8M16 16v-8', folder: 'M3 6h6l2 2h10v11H3z', file: 'M6 3h8l5 5v13H6zM14 3v5h5',
  sun: 'M12 16a4 4 0 1 0 0-8a4 4 0 1 0 0 8M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M5 19l1.5-1.5M17.5 6.5L19 5', moon: 'M20 14A8 8 0 1 1 10 4a6.5 6.5 0 0 0 10 10z',
  refresh: 'M20 5v5h-5M4 19v-5h5M18.5 10A7 7 0 0 0 6 7.5M5.5 14A7 7 0 0 0 18 16.5', link: 'M10 14a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1 1M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1-1',
};
Object.setPrototypeOf(KM.ICONS, null);
KM.iconNames = () => Object.keys(KM.ICONS);
const FILLED = new Set(['play']);

/* ---------- pseudolosowość (stabilna dla elementu) ---------- */
function rng(seed) { let s = 0; for (const c of String(seed)) s = (s * 31 + c.charCodeAt(0)) | 0; s = s || 1; return () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return ((s >>> 0) % 10000) / 10000; }; }

/* ---------- palety stylów ---------- */
function mix(hex, w, k) { const p = h => { h = String(h || '#000').replace('#', ''); if (h.length === 3) h = h.split('').map(c => c + c).join(''); return parseInt(h, 16) || 0; }; const a = p(hex), b = p(w); const c = s => Math.round(((a >> s) & 255) * (1 - k) + ((b >> s) & 255) * k); return '#' + ((1 << 24) + (c(16) << 16) + (c(8) << 8) + c(0)).toString(16).slice(1); }
function textOn(hex) { const v = parseInt(String(hex).replace('#', '').padEnd(6, '0').slice(0, 6), 16); const l = 0.299 * (v >> 16) + 0.587 * ((v >> 8) & 255) + 0.114 * (v & 255); return l > 160 ? '#111827' : '#ffffff'; }
KM.mix = mix; KM.textOn = textOn;
KM.STYLES = { sketch: () => KM.t('Szkic odręczny', 'Hand-drawn sketch'), clean: () => KM.t('Szkielet (wireframe)', 'Clean wireframe'), color: () => KM.t('Kolorowy projekt', 'Colour design') };

/** S – zestaw narzędzi do rysowania w danym stylu; seed – id elementu (stałe „drżenie” kreski) */
KM.style = (kind, accent, seed = 'x') => {
  const mono = kind === 'mono'; const sk = kind === 'sketch'; const col = kind === 'color';
  const acc = mono ? '#000000' : sk ? '#1f2937' : color(accent, '#4f46e5');
  const S = {
    kind, sk, mono, col, font: sk ? HAND : FONT,
    ink: mono ? '#000000' : sk ? '#1f2937' : col ? '#1e293b' : '#334155',
    ln: mono ? '#000000' : sk ? '#374151' : col ? '#cbd5e1' : '#94a3b8',
    muted: mono ? '#555555' : sk ? '#6b7280' : col ? '#64748b' : '#94a3b8',
    fill: '#ffffff', soft: mono ? '#ffffff' : sk ? '#f3f4f6' : col ? mix(acc, '#ffffff', 0.93) : '#f1f5f9',
    soft2: mono ? '#ffffff' : sk ? '#e5e7eb' : col ? mix(acc, '#ffffff', 0.82) : '#e2e8f0',
    acc, accText: mono ? '#ffffff' : textOn(acc), link: mono ? '#000000' : sk ? '#1d4ed8' : acc,
    r: col ? 10 : sk ? 6 : 4, sw: sk ? 1.7 : mono ? 1.3 : 1.2, shadow: col,
    ok: mono ? '#000' : sk ? '#15803d' : '#16a34a', warn: mono ? '#000' : sk ? '#b45309' : '#d97706', err: mono ? '#000' : sk ? '#b91c1c' : '#dc2626', info: mono ? '#000' : sk ? '#1d4ed8' : '#2563eb',
  };
  S.on = c => (mono ? '#ffffff' : textOn(c));
  /** kolor użytkownika: w druku zawsze biel/czerń */
  S.uc = (c, dflt) => (mono ? (dflt || '#ffffff') : (c || dflt));
  const R = rng(seed); const j = (a = 1) => (sk ? (R() - 0.5) * 2 * a : 0);
  const at = o => `${o.fill !== undefined ? ` fill="${esc(o.fill)}"` : ' fill="none"'}${o.stroke ? ` stroke="${esc(o.stroke)}" stroke-width="${+o.sw || S.sw}"` : ''}${o.dash ? ` stroke-dasharray="${esc(o.dash)}"` : ''}${o.op != null ? ` opacity="${+o.op}"` : ''} stroke-linecap="round" stroke-linejoin="round"`;
  const seg = (x1, y1, x2, y2, a = 1.2) => { const mx = (x1 + x2) / 2 + j(a), my = (y1 + y2) / 2 + j(a); return `Q${F(mx)} ${F(my)} ${F(x2 + j(0.6))} ${F(y2 + j(0.6))}`; };
  S.rect = (x, y, w, h, o = {}) => {
    const r = Math.min(o.r == null ? S.r : o.r, w / 2, h / 2); const stroke = o.stroke === undefined ? S.ln : o.stroke;
    const sh = o.shadow && S.shadow ? `<rect x="${F(x)}" y="${F(y + 2)}" width="${F(w)}" height="${F(h)}" rx="${F(r)}" fill="#0f172a" opacity="0.08" filter="url(#kmBlur)"/>` : '';
    if (!sk || w < 3 || h < 3) return sh + `<rect x="${F(x)}" y="${F(y)}" width="${F(Math.max(0, w))}" height="${F(Math.max(0, h))}" rx="${F(r)}"${at(Object.assign({}, o, { stroke }))}/>`;
    // szkic: krawędzie z lekkim drżeniem, narożniki zaokrąglone krzywą
    const k = Math.max(1, Math.min(r, 14));
    const d = `M${F(x + k + j())} ${F(y + j())}${seg(x + k, y, x + w - k, y)}Q${F(x + w)} ${F(y)} ${F(x + w + j(0.4))} ${F(y + k)}${seg(x + w, y + k, x + w, y + h - k)}Q${F(x + w)} ${F(y + h)} ${F(x + w - k)} ${F(y + h + j(0.4))}${seg(x + w - k, y + h, x + k, y + h)}Q${F(x)} ${F(y + h)} ${F(x + j(0.4))} ${F(y + h - k)}${seg(x, y + h - k, x, y + k)}Q${F(x)} ${F(y)} ${F(x + k + 1.5)} ${F(y + j(0.6))}`;
    return `<path d="${d}"${at(Object.assign({}, o, { stroke }))}/>`;
  };
  S.ellipse = (cx, cy, rx, ry, o = {}) => {
    const stroke = o.stroke === undefined ? S.ln : o.stroke;
    if (!sk) return `<ellipse cx="${F(cx)}" cy="${F(cy)}" rx="${F(Math.max(0, rx))}" ry="${F(Math.max(0, ry))}"${at(Object.assign({}, o, { stroke }))}/>`;
    const n = 8; let d = ''; const a0 = R() * 6.28; const pts = [];
    for (let i = 0; i <= n + 1; i++) { const a = a0 + i / n * Math.PI * 2; const k = 1 + j(0.025); pts.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]); }
    d = `M${F(pts[0][0])} ${F(pts[0][1])}`; for (let i = 1; i < pts.length; i++) { const a = a0 + (i - 0.5) / n * Math.PI * 2; const c = 1 / Math.cos(Math.PI / n); d += `Q${F(cx + Math.cos(a) * rx * c)} ${F(cy + Math.sin(a) * ry * c)} ${F(pts[i][0])} ${F(pts[i][1])}`; }
    return `<path d="${d}"${at(Object.assign({}, o, { stroke }))}/>`;
  };
  S.circle = (cx, cy, r, o) => S.ellipse(cx, cy, r, r, o);
  S.line = (x1, y1, x2, y2, o = {}) => {
    const stroke = o.stroke || S.ln;
    if (!sk) return `<path d="M${F(x1)} ${F(y1)}L${F(x2)} ${F(y2)}"${at(Object.assign({}, o, { stroke }))}/>`;
    return `<path d="M${F(x1 + j(0.5))} ${F(y1 + j(0.5))}${seg(x1, y1, x2, y2, Math.min(2, Math.hypot(x2 - x1, y2 - y1) / 40 + 0.4))}"${at(Object.assign({}, o, { stroke }))}/>`;
  };
  S.path = (d, o = {}) => `<path d="${d}"${at(Object.assign({ stroke: o.stroke === undefined ? S.ln : o.stroke }, o))}/>`;
  /** tekst: y – góra bloku; o: { size, bold, italic, color, anchor, w, h, valign, lh, maxLines, underline, strike, font } */
  S.text = (x, y, str, o = {}) => {
    const size = o.size || 14; const font = o.font || S.font; const lh = (o.lh || 1.3) * size;
    let lines = o.w ? wrap(str, Math.max(8, o.w), size, !!o.bold, !!o.italic, font) : String(str == null ? '' : str).split('\n');
    if (o.maxLines && lines.length > o.maxLines) { lines = lines.slice(0, o.maxLines); const L = lines.length - 1; let s = lines[L]; while (s.length > 1 && measure(s + '…', size, !!o.bold, false, font) > (o.w || 1e9)) s = s.slice(0, -1); lines[L] = s + '…'; }
    const H = lines.length * lh; let ty = y;
    if (o.h != null) { if (o.valign === 'middle') ty = y + (o.h - H) / 2; else if (o.valign === 'bottom') ty = y + o.h - H; }
    const anchor = o.anchor || 'start'; const ax = anchor === 'middle' ? x + (o.w || 0) / 2 : anchor === 'end' ? x + (o.w || 0) : x;
    const base = ty + lh / 2 + size * 0.35;
    const deco = [o.underline ? 'underline' : '', o.strike ? 'line-through' : ''].filter(Boolean).join(' ');
    return `<text x="${F(ax)}" y="${F(base)}" font-size="${F(size)}" fill="${esc(o.color || S.ink)}" text-anchor="${esc(anchor)}" font-family="${esc(font)}"${o.bold ? ' font-weight="700"' : ''}${o.italic ? ' font-style="italic"' : ''}${deco ? ` text-decoration="${deco}"` : ''}${o.op != null ? ` opacity="${+o.op}"` : ''}>${lines.map((l, i) => `<tspan x="${F(ax)}" dy="${i ? F(lh) : 0}">${esc(l) || ' '}</tspan>`).join('')}</text>`;
  };
  S.tw = (str, size = 14, bold = false) => measure(str, size, bold, false, S.font);
  S.icon = (name, x, y, size = 20, color) => {
    const d = KM.ICONS[name]; if (!d) return name ? S.text(x, y, name, { size: size * 0.8, w: size, anchor: 'middle', h: size, valign: 'middle', color }) : '';
    const k = size / 24; const c = esc(color || S.ink); const fl = FILLED.has(name);
    return `<path transform="translate(${F(x)},${F(y)}) scale(${F(k * 1000) / 1000})" d="${d}" fill="${fl ? c : 'none'}" stroke="${c}" stroke-width="${F((sk ? 2.1 : 1.9) * Math.max(1, 1 / Math.max(k, 0.6)) * (name === 'more' ? 1.6 : 1))}" stroke-linecap="round" stroke-linejoin="round"/>`;
  };
  /** krzyżyk zastępczy obrazu */
  S.xbox = (x, y, w, h, o = {}) => S.rect(x, y, w, h, { fill: o.fill || S.soft, stroke: S.ln, r: o.r == null ? 0 : o.r }) + (mono || !o.noX ? S.line(x + 2, y + 2, x + w - 2, y + h - 2, { stroke: S.ln, sw: 1 }) + S.line(x + w - 2, y + 2, x + 2, y + h - 2, { stroke: S.ln, sw: 1 }) : '');
  return S;
};
KM.svgDefs = () => `<defs><filter id="kmBlur" x="-10%" y="-10%" width="120%" height="140%"><feGaussianBlur stdDeviation="3"/></filter><filter id="kmNote" x="-10%" y="-10%" width="130%" height="140%"><feDropShadow dx="2" dy="3" stdDeviation="2.5" flood-color="#000" flood-opacity="0.18"/></filter></defs>`;
})();
