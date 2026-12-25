/* CappyMockup · eksport i import: obrazy, PDF, Word, PowerPoint, prototyp HTML, kod HTML+CSS, draw.io, Excalidraw, Markdown, druk */
'use strict';
(function () {
const { t, esc, xesc, color, num, geo, jsAttr, jsVal, download, safeName, readFileAs } = KM;
const IO = KM.io = {};
const O = () => KM.office;
const scrList = o => (o.what === 'all' ? KM.P.screens : o.what === 'canvas' ? [null] : [KM.ed.targetScreen()].filter(Boolean));
const nameOf = sc => (sc ? sc.name : t('Cały projekt', 'Whole project'));
IO.canvas = async (sc, o = {}) => O().svgToCanvas(KM.screenSVG(sc, { frame: o.frame !== false, mono: o.mono, bg: o.transparent ? '' : '#ffffff', title: o.title ? nameOf(sc) : '' }), o.scale || 2);
const linkName = e => KM.actLabel(e) || '?';
const elLabel = e => { const p = e.p || {}; const txt = p.text || p.title || p.label || p.placeholder || p.icon || ''; return `${KM.comp(e.type).name()}${txt ? ` „${String(txt).split('\n')[0].slice(0, 40)}”` : ''}`; };
IO.elLabel = elLabel; IO.linkName = linkName;
const interactions = sc => KM.elsOf(sc).filter(KM.isClick).map(e => `${elLabel(e)} → ${linkName(e)}`);

/* ============ Markdown (specyfikacja) ============ */
/** znaki, które w Markdown stałyby się znacznikiem HTML albo odnośnikiem */
const md = s => String(s == null ? '' : s).replace(/&(?=lt;)/g, '&amp;').replace(/</g, '&lt;').replace(/\]\(/g, ']\\(');
IO.toMarkdown = () => {
  const L = [`# ${md(KM.P.title)}`, '', `${t('Ekranów', 'Screens')}: ${KM.P.screens.length} · ${t('styl', 'style')}: ${KM.STYLES[KM.P.style] ? KM.STYLES[KM.P.style]() : md(KM.P.style)}`, ''];
  for (const sc of KM.P.screens) {
    L.push(`## ${KM.P.start === sc.id ? '▶ ' : ''}${md(sc.name)}`, '', `*${KM.DEV[sc.device] ? KM.DEV[sc.device].name() : md(sc.device)}, ${md(sc.w)}×${md(sc.h)}*`, ''); if (sc.notes) L.push(md(sc.notes), '');
    const it = interactions(sc); if (it.length) { L.push(`**${t('Przejścia', 'Interactions')}:**`, ''); it.forEach(x => L.push(`- ${md(x)}`)); L.push(''); }
    L.push(`**${t('Elementy', 'Elements')}:**`, ''); KM.elsOf(sc).slice().sort((a, b) => a.y - b.y || a.x - b.x).forEach(e => L.push(`- ${md(elLabel(e))}`)); L.push('');
  }
  return L.join('\n');
};

/* ============ prototyp HTML (klikalny) ============ */
IO.toPrototype = () => {
  const P = KM.P; let css = '';
  const parts = P.screens.map(sc => {
    const fb = KM.frameBox(sc); const pad = 24; const W = fb.w + pad * 2, H = fb.h + pad * 2; const L = KM.ui.liveLayer(sc, fb, pad, W, H, null); css += L.css;
    // elementy ukryte na starcie – osobne warstwy (pokazywane akcją)
    const hidden = KM.elsOf(sc).filter(e => e.startHidden && !KM.isClick(e)).map(geo).map(e => `<div class="live hid" id="h_${esc(e.id)}" style="left:${(e.x - fb.x + pad) / W * 100}%;top:${(e.y - fb.y + pad) / H * 100}%;width:${e.w / W * 100}%;height:${e.h / H * 100}%"><svg viewBox="0 0 ${e.w} ${e.h}" preserveAspectRatio="none" overflow="visible">${KM.drawEl(Object.assign({}, e, { x: 0, y: 0 }), { plain: true })}</svg></div>`).join('');
    const hidClick = KM.elsOf(sc).filter(e => e.startHidden && KM.isClick(e)).map(e => esc(e.id));
    const svg = KM.screenSVG(sc, { frame: true, pad, hide: L.ids });
    let html = L.html; for (const id of hidClick) html = html.replace(`id="h_${id}"`, m => m + ' data-hid="1"');
    return `<section class="scr" id="${esc(sc.id)}" data-name="${esc(sc.name)}"><div class="wrap" style="aspect-ratio:${W}/${H}">${svg.replace('<svg ', '<svg class="pic" ')}${html}${hidden}<div class="msg"></div></div></section>`;
  }).join('');
  // elementy klikalne ukryte na starcie też trzeba schować
  const start = P.start || (P.screens[0] || {}).id || '';
  return `<!DOCTYPE html><html lang="${KM.lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(P.title)} – ${t('prototyp', 'prototype')}</title><style>
*{box-sizing:border-box}html,body{margin:0;height:100%}body{font-family:"Segoe UI",Arial,sans-serif;background:#e2e8f0;display:flex;flex-direction:column}
header{display:flex;align-items:center;gap:10px;padding:8px 14px;background:linear-gradient(100deg,#0f766e,#0891b2 60%,#6366f1);color:#fff}header b{flex:1;font-size:15px}header button,header select{border:0;border-radius:8px;padding:6px 10px;font:inherit;cursor:pointer}header button{background:rgba(255,255,255,.2);color:#fff}
main{flex:1;display:flex;align-items:center;justify-content:center;padding:14px;min-height:0}.scr{display:none;height:100%;width:100%;align-items:center;justify-content:center}.scr.on{display:flex;animation:in .25s ease}
.wrap{position:relative;max-height:100%;max-width:100%;height:100%}.pic{width:100%;height:100%;display:block}.hot,.live{position:absolute;display:block}.hot{z-index:2}.live{z-index:4}.hot{cursor:pointer}.hot svg,.live svg{width:100%;height:100%;display:block;overflow:visible}[data-hid],.hid{display:none}.shown{display:block!important}
body.flash .hot{outline:2px solid #f59e0b;background:rgba(250,204,21,.3)}.msg{position:absolute;left:50%;top:10%;transform:translateX(-50%);background:#1e293b;color:#fff;padding:10px 16px;border-radius:12px;font-weight:600;box-shadow:0 10px 24px rgba(0,0,0,.3);opacity:0;pointer-events:none;transition:opacity .2s}.msg.on{opacity:1}
footer{text-align:center;font-size:12px;color:#64748b;padding:4px}@keyframes in{from{opacity:0;transform:translateX(18px)}to{opacity:1;transform:none}}
${css}
</style></head><body><header><b>▶ ${esc(P.title)}</b><button id="bk">← ${t('Wstecz', 'Back')}</button><select id="sel">${P.screens.map(s => `<option value="${esc(s.id)}">${esc(s.name)}</option>`).join('')}</select></header><main>${parts}</main><footer>${t('Kliknij elementy makiety. Kliknięcie w puste miejsce pokaże obszary klikalne.', 'Click the mockup elements. Clicking an empty area highlights the clickable areas.')} · CappyMockup · © 2026 CappySoft.pl</footer>
<script>var hist=[],cur=null,mt=0;function show(id,push){var el=document.getElementById(id);if(!el)return;if(cur&&push)hist.push(cur);document.querySelectorAll('.scr').forEach(function(s){s.classList.toggle('on',s===el)});document.querySelectorAll('.shown').forEach(function(x){x.classList.remove('shown')});cur=id;document.getElementById('sel').value=id;location.hash=id;}
function act(a){var k=a.dataset.act,v=a.dataset.v||'';if(k==='url'){if(/^https?:\\/\\//i.test(v))window.open(v,'_blank','noopener');}else if(k==='msg'){var m=document.querySelector('.scr.on .msg');m.textContent=v;m.classList.add('on');clearTimeout(mt);mt=setTimeout(function(){m.classList.remove('on')},2200);}else if(k==='toggle'){var x=document.getElementById('h_'+v);if(x)x.classList.toggle('shown');}}
document.addEventListener('click',function(e){var a=e.target.closest('.hot');if(a){e.preventDefault();if(a.dataset.act)return act(a);var g=a.dataset.go;if(g==='@back'){if(hist.length)show(hist.pop(),false);}else if(g)show(g,true);return;}if(e.target.closest('.wrap')){document.body.classList.add('flash');setTimeout(function(){document.body.classList.remove('flash')},500);}});
document.getElementById('bk').onclick=function(){if(hist.length)show(hist.pop(),false)};document.getElementById('sel').onchange=function(e){show(e.target.value,true)};
document.addEventListener('keydown',function(e){if(e.key==='Backspace'||e.key==='ArrowLeft'){if(hist.length)show(hist.pop(),false)}});show((location.hash||'').slice(1)||${jsVal(start)},false);<\/script></body></html>`;
};

/* ============ kod HTML + CSS ============ */
const H = (s) => esc(s == null ? '' : s);
const iconSvg = (name, size = 20) => (KM.ICONS[name] ? `<svg class="ic" width="${size}" height="${size}" viewBox="0 0 24 24" fill="${name === 'play' ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${KM.ICONS[name]}"/></svg>` : '');
const px = (v, d) => num(v, d, 0, 2000);
function htmlOf(e) {
  e = geo(e);
  const p = e.p; const L = KM.lines;
  const go = '', lv = KM.oneOf(+p.level, [1, 2, 3], 1);
  const raw = () => `<div class="raw"${go}>${KM.screenSVG ? `<svg width="${e.w}" height="${e.h}" viewBox="0 0 ${e.w} ${e.h}">${KM.drawEl(Object.assign({}, e, { x: 0, y: 0 }), { plain: true })}</svg>` : ''}</div>`;
  switch (e.type) {
    case 'text': return `<p class="txt" style="font-size:${px(p.size, 16) || 16}px;text-align:${{ middle: 'center', end: 'right' }[p.align] || 'left'}${p.bold ? ';font-weight:700' : ''}${color(p.color) ? ';color:' + color(p.color) : ''}"${go}>${H(p.text).replace(/\n/g, '<br>')}</p>`;
    case 'heading': return `<h${lv} style="text-align:${{ middle: 'center', end: 'right' }[p.align] || 'left'}${color(p.color) ? ';color:' + color(p.color) : ''}"${go}>${H(p.text)}</h${lv}>`;
    case 'para': return `<p style="font-size:${px(p.size, 14) || 14}px;text-align:${{ middle: 'center', end: 'right' }[p.align] || 'left'}${color(p.color) ? ';color:' + color(p.color) : ''}">${H(p.text)}</p>`;
    case 'link': return `<a href="#" style="font-size:${px(p.size, 15) || 15}px"${go}>${H(p.text)}</a>`;
    case 'button': return `<button class="btn ${H(p.variant || 'primary')}${p.pill ? ' pill' : ''}"${p.disabled ? ' disabled' : ''}${color(p.color) ? ` style="--acc:${color(p.color)}"` : ''}${go}>${p.icon ? iconSvg(p.icon, 18) : ''}${H(p.text)}</button>`;
    case 'input': case 'date': case 'search': return `<label class="field">${p.label ? `<span>${H(p.label)}</span>` : ''}<input type="${e.type === 'search' ? 'search' : p.kind === 'password' ? 'password' : p.kind === 'email' ? 'email' : p.kind === 'number' ? 'number' : 'text'}" placeholder="${H(p.placeholder || '')}" value="${H(p.text || '')}"${p.disabled ? ' disabled' : ''}></label>`;
    case 'textarea': return `<textarea placeholder="${H(p.placeholder || '')}">${H(p.text || '')}</textarea>`;
    case 'checkbox': return `<label class="chk"><input type="checkbox"${p.on ? ' checked' : ''}${p.disabled ? ' disabled' : ''}> ${H(p.text)}</label>`;
    case 'radio': return `<label class="chk"><input type="radio" name="r${H(e.id)}"${p.on ? ' checked' : ''}> ${H(p.text)}</label>`;
    case 'radios': return `<div class="group">${L(p.items).map((s, i) => `<label class="chk"><input type="${p.multi ? 'checkbox' : 'radio'}" name="g${H(e.id)}"${i + 1 === +p.sel ? ' checked' : ''}> ${H(s)}</label>`).join('')}</div>`;
    case 'toggle': return `<label class="chk sw"><input type="checkbox" role="switch"${p.on ? ' checked' : ''}> ${H(p.text)}</label>`;
    case 'select': return `<label class="field">${p.label ? `<span>${H(p.label)}</span>` : ''}<select><option>${H(p.text)}</option></select></label>`;
    case 'slider': return `<input type="range" value="${+p.value || 0}">`;
    case 'stepper': return `<input type="number" class="num" value="${+p.value || 0}">`;
    case 'progress': return `<progress value="${+p.value || 0}" max="100"></progress>`;
    case 'rating': return `<span class="stars">${'★'.repeat(num(p.value, 0, 0, 5))}${'☆'.repeat(5 - Math.floor(num(p.value, 0, 0, 5)))}</span>`;
    case 'chip': return `<span class="chip${p.on ? ' on' : ''}">${H(p.text)}${p.x ? ' ×' : ''}</span>`;
    case 'navbar': return `<header class="appbar${p.filled ? ' filled' : ''}"${go}>${p.left ? `<button class="ib">${iconSvg(p.left)}</button>` : ''}<strong${p.center ? ' class="c"' : ''}>${H(p.text)}</strong>${String(p.right || '').split(/[\s,]+/).filter(Boolean).map(n => `<button class="ib">${iconSvg(n)}</button>`).join('')}</header>`;
    case 'webnav': return `<nav class="webnav${p.dark ? ' dark' : ''}"><b class="logo">${H(p.text)}</b><ul>${L(p.items).map((s, i) => `<li><a href="#"${i + 1 === +p.sel ? ' class="on"' : ''}>${H(s)}</a></li>`).join('')}</ul>${p.button ? `<button class="btn primary">${H(p.button)}</button>` : ''}</nav>`;
    case 'tabs': return `<div class="tabs${p.pills ? ' pills' : ''}" role="tablist">${L(p.items).map((s, i) => `<button role="tab"${i + 1 === +p.sel ? ' aria-selected="true"' : ''}>${H(s)}</button>`).join('')}</div>`;
    case 'bottomnav': return `<nav class="bottomnav">${L(p.items).map(KM.splitIcon).map((s, i) => `<button${i + 1 === +p.sel ? ' class="on"' : ''}>${iconSvg(s.icon || 'more', 22)}<small>${H(s.text)}</small></button>`).join('')}</nav>`;
    case 'breadcrumb': return `<nav class="crumbs">${L(p.items).map((s, i, a) => (i < a.length - 1 ? `<a href="#">${H(s)}</a> › ` : `<b>${H(s)}</b>`)).join('')}</nav>`;
    case 'sidebar': case 'menu': return `<${e.type === 'sidebar' ? 'aside' : 'ul'} class="${e.type}${p.dark ? ' dark' : ''}">${p.text && e.type === 'sidebar' ? `<b>${H(p.text)}</b>` : ''}${L(p.items).map((s, i) => (s === '-' ? '<hr>' : (x => `<a href="#"${i + 1 === +p.sel ? ' class="on"' : ''}>${iconSvg(x.icon, 18)}${H(x.text)}</a>`)(KM.splitIcon(s)))).join('')}</${e.type === 'sidebar' ? 'aside' : 'ul'}>`;
    case 'card': return `<article class="card">${p.image ? '<div class="img"></div>' : ''}<h3>${H(p.title)}</h3><p>${H(p.text)}</p>${p.price ? `<b class="price">${H(p.price)}</b>` : ''}${p.button ? `<button class="btn primary">${H(p.button)}</button>` : ''}</article>`;
    case 'list': return `<ul class="list">${L(p.items).map(r => { const [a, b] = r.split('|').map(x => x.trim()); return `<li><b>${H(a)}</b>${b ? `<small>${H(b)}</small>` : ''}</li>`; }).join('')}</ul>`;
    case 'table': { const rows = L(p.items).map(r => r.split(/\s*[|\t]\s*|,\s+/)); return `<table>${rows.map((r, i) => `<tr>${r.map(c => (i === 0 && p.header ? `<th>${H(c)}</th>` : `<td>${H(c)}</td>`)).join('')}</tr>`).join('')}</table>`; }
    case 'modal': return `<dialog open class="modal"><h3>${H(p.title)}</h3><p>${H(p.text)}</p><div class="row">${String(p.buttons || '').split(',').map((s, i, a) => `<button class="btn ${i === a.length - 1 ? 'primary' : 'secondary'}">${H(s.trim())}</button>`).join('')}</div></dialog>`;
    case 'alert': return `<div class="alert ${H(p.kind || 'info')}" role="alert">${H(p.text)}</div>`;
    case 'accordion': return `<div class="acc">${L(p.items).map((s, i) => `<details${i + 1 === +p.open ? ' open' : ''}><summary>${H(s)}</summary><p>…</p></details>`).join('')}</div>`;
    case 'image': return p.src ? `<img src="${H(p.src)}" alt="${H(p.text || '')}" style="object-fit:${p.fit === 'meet' ? 'contain' : 'cover'};border-radius:${px(p.r, 0)}px">` : `<div class="img" style="border-radius:${px(p.r, 0)}px"${go}>${H(p.text || '')}</div>`;
    case 'icon': return `<span class="icon"${color(p.color) ? ` style="color:${color(p.color)}"` : ''}${go}>${iconSvg(p.icon, Math.min(e.w, e.h))}</span>`;
    case 'avatar': return `<span class="avatar${p.square ? ' sq' : ''}"${go}>${H(p.text || '')}</span>`;
    case 'badge': return `<span class="badge">${H(p.text)}</span>`;
    case 'rect': return `<div class="box" style="${color(p.fill) ? `background:${color(p.fill)};` : ''}${color(p.stroke) ? `border-color:${color(p.stroke)};` : ''}border-radius:${px(p.r, 6)}px${color(p.fill) ? `;color:${KM.textOn(p.fill)}` : ''}"${go}>${H(p.text || '')}</div>`;
    case 'ellipse': return `<div class="box" style="border-radius:50%${color(p.fill) ? `;background:${color(p.fill)}` : ''}"${go}>${H(p.text || '')}</div>`;
    default: return raw();
  }
}
IO.toCode = () => {
  const P = KM.P; const acc = color(P.accent, '#4f46e5');
  const secs = P.screens.map(geo).map(sc => `  <!-- ${H(sc.name)} -->\n  <section class="screen" id="${H(sc.id)}" data-name="${H(sc.name)}" style="width:${sc.w}px;height:${sc.h}px${sc.bg && sc.bg !== '#ffffff' ? `;background:${color(sc.bg, '#ffffff')}` : ''}">\n${KM.elsOf(sc).map(geo).map(e => { const s = geo(KM.screenOf(e)); const a = e.act; const on = e.link ? ` onclick="go(${jsAttr(e.link)})"` : a ? (a.k === 'url' && /^https?:\/\//i.test(a.v) ? ` onclick="window.open(${jsAttr(a.v)},'_blank')"` : a.k === 'toggle' ? ` onclick="toggle(${jsAttr('el_' + a.v)})"` : ` onclick="say(${jsAttr(a.v)})"`) : ''; return `    <div class="el ${e.type}${KM.isClick(e) ? ' click' : ''}" id="el_${H(e.id)}" style="left:${e.x - s.x}px;top:${e.y - s.y}px;width:${e.w}px;height:${e.h}px${e.startHidden ? ';display:none' : ''}"${on}>${htmlOf(e)}</div>`; }).join('\n')}\n  </section>`).join('\n');
  const css = `:root{--acc:${acc};--line:#cbd5e1;--muted:#64748b;--soft:#f1f5f9}
*{box-sizing:border-box}body{margin:0;font-family:"Segoe UI",Roboto,Arial,sans-serif;background:#e2e8f0;color:#1e293b;display:flex;flex-direction:column;align-items:center;gap:32px;padding:32px}
.screen{position:relative;background:#fff;box-shadow:0 10px 30px rgba(15,23,42,.15);border-radius:12px;overflow:hidden;display:none}.screen.on{display:block}
.el{position:absolute;display:flex;align-items:center}.el>*{width:100%;margin:0}
h1,h2,h3{margin:0}h1{font-size:30px}h2{font-size:23px}h3{font-size:18px}p{margin:0;line-height:1.45}a{color:var(--acc)}
.btn{height:100%;display:inline-flex;align-items:center;justify-content:center;gap:8px;border-radius:8px;border:1px solid var(--acc);background:var(--acc);color:#fff;font-weight:600;font-size:15px;font-family:inherit;cursor:pointer}.btn.secondary{background:var(--soft);border-color:var(--line);color:inherit}.btn.outline{background:#fff;color:var(--acc)}.btn.link{background:none;border:0;color:var(--acc);text-decoration:underline}.btn.danger{background:#dc2626;border-color:#dc2626}.btn.pill{border-radius:999px}.btn:disabled{opacity:.45}
.field{display:flex;flex-direction:column;gap:4px;height:100%;font-size:13px;font-weight:700}.field input,.field select,textarea,.num{flex:1;width:100%;border:1px solid var(--line);border-radius:8px;padding:0 12px;font-size:15px;font-family:inherit;min-height:0}textarea{height:100%;padding:10px;resize:none}
.chk{display:flex;gap:8px;align-items:center;font-size:15px}.chk input{accent-color:var(--acc);width:18px;height:18px}.group{display:flex;flex-direction:column;justify-content:space-around;height:100%}input[type=range],progress{width:100%;accent-color:var(--acc)}
.stars{color:#f59e0b;font-size:22px;letter-spacing:2px}.chip{display:inline-flex;align-items:center;height:100%;padding:0 12px;border:1px solid var(--line);border-radius:999px;background:var(--soft)}.chip.on{background:var(--acc);color:#fff}
.appbar{display:flex;align-items:center;gap:10px;height:100%;padding:0 12px;border-bottom:1px solid var(--line)}.appbar.filled{background:var(--acc);color:#fff;border:0}.appbar strong{flex:1;font-size:18px}.appbar strong.c{text-align:center}.ib{border:0;background:none;color:inherit;display:grid;place-items:center;padding:4px;cursor:pointer}
.webnav{display:flex;align-items:center;gap:24px;height:100%;padding:0 24px;border-bottom:1px solid var(--line)}.webnav.dark{background:#0f172a;color:#fff}.webnav .logo{font-size:19px;flex:1}.webnav ul{display:flex;gap:28px;list-style:none;margin:0;padding:0}.webnav a{color:inherit;text-decoration:none}.webnav a.on{color:var(--acc);font-weight:700}.webnav .btn{height:38px;padding:0 18px}
.tabs{display:flex;height:100%;border-bottom:1px solid var(--line)}.tabs button{flex:1;border:0;background:none;font-size:15px;font-family:inherit;color:var(--muted)}.tabs [aria-selected]{color:var(--acc);font-weight:700;box-shadow:inset 0 -3px var(--acc)}.tabs.pills{border:1px solid var(--line);border-radius:999px;background:var(--soft);padding:3px}.tabs.pills [aria-selected]{background:var(--acc);color:#fff;border-radius:999px;box-shadow:none}
.bottomnav{display:flex;height:100%;border-top:1px solid var(--line);background:#fff}.bottomnav button{flex:1;border:0;background:none;display:flex;flex-direction:column;align-items:center;gap:2px;color:var(--muted)}.bottomnav .on{color:var(--acc);font-weight:700}
.crumbs{font-size:14px}.sidebar,.menu{display:flex;flex-direction:column;gap:4px;height:100%;padding:14px 10px;background:var(--soft);margin:0;align-self:stretch}.sidebar.dark{background:#1e293b;color:#e2e8f0}.sidebar>b{font-size:19px;padding:0 8px 20px}.sidebar a,.menu a{display:flex;gap:12px;align-items:center;padding:10px;border-radius:8px;color:inherit;text-decoration:none}.sidebar a.on{background:#e2e8f0;color:var(--acc);font-weight:700}.sidebar.dark a.on{background:#334155;color:#fff}.menu{background:#fff;border:1px solid var(--line);border-radius:10px;box-shadow:0 8px 20px rgba(0,0,0,.12);list-style:none}
.card{height:100%;border:1px solid var(--line);border-radius:12px;overflow:hidden;display:flex;flex-direction:column;gap:8px;padding:0 0 14px;align-self:stretch;box-shadow:0 4px 12px rgba(15,23,42,.08)}.card .img{height:42%;flex:none}.card>*:not(.img){margin:0 14px}.card p{color:var(--muted);flex:1}.card .btn{height:38px}.price{color:var(--acc);font-size:18px}
.list{list-style:none;margin:0;padding:0;align-self:stretch}.list li{display:flex;flex-direction:column;padding:10px 14px;border-bottom:1px solid var(--line)}.list small{color:var(--muted)}
table{width:100%;height:100%;border-collapse:collapse;font-size:14px}th,td{border:1px solid var(--line);padding:6px 10px;text-align:left}th{background:#e2e8f0}tr:nth-child(even) td{background:var(--soft)}
.modal{position:static;border:1px solid var(--line);border-radius:14px;box-shadow:0 16px 40px rgba(0,0,0,.2);padding:20px;align-self:stretch}.modal .row{display:flex;gap:10px;justify-content:flex-end;margin-top:20px}.modal .btn{height:38px;padding:0 16px}
.alert{height:100%;display:flex;align-items:center;padding:0 16px;border-radius:8px;border:1px solid;font-size:14.5px}.alert.info{background:#eff6ff;border-color:#2563eb}.alert.success{background:#f0fdf4;border-color:#16a34a}.alert.warning{background:#fffbeb;border-color:#d97706}.alert.error{background:#fef2f2;border-color:#dc2626}
.acc{align-self:stretch;border:1px solid var(--line);border-radius:8px}.acc details{border-bottom:1px solid var(--line);padding:10px 14px}.acc summary{font-weight:700;cursor:pointer}
.img,.box{height:100%;width:100%;display:grid;place-items:center;border:1px solid var(--line);color:var(--muted);background:var(--soft) linear-gradient(to top right,transparent 49.6%,var(--line) 50%,transparent 50.4%),linear-gradient(to bottom right,transparent 49.6%,var(--line) 50%,transparent 50.4%)}.box{background:#fff}img{width:100%;height:100%}
.avatar{width:100%;height:100%;border-radius:50%;display:grid;place-items:center;background:#e2e8f0;font-weight:700;color:var(--muted)}.avatar.sq{border-radius:22%}.badge{display:grid;place-items:center;width:100%;height:100%;border-radius:999px;background:#dc2626;color:#fff;font-size:12px;font-weight:700}
.icon{display:grid;place-items:center;width:100%;height:100%}.raw svg{display:block}
nav.switch{position:sticky;top:0;z-index:5;background:#fff;padding:8px 14px;border-radius:12px;box-shadow:0 4px 14px rgba(0,0,0,.1);display:flex;gap:8px;flex-wrap:wrap}nav.switch button{border:1px solid var(--line);background:#fff;border-radius:8px;padding:5px 10px;cursor:pointer}nav.switch button.on{background:var(--acc);color:#fff;border-color:var(--acc)}`;
  const start = P.start || (P.screens[0] || {}).id || '';
  const fxc = P.els.filter(KM.isClick).map(e => { const f = KM.fxCSS(e), q = '#' + CSS.escape('el_' + e.id); return `${q}{${f.base}}\n${q}:hover{${f.hover}}\n${q}:active{${f.active}}`; }).join('\n');
  return `<!DOCTYPE html>
<html lang="${KM.lang}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${H(P.title)}</title>
  <!-- Kod wygenerowany przez CappyMockup (CappySoft.pl). Każdy element ma pozycję bezwzględną – dobry punkt wyjścia do własnego układu (flexbox / grid). -->
  <style>
${css}
.el.click{cursor:pointer;z-index:2}.say{position:fixed;left:50%;top:80px;transform:translateX(-50%);background:#1e293b;color:#fff;padding:10px 18px;border-radius:12px;font-weight:600;box-shadow:0 10px 24px rgba(0,0,0,.3);z-index:9}
/* efekty elementów klikalnych (z CappyMockup: podświetlenie i własny CSS) */
${fxc}
  </style>
</head>
<body>
  <nav class="switch">${P.screens.map(s => `<button onclick="go(${jsAttr(s.id)})" data-s="${H(s.id)}">${H(s.name)}</button>`).join('')}</nav>
${secs}
  <script>
    var hist = [], cur = null;
    function go(id) {
      if (id === '@back') { id = hist.pop(); if (!id) return; } else if (cur) hist.push(cur);
      document.querySelectorAll('.screen').forEach(function (s) { s.classList.toggle('on', s.id === id); });
      document.querySelectorAll('nav.switch button').forEach(function (b) { b.classList.toggle('on', b.dataset.s === id); });
      cur = id;
    }
    function toggle(id) { var x = document.getElementById(id); if (x) x.style.display = x.style.display === 'none' ? '' : 'none'; }
    function say(t) { var m = document.createElement('div'); m.className = 'say'; m.textContent = t; document.body.appendChild(m); setTimeout(function () { m.remove(); }, 2200); }
    go(${jsVal(start)}); hist = [];
  <\/script>
</body>
</html>
`;
};

/* ============ draw.io ============ */
const DS = { button: e => `rounded=1;whiteSpace=wrap;html=1;fillColor=${e.p.variant === 'secondary' ? '#f1f5f9' : e.p.variant === 'outline' || e.p.variant === 'link' ? '#ffffff' : color(KM.P.accent, '#4f46e5')};fontColor=${e.p.variant === 'secondary' ? '#1e293b' : e.p.variant === 'outline' || e.p.variant === 'link' ? color(KM.P.accent, '#4f46e5') : '#ffffff'};strokeColor=${color(KM.P.accent, '#4f46e5')};fontStyle=1;`, input: () => 'rounded=1;whiteSpace=wrap;html=1;align=left;spacingLeft=10;fillColor=#ffffff;strokeColor=#94a3b8;fontColor=#64748b;', text: () => 'text;html=1;align=left;verticalAlign=top;whiteSpace=wrap;', heading: () => 'text;html=1;align=left;verticalAlign=middle;fontSize=24;fontStyle=1;', para: () => 'text;html=1;align=left;verticalAlign=top;whiteSpace=wrap;fontColor=#475569;', link: () => 'text;html=1;fontColor=#2563eb;fontStyle=4;', ellipse: () => 'ellipse;whiteSpace=wrap;html=1;', avatar: () => 'ellipse;whiteSpace=wrap;html=1;fillColor=#e2e8f0;strokeColor=#94a3b8;', image: () => 'shape=mxgraph.mockup.graphics.simpleIcon;html=1;fillColor=#f1f5f9;strokeColor=#94a3b8;', note: () => 'shape=note;whiteSpace=wrap;html=1;fillColor=#fef08a;strokeColor=#d6b656;align=left;verticalAlign=top;spacing=8;', checkbox: () => 'text;html=1;align=left;', line: () => 'line;html=1;strokeWidth=2;', arrow: () => 'shape=singleArrow;html=1;' };
const dlabel = e => { const p = e.p || {}; if (['list', 'table', 'tabs', 'webnav', 'sidebar', 'menu', 'bottomnav', 'breadcrumb', 'accordion', 'steps', 'radios'].includes(e.type)) return KM.lines(p.items).join('<br>'); if (e.type === 'checkbox' || e.type === 'radio' || e.type === 'toggle') return (p.on ? '☑ ' : '☐ ') + (p.text || ''); return p.text || p.title || p.placeholder || p.label || (e.type === 'image' ? '' : KM.comp(e.type).name()); };
/** etykieta w draw.io jest kodem HTML, więc tekst zabezpieczamy dwa razy */
const dval = s => xesc(String(s).split('<br>').map(esc).join('<br>'));
IO.toDrawio = () => {
  let id = 2; const cells = [];
  for (const sc of KM.P.screens.map(geo)) { const fb = KM.frameBox(sc); cells.push(`<mxCell id="${id++}" value="${dval(sc.name)}" style="rounded=${sc.device === 'phone' || sc.device === 'tablet' ? 1 : 0};arcSize=6;whiteSpace=wrap;html=1;fillColor=${color(sc.bg, '#ffffff')};strokeColor=#334155;verticalAlign=top;labelPosition=center;verticalLabelPosition=top;align=left;fontStyle=1;" vertex="1" parent="1"><mxGeometry x="${sc.x}" y="${sc.y}" width="${sc.w}" height="${sc.h}" as="geometry"/></mxCell>`); void fb; }
  for (const e of KM.P.els.map(geo)) { const st = (DS[e.type] || (() => `rounded=1;whiteSpace=wrap;html=1;fillColor=${color(e.p.fill, '#ffffff')};strokeColor=${color(e.p.stroke, '#94a3b8')};`))(e); cells.push(`<mxCell id="${id++}" value="${dval(dlabel(e))}" style="${st}" vertex="1" parent="1"><mxGeometry x="${e.x}" y="${e.y}" width="${e.w}" height="${e.h}" as="geometry"/></mxCell>`); }
  return `<mxfile host="CappyMockup" agent="CappyMockup – CappySoft.pl"><diagram id="km" name="${xesc(KM.P.title)}"><mxGraphModel dx="1200" dy="800" grid="1" gridSize="10" guides="1" tooltips="1" connect="1" arrows="1" fold="1" page="0" pageScale="1" math="0" shadow="0"><root><mxCell id="0"/><mxCell id="1" parent="0"/>${cells.join('')}</root></mxGraphModel></diagram></mxfile>\n`;
};

/* ============ Excalidraw ============ */
IO.toExcalidraw = () => {
  const out = []; let seed = 1000; const now = Date.now();
  const base = (type, x, y, w, h, ex = {}) => Object.assign({ id: KM.uid('x'), type, x, y, width: w, height: h, angle: 0, strokeColor: '#1e1e1e', backgroundColor: 'transparent', fillStyle: 'solid', strokeWidth: 1, strokeStyle: 'solid', roughness: 1, opacity: 100, groupIds: [], frameId: null, roundness: null, seed: seed++, version: 1, versionNonce: seed++, isDeleted: false, boundElements: null, updated: now, link: null, locked: false }, ex);
  const text = (x, y, w, h, s, size = 16, ex = {}) => base('text', x, y, w, h, Object.assign({ text: s, fontSize: size, fontFamily: 1, textAlign: 'left', verticalAlign: 'top', containerId: null, originalText: s, lineHeight: 1.25, autoResize: true }, ex));
  for (const sc of KM.P.screens) { out.push(base('rectangle', sc.x, sc.y, sc.w, sc.h, { roundness: sc.device === 'phone' ? { type: 3 } : null, strokeWidth: 2, backgroundColor: sc.bg && sc.bg !== '#ffffff' ? sc.bg : 'transparent' })); out.push(text(sc.x, sc.y - 30, sc.w, 25, sc.name, 20)); }
  for (const e of KM.P.els) {
    const lbl = String(dlabel(e)).replace(/<br>/g, '\n'); const p = e.p;
    if (['text', 'heading', 'para', 'link'].includes(e.type)) { const sz = e.type === 'heading' ? 28 : e.type === 'para' ? 14 : p.size || 16; out.push(text(e.x, e.y, e.w, e.h, lbl, sz, { strokeColor: e.type === 'link' ? '#1971c2' : '#1e1e1e' })); continue; }
    if (e.type === 'line' || e.type === 'arrow') { const xy = { h: [0, e.h / 2, e.w, e.h / 2], v: [e.w / 2, 0, e.w / 2, e.h], d1: [0, 0, e.w, e.h], d2: [0, e.h, e.w, 0] }[p.dir || 'h']; out.push(base(e.type, e.x + xy[0], e.y + xy[1], Math.abs(xy[2] - xy[0]), Math.abs(xy[3] - xy[1]), { points: [[0, 0], [xy[2] - xy[0], xy[3] - xy[1]]], lastCommittedPoint: null, startBinding: null, endBinding: null, startArrowhead: e.type === 'arrow' && p.both ? 'arrow' : null, endArrowhead: e.type === 'arrow' ? 'arrow' : null, strokeStyle: p.dashed ? 'dashed' : 'solid' })); continue; }
    const round = ['ellipse', 'avatar', 'radio', 'marker'].includes(e.type);
    const bg = e.type === 'button' && p.variant !== 'outline' && p.variant !== 'link' ? (p.variant === 'secondary' ? '#e9ecef' : '#a5d8ff') : e.type === 'note' ? '#ffec99' : e.type === 'image' ? '#f1f3f5' : p.fill || 'transparent';
    out.push(base(round ? 'ellipse' : 'rectangle', e.x, e.y, e.w, e.h, { backgroundColor: bg, roundness: ['button', 'input', 'search', 'card', 'chip', 'select', 'modal', 'alert'].includes(e.type) ? { type: 3 } : null }));
    if (e.type === 'image') { out.push(base('line', e.x, e.y, e.w, e.h, { points: [[0, 0], [e.w, e.h]], lastCommittedPoint: null, startBinding: null, endBinding: null, startArrowhead: null, endArrowhead: null, strokeColor: '#adb5bd' })); out.push(base('line', e.x + e.w, e.y, e.w, e.h, { points: [[0, 0], [-e.w, e.h]], lastCommittedPoint: null, startBinding: null, endBinding: null, startArrowhead: null, endArrowhead: null, strokeColor: '#adb5bd' })); }
    if (lbl && e.type !== 'image') { const sz = Math.max(12, Math.min(18, e.h * 0.4)); const lines = lbl.split('\n').length; out.push(text(e.x + 8, e.y + Math.max(2, (e.h - lines * sz * 1.25) / 2), Math.max(10, e.w - 16), lines * sz * 1.25, lbl, sz, { textAlign: ['button', 'chip', 'marker', 'badge', 'avatar'].includes(e.type) ? 'center' : 'left' })); }
  }
  return JSON.stringify({ type: 'excalidraw', version: 2, source: 'https://cappysoft.pl/kapimockup', elements: out, appState: { gridSize: null, viewBackgroundColor: '#ffffff' }, files: {} }, null, 1);
};

/* ============ Word i PowerPoint ============ */
IO.toDocx = async (o = {}) => {
  const blocks = [{ k: 'h1', text: KM.P.title }, { k: 'p', text: `${t('Ekranów', 'Screens')}: ${KM.P.screens.length}. ${t('Przygotowano w CappyMockup.', 'Made with CappyMockup.')}` }];
  for (const [i, sc] of scrList({ what: 'all' }).entries()) {
    if (i) blocks.push({ k: 'pb' }); blocks.push({ k: 'h2', text: `${i + 1}. ${nameOf(sc)}` });
    const c = await IO.canvas(sc, { scale: 2, mono: o.mono, frame: o.frame }); blocks.push({ k: 'img', png: await O().pngBytes(c), w: c.width / 2, h: c.height / 2 });
    if (!sc) continue; if (sc.notes) { blocks.push({ k: 'h3', text: t('Opis', 'Description') }); sc.notes.split('\n').forEach(l => blocks.push({ k: 'p', text: l })); }
    const it = interactions(sc); if (it.length) { blocks.push({ k: 'h3', text: t('Przejścia między ekranami', 'Screen transitions') }); it.forEach(x => blocks.push({ k: 'li', text: x, lvl: 0 })); }
    const notes = KM.elsOf(sc).filter(e => ['note', 'callout'].includes(e.type)); if (notes.length) { blocks.push({ k: 'h3', text: t('Uwagi na makiecie', 'Notes on the mockup') }); notes.forEach(e => blocks.push({ k: 'li', text: e.p.text, lvl: 0 })); }
  }
  return O().docx(KM.P.title, blocks);
};
IO.toPptx = async (o = {}) => {
  const slides = [];
  for (const sc of scrList({ what: 'all' })) {
    const c = await IO.canvas(sc, { scale: 2, mono: o.mono, frame: o.frame }); const bl = [];
    if (sc) { if (sc.notes) sc.notes.split('\n').filter(Boolean).forEach(l => bl.push({ text: l, lvl: 0 })); interactions(sc).forEach(x => bl.push({ text: '→ ' + x, lvl: 0 })); }
    slides.push({ title: nameOf(sc), color: o.mono ? '#000000' : KM.P.accent, image: { png: await O().pngBytes(c), w: c.width / 2, h: c.height / 2 }, bullets: bl.slice(0, 14) });
  }
  return O().pptx(KM.P.title, slides);
};

/* ============ lista formatów ============ */
IO.groups = () => ({ proj: t('Projekt', 'Project'), img: t('Obrazy', 'Images'), doc: t('Dokumenty', 'Documents'), web: t('Strona i kod', 'Web & code'), other: t('Inne programy', 'Other apps') });
IO.formats = () => {
  const nm = safeName(KM.P.title);
  const img = (ext, type, q) => async o => { const L = scrList(o); for (const [i, sc] of L.entries()) { const c = await IO.canvas(sc, o); const blob = type === 'bmp' ? O().bmp(c) : await O().blob(c, type, q ? o.quality : undefined); download(`${nm}${L.length > 1 ? '-' + safeName(nameOf(sc)) : sc ? '-' + safeName(sc.name) : ''}.${ext}`, blob); } };
  const IMG = ['what', 'scale', 'frame', 'title'];
  return [
    { id: 'kmk', grp: 'proj', icon: '🦫', name: t('Projekt CappyMockup', 'CappyMockup project'), ext: KM.EXT, run: () => KM.app.save() },
    { id: 'png', grp: 'img', icon: '🖼️', name: 'PNG', ext: '.png', opts: IMG.concat('transparent'), run: img('png', 'image/png') },
    { id: 'jpg', grp: 'img', icon: '📷', name: 'JPG', ext: '.jpg', opts: IMG.concat('quality'), run: img('jpg', 'image/jpeg', true) },
    { id: 'webp', grp: 'img', icon: '🌐', name: 'WebP', ext: '.webp', opts: IMG.concat('quality'), run: img('webp', 'image/webp', true) },
    { id: 'bmp', grp: 'img', icon: '🎨', name: 'BMP', ext: '.bmp', opts: IMG, run: img('bmp', 'bmp') },
    { id: 'svg', grp: 'img', icon: '✒️', name: t('SVG (wektor)', 'SVG (vector)'), ext: '.svg', opts: ['what', 'frame', 'title', 'transparent'], run: o => scrList(o).forEach((sc, i, a) => download(`${nm}${a.length > 1 || sc ? '-' + safeName(nameOf(sc)) : ''}.svg`, KM.screenSVG(sc, { frame: o.frame !== false, title: o.title ? nameOf(sc) : '', bg: o.transparent ? '' : '#ffffff' }), 'image/svg+xml')) },
    { id: 'pdf', grp: 'doc', icon: '📕', name: 'PDF', ext: '.pdf', opts: ['what', 'paper', 'orient', 'frame', 'title', 'mono'], run: async o => { const cs = []; for (const sc of scrList(o)) cs.push(await IO.canvas(sc, Object.assign({}, o, { scale: 2.5 }))); download(`${nm}.pdf`, await O().pdf(cs, { paper: o.paper, orient: o.orient, title: KM.P.title })); } },
    { id: 'docx', grp: 'doc', icon: '📘', name: t('Word – specyfikacja', 'Word – specification'), ext: '.docx', opts: ['frame', 'mono'], run: async o => download(`${nm}.docx`, await IO.toDocx(o)) },
    { id: 'pptx', grp: 'doc', icon: '📙', name: t('PowerPoint – pokaz ekranów', 'PowerPoint – screens'), ext: '.pptx', opts: ['frame', 'mono'], run: async o => download(`${nm}.pptx`, await IO.toPptx(o)) },
    { id: 'md', grp: 'doc', icon: '📝', name: t('Markdown – specyfikacja', 'Markdown – specification'), ext: '.md', text: IO.toMarkdown, run: () => download(`${nm}.md`, IO.toMarkdown(), 'text/markdown') },
    { id: 'proto', grp: 'web', icon: '▶️', name: t('Klikalny prototyp (HTML)', 'Clickable prototype (HTML)'), ext: '.html', run: () => download(`${nm}-prototyp.html`, IO.toPrototype(), 'text/html') },
    { id: 'code', grp: 'web', icon: '🧑‍💻', name: t('Kod HTML + CSS', 'HTML + CSS code'), ext: '.html', text: IO.toCode, run: () => download(`${nm}-kod.html`, IO.toCode(), 'text/html') },
    { id: 'drawio', grp: 'other', icon: '🔷', name: 'draw.io / diagrams.net', ext: '.drawio', text: IO.toDrawio, run: () => download(`${nm}.drawio`, IO.toDrawio(), 'application/xml') },
    { id: 'excal', grp: 'other', icon: '✏️', name: 'Excalidraw', ext: '.excalidraw', run: () => download(`${nm}.excalidraw`, IO.toExcalidraw(), 'application/json') },
  ];
};
IO.accept = [KM.EXT, '.cappymockup', '.KapiMockup', '.kapimockup', '.json', '.png', '.jpg', '.jpeg', '.gif', '.webp', '.svg', '.bmp'].join(',');

/* ============ import ============ */
IO.insertImage = async (file, at) => {
  const url = await readFileAs(file, 'url'); const img = new Image(); await new Promise(r => { img.onload = r; img.onerror = r; img.src = url; });
  const sc = KM.ed.targetScreen(); let w = img.naturalWidth || 300, h = img.naturalHeight || 200; const maxW = sc ? sc.w : 800; if (w > maxW) { h = h * maxW / w; w = maxW; }
  let x, y; if (at) { x = at.x - w / 2; y = at.y - h / 2; } else if (sc) { x = sc.x + (sc.w - w) / 2; y = sc.y + Math.max(0, (sc.h - h) / 2); } else { x = 0; y = 0; }
  const e = KM.newEl('image', x, y, w, h, { src: url, fit: 'meet', text: '' }); KM.change(() => KM.P.els.push(e)); KM.ed.select([e.id]);
  KM.ui.toast('🖼️ ' + t('Wstawiono obraz – możesz go użyć jako podkładu do odrysowania (zablokuj go: Ctrl+L).', 'Image inserted – use it as a tracing underlay (lock it: Ctrl+L).'));
};
IO.openFile = async (file, at) => {
  const n = (file.name || '').toLowerCase();
  try {
    if (/\.(png|jpe?g|gif|webp|svg|bmp)$/.test(n) || /^image\//.test(file.type)) return IO.insertImage(file, at);
    const txt = await readFileAs(file, 'text'); const J = JSON.parse(txt);
    if (J.format === KM.FORMAT) return KM.app.loadProject(J, file.name);
    throw new Error(t('Nieznany format pliku.', 'Unknown file format.'));
  } catch (e) { console.error(e); KM.ui.toast('⛔ ' + (e.message || e), 'err'); }
};

/* ============ druk ============ */
IO.print = (o = {}) => {
  const L = scrList(o); const svgs = L.map(sc => KM.screenSVG(sc, { frame: o.frame !== false, mono: o.mono, pad: 10 }));
  const paper = { a4: [210, 297], a3: [297, 420], letter: [216, 279] }[o.paper || 'a4'] || [210, 297];
  const dims = svgs.map(s => { const m = /width="([\d.]+)" height="([\d.]+)"/.exec(s); return [+m[1], +m[2]]; });
  const land = o.orient === 'landscape' || (o.orient !== 'portrait' && dims.some(([w, h]) => w > h * 1.1));
  const [PW, PH] = land ? [paper[1], paper[0]] : paper; const ink = o.mono ? '#000' : '#0f766e';
  const f = document.createElement('iframe'); f.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0'; document.body.appendChild(f);
  const d = f.contentDocument; d.open();
  d.write(`<!DOCTYPE html><html><head><meta charset="utf-8"><title>${esc(KM.P.title)}</title><style>@page{size:${PW}mm ${PH}mm;margin:10mm}html,body{margin:0}body{font-family:"Segoe UI",Arial,sans-serif;color:#000}section{width:${PW - 20}mm;height:${PH - 20}mm;display:flex;flex-direction:column;break-after:page;page-break-after:always;overflow:hidden}section:last-child{break-after:auto;page-break-after:auto}h2{font-size:13pt;margin:0 0 2mm;color:${ink}}.d{flex:1;display:flex;align-items:center;justify-content:center;min-height:0}.d svg{max-width:100%;max-height:100%;width:auto;height:auto}.n{font-size:9.5pt;margin:2mm 0 0;white-space:pre-wrap}.n li{margin:0}footer{font-size:7.5pt;color:#64748b;text-align:right}</style></head><body>${L.map((sc, i) => `<section>${o.title !== false ? `<h2>${esc(KM.P.title)}${sc ? ' – ' + esc(sc.name) : ''}</h2>` : ''}<div class="d">${svgs[i]}</div>${o.notes && sc && (sc.notes || interactions(sc).length) ? `<div class="n">${sc.notes ? esc(sc.notes) : ''}${interactions(sc).length ? `<ul>${interactions(sc).map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}</div>` : ''}<footer>CappyMockup · © 2026 CappySoft.pl</footer></section>`).join('')}</body></html>`);
  d.close(); setTimeout(() => { f.contentWindow.focus(); f.contentWindow.print(); setTimeout(() => f.remove(), 3000); }, 400);
};
IO.copyImage = async () => { try { const c = await IO.canvas(KM.ed.targetScreen(), { scale: 2 }); const blob = await O().blob(c, 'image/png'); await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]); KM.ui.toast('📋 ' + t('Obraz ekranu skopiowany', 'Screen image copied')); } catch (e) { KM.ui.toast('⛔ ' + t('Przeglądarka nie pozwoliła skopiować obrazu.', 'The browser did not allow copying the image.'), 'err'); } };
})();
