"""Testy CappyMockup w prawdziwej przeglądarce (Playwright + Chromium).
Użycie: python3 tools/test.py [--out katalog]
Sprawdza: wszystkie elementy w każdym stylu, przykłady, mysz (dodawanie z palety, przesuwanie, zmiana rozmiaru,
zaznaczanie ramką, kopiowanie z Alt), edycję tekstu, ekrany, prototyp (przejścia), schowek, grupy, druk czarno-biały,
wszystkie eksporty i ponowne otwarcie projektu."""
import sys, os, json, threading, http.server, functools, socketserver, zipfile, re, shutil, subprocess, shlex
from xml.dom import minidom
from playwright.sync_api import sync_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = sys.argv[sys.argv.index('--out') + 1] if '--out' in sys.argv else '/tmp/kmk-test'
os.makedirs(OUT, exist_ok=True)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
class S(socketserver.TCPServer): allow_reuse_address = True
srv = S(('127.0.0.1', 0), functools.partial(Q, directory=ROOT)); PORT = srv.server_address[1]
threading.Thread(target=srv.serve_forever, daemon=True).start()
fails, errs = [], []
def ok(cond, msg):
    print(('  ✓ ' if cond else '  ✗ ') + msg)
    if not cond: fails.append(msg)

with sync_playwright() as p:
    b = p.chromium.launch()
    ctx = b.new_context(viewport={'width': 1440, 'height': 900}, accept_downloads=True)
    pg = ctx.new_page()
    pg.on('pageerror', lambda e: errs.append(str(e) + ' @ ' + (e.stack or '')[:300]))
    pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
    pg.goto(f'http://127.0.0.1:{PORT}/index.html?nostart=1&lang=pl'); pg.wait_for_timeout(400)
    pg.evaluate('window.showSaveFilePicker = undefined; window.showOpenFilePicker = undefined;')
    E = lambda js: pg.evaluate('async () => { ' + js + ' }')
    wait = lambda ms=60: pg.wait_for_timeout(ms)

    print('1. Elementy i przykłady')
    r = E("""const bad = []; for (const st of ['sketch', 'clean', 'color', 'mono']) for (const [k, c] of Object.entries(KM.C)) { const e = KM.newEl(k, 0, 0); let s = ''; try { s = c.draw(e, KM.style(st, '#4f46e5', e.id), e.id); } catch (err) { bad.push(st + ':' + k + ':' + err.message); continue; } if (/NaN|undefined|Infinity/.test(s) || !s) bad.push(st + ':' + k); } return [Object.keys(KM.C).length, bad];""")
    ok(r[0] >= 45 and not r[1], f'{r[0]} elementów × 4 style rysuje się poprawnie {r[1][:5]}')
    r = E("""const out = []; for (const tp of KM.TEMPLATES) { KM.app.newProject(tp); const svg = KM.screenSVG(null, {}); out.push([tp.id, KM.P.screens.length, KM.P.els.length, /NaN|undefined/.test(svg)]); } return out;""")
    ok(all(not x[3] for x in r), 'przykłady bez błędów: ' + ', '.join(f'{x[0]}({x[1]} ekr., {x[2]} el.)' for x in r))
    r = E("""const o = []; for (const tp of KM.TEMPLATES) { KM.app.newProject(tp); for (const e of KM.P.els) { const sc = KM.screenOf(e); if (sc && (e.x < sc.x - 1 || e.y < sc.y - 1 || e.x + e.w > sc.x + sc.w + 1 || e.y + e.h > sc.y + sc.h + 1)) o.push(tp.id + ':' + e.type); } } return o;""")
    ok(not r, f'elementy przykładów mieszczą się w ekranach {r[:6]}')

    print('2. Dodawanie z palety (klik i przeciąganie), przesuwanie, rozmiar')
    E("KM.app.newProject(null, 'phone'); await new Promise(r => setTimeout(r, 120));")
    n0 = E("return KM.P.els.length;")
    pg.click('.pal-it[data-type="button"]'); wait()
    r = E("const e = KM.ed.sel1(); return [KM.P.els.length, e && e.type, e && !!KM.screenOf(e)];"); ok(r == [n0 + 1, 'button', True], f'kliknięcie w palecie dodaje przycisk na ekran {r}')
    it = pg.locator('.pal-it[data-type="input"]').bounding_box(); sc = E("const s = KM.P.screens[0]; const a = KM.ed.toScreen(s.x + 195, s.y + 500); return [a.x, a.y];")
    pg.mouse.move(it['x'] + 30, it['y'] + 20); pg.mouse.down(); pg.mouse.move(it['x'] + 120, it['y'] + 60, steps=4); pg.mouse.move(sc[0], sc[1], steps=10); pg.mouse.up(); wait()
    r = E("const e = KM.ed.sel1(); const s = KM.P.screens[0]; return [e.type, Math.round(e.x + e.w / 2 - s.x), Math.round(e.y + e.h / 2 - s.y)];")
    ok(r[0] == 'input' and abs(r[1] - 195) < 12 and abs(r[2] - 500) < 12, f'przeciągnięcie z palety upuszcza element w miejscu kursora {r}')
    pg.click('.pal-it[data-type="bottomnav"]'); wait()
    r = E("const e = KM.ed.sel1(); const s = KM.P.screens[0]; return [e.x - s.x, e.w, s.y + s.h - (e.y + e.h)];"); ok(r[0] == 0 and r[1] == 390 and r[2] == 24, f'dolne menu dokuje się na dole ekranu (nad paskiem Home) {r}')
    E("KM.ed.select([KM.P.els.find(e => e.type === 'input').id]);")
    a = E("const e = KM.ed.sel1(); const p = KM.ed.toScreen(e.x + e.w / 2, e.y + e.h / 2); return [p.x, p.y, e.x, e.y];")
    pg.mouse.move(a[0], a[1]); pg.mouse.down(); pg.mouse.move(a[0] + 40, a[1] - 60, steps=8); pg.mouse.up(); wait()
    r = E("const e = KM.ed.sel1(); return [e.x, e.y];"); z = E("return KM.ed.view().z;")
    ok(abs((r[0] - a[2]) - 40 / z) < 10 and r[0] % 8 == 0 or abs((r[0] - a[2]) - 40 / z) < 10, f'przesuwanie myszą (z przyciąganiem) {a[2:]} → {r}')
    h = pg.locator('.ov-h[data-h="se"]').bounding_box(); w0 = E("return KM.ed.sel1().w;")
    pg.mouse.move(h['x'] + 4, h['y'] + 4); pg.mouse.down(); pg.mouse.move(h['x'] + 4 - 50, h['y'] + 30, steps=6); pg.mouse.up(); wait()
    r = E("return [KM.ed.sel1().w, KM.ed.sel1().h];"); ok(r[0] < w0 - 30, f'zmiana rozmiaru uchwytem {w0} → {r}')
    pg.keyboard.press('Control+z'); r = E("return KM.ed.sel1() ? KM.ed.sel1().w : KM.el(KM.P.els.find(e => e.type === 'input').id).w;"); ok(r == w0, 'Ctrl+Z cofa zmianę rozmiaru')
    a = E("const e = KM.P.els.find(x => x.type === 'input'); const p = KM.ed.toScreen(e.x + e.w / 2, e.y + e.h / 2); return [p.x, p.y];"); n1 = E("return KM.P.els.length;")
    pg.keyboard.down('Alt'); pg.mouse.move(a[0], a[1]); pg.mouse.down(); pg.mouse.move(a[0], a[1] + 70, steps=6); pg.mouse.up(); pg.keyboard.up('Alt'); wait()
    r = E("return KM.P.els.filter(x => x.type === 'input').length;"); ok(r == 2 and E("return KM.P.els.length;") == n1 + 1, 'Alt + przeciąganie kopiuje element')
    s0 = E("const s = KM.P.screens[0]; const a = KM.ed.toScreen(s.x + 10, s.y + 300), b = KM.ed.toScreen(s.x + 380, s.y + 640); return [a.x, a.y, b.x, b.y];")
    pg.mouse.move(s0[0], s0[1]); pg.mouse.down(); pg.mouse.move(s0[2], s0[3], steps=8); pg.mouse.up(); wait()
    r = E("return KM.ed.selEls().map(e => e.type).sort();"); ok(r.count('input') == 2, f'zaznaczanie ramką {r}')
    E("KM.ed.align('l');"); r = E("return [...new Set(KM.ed.selEls().map(e => e.x))].length;"); ok(r == 1, 'wyrównanie do lewej')

    print('3. Edycja tekstu, właściwości, klawiatura')
    E("KM.ed.select([KM.P.els.find(e => e.type === 'button').id]);")
    a = E("const e = KM.ed.sel1(); const p = KM.ed.toScreen(e.x + e.w / 2, e.y + e.h / 2); return [p.x, p.y];")
    pg.mouse.dblclick(a[0], a[1]); wait(); pg.keyboard.press('Control+a'); pg.keyboard.type('Zaloguj'); pg.keyboard.press('Enter'); wait()
    r = E("return KM.ed.sel1().p.text;"); ok(r == 'Zaloguj', f'dwuklik edytuje tekst przycisku ({r})')
    pg.click('#insp [data-pk="variant"][data-pv="outline"]'); r = E("return KM.ed.sel1().p.variant;"); ok(r == 'outline', 'rodzaj przycisku z panelu')
    pg.click('#insp [data-ck="p"][data-cv="#dc2626"]'); r = E("return KM.ed.sel1().p.color;"); ok(r == '#dc2626', f'kolor z próbki ({r})')
    pg.click('#insp [data-ck="p"][data-cv=""]'); r = E("return KM.ed.sel1().p.color === undefined;"); ok(r, 'kolor „auto” usuwa ustawienie')
    pg.fill('#insp [data-g="w"]', '200'); r = E("return KM.ed.sel1().w;"); ok(r == 200, 'szerokość wpisana w panelu')
    x0 = E("return KM.ed.sel1().x;"); pg.locator('#stage').focus(); pg.keyboard.press('Shift+ArrowRight'); r = E("return KM.ed.sel1().x - " + str(x0) + ";"); ok(r == 10, 'Shift+strzałka przesuwa o 10 px')
    pg.keyboard.press('Control+d'); r = E("return KM.P.els.filter(e => e.type === 'button').length;"); ok(r == 2, 'Ctrl+D duplikuje')
    pg.keyboard.press('Delete'); r = E("return KM.P.els.filter(e => e.type === 'button').length;"); ok(r == 1, 'Delete usuwa')

    print('4. Ekrany i prototyp')
    E("KM.ed.addScreen('phone', 'Drugi');"); r = E("return KM.P.screens.length;"); ok(r == 2, 'nowy ekran')
    E("const b = KM.P.els.find(e => e.type === 'button'); KM.ed.select([b.id]);"); pg.select_option('#insp [data-link]', E("return KM.P.screens[1].id;"))
    r = E("return KM.P.els.find(e => e.type === 'button').link === KM.P.screens[1].id;"); ok(r, 'przycisk połączony z drugim ekranem')
    E("const s = KM.P.screens[1]; KM.P.els.push(KM.newEl('icon', s.x + 14, s.y + 44, 24, 24, { icon: 'back' })); KM.P.els.at(-1).link = '@back'; KM.render();")
    lb = E("const s = KM.P.screens[1]; const fb = KM.frameBox(s); const p = KM.ed.toScreen(fb.x + 20, fb.y - 14); return [p.x, p.y, s.x, KM.elsOf(s).length];")
    pg.mouse.move(lb[0], lb[1]); pg.mouse.down(); pg.mouse.move(lb[0] + 100, lb[1] + 20, steps=8); pg.mouse.up(); wait()
    r = E("const s = KM.P.screens[1]; return [s.x, KM.elsOf(s).length];"); ok(r[0] != lb[2] and r[1] == lb[3], f'przesunięcie ekranu za nazwę przenosi jego elementy {lb[2:]} → {r}')
    pg.click('#prevBtn'); wait(250)
    r = E("return [KM.ui.previewing, document.querySelectorAll('#preview .hot').length];"); ok(r[0] and r[1] >= 1, f'podgląd prototypu z obszarami klikalnymi {r}')
    pg.click('#preview .hot'); wait(150); r = E("return document.querySelector('#preview .pv-sel').value === KM.P.screens[1].id;"); ok(r, 'kliknięcie przycisku przechodzi do drugiego ekranu')
    pg.click('#preview .hot[data-go="@back"]'); wait(150); r = E("return document.querySelector('#preview .pv-sel').value === KM.P.screens[0].id;"); ok(r, 'przycisk wstecz wraca')
    xb = pg.locator('#preview .pv-x').bounding_box(); bk = pg.locator('#preview .pv-hint').bounding_box(); ok(xb['x'] - (bk['x'] + bk['width']) >= 30, 'przycisk ✕ podglądu odsunięty od reszty')
    pg.keyboard.press('Escape'); r = E("return KM.ui.previewing;"); ok(r is False, 'Esc zamyka podgląd')

    print('4b. Akcje, podświetlenie i własny CSS')
    E("window.__keep = JSON.stringify(KM.P); KM.app.newProject(KM.template('dashboard')); await new Promise(r => setTimeout(r, 120));")
    r = E("return [KM.P.els.some(e => e.type === 'date'), KM.P.els.filter(e => e.act).map(e => e.act.k).sort().join(',')];"); ok(r[0] and 'toggle' in r[1] and 'msg' in r[1], f'dashboard: wybór daty i akcje {r}')
    E("KM.ui.preview(); await new Promise(r => setTimeout(r, 200));")
    r = E("return [document.querySelectorAll('#preview .hot').length, !!document.querySelector('#preview style').textContent.match(/:hover\\{[^}]*box-shadow/)];"); ok(r[0] >= 6 and r[1], f'podgląd: elementy klikalne z efektem :hover {r}')
    bell = E("return KM.P.els.find(e => e.act && e.act.k === 'toggle').id;"); menu = E("return KM.P.els.find(e => e.startHidden).id;")
    ok(not E(f"return !!document.getElementById('h_{menu}');"), 'menu powiadomień ukryte na starcie')
    pg.click(f'#h_{bell}'); wait(120); ok(E(f"return !!document.getElementById('h_{menu}');"), 'kliknięcie dzwonka pokazuje menu')
    pg.click(f'#h_{bell}'); wait(120); ok(not E(f"return !!document.getElementById('h_{menu}');"), 'drugie kliknięcie chowa menu')
    av = E("return KM.P.els.find(e => e.act && e.act.k === 'msg' && e.type === 'avatar').id;"); pg.click(f'#h_{av}'); wait(100); r = E("return document.querySelector('#preview .pv-msg').textContent;"); ok('Anna' in r, f'komunikat po kliknięciu ({r})')
    pg.keyboard.press('Escape')
    E(f"KM.ed.select(['{av}']); await new Promise(r => setTimeout(r, 50));"); pg.locator('.css-box summary').click() if not E("return document.querySelector('.css-box').open;") else None
    pg.fill('#insp [data-css="hover"]', 'transform: rotate(-3deg);'); r = E(f"return [KM.el('{av}').hover, KM.fxCSS(KM.el('{av}')).hover];"); ok('rotate' in r[0] and 'rotate' in r[1], 'własny CSS :hover zapisany i użyty')
    n0 = E("return KM.P.screens.length;"); pg.select_option('#insp [data-link]', '@new'); r = E(f"return [KM.P.screens.length, !!KM.scr(KM.el('{av}').link)];"); ok(r == [n0 + 1, True], f'akcja „nowy ekran” tworzy i łączy ekran {r}')
    C2 = E("return KM.io.toCode();"); ok(f'#el_{av}:hover' in C2 and 'rotate(-3deg)' in C2 and 'function toggle' in C2, 'kod HTML+CSS: efekty, własny CSS i akcje')
    P2 = E("return KM.io.toPrototype();"); ok('data-act="toggle"' in P2 and 'data-act="msg"' in P2 and ':hover{' in P2, 'prototyp HTML: akcje i efekty')
    E("KM.app.loadProject(JSON.parse(window.__keep), 'x.CappyMockup'); await new Promise(r => setTimeout(r, 80));")
    print('5. Schowek, grupy, warstwy, blokada')
    E("KM.ed.select([KM.P.els.find(e => e.type === 'input').id]); KM.ed.copy(); KM.ed.curScr = KM.P.screens[1].id; KM.ed.paste();")
    r = E("return KM.elsOf(KM.P.screens[1]).some(e => e.type === 'input');"); ok(r, 'wklejenie na inny ekran w tym samym miejscu')
    E("const s = KM.P.screens[0]; KM.ed.sel = new Set(KM.elsOf(s).slice(0, 2).map(e => e.id)); KM.ed.group();")
    r = E("const g = KM.P.els.filter(e => e.group); KM.ed.select([g[0].id]); return [g.length, KM.ed.sel.size];"); ok(r == [2, 2], f'grupa zaznacza się razem {r}')
    E("KM.ed.lock();"); r = E("return KM.ed.selEls().every(e => e.locked);"); ok(r, 'blokada elementów')
    E("KM.ed.lock(); KM.ed.order('back');"); r = E("return KM.ed.sel.has(KM.P.els[0].id);"); ok(r, 'na spód (kolejność warstw)')

    print('6. Druk oszczędzający tusz')
    r = E("""const out = {}; for (const tp of KM.TEMPLATES) { KM.app.newProject(tp); const svg = KM.screenSVG(null, { mono: true }); const cols = new Set([...svg.matchAll(/(?:fill|stroke)="(#[0-9a-fA-F]{3,6})"/g)].map(x => x[1].toLowerCase())); out[tp.id] = [...cols].filter(c => !/^#(0{3}|0{6}|f{3}|f{6}|555555|555|dddddd|999999|222222)$/.test(c)).join(','); } return out;""")
    ok(all(v == '' for v in r.values()), f'tylko czerń, biel i szarości: {r}')
    E("KM.ui.printDlg(); document.querySelector('[data-o=\"mono\"][data-v=\"true\"]').click();"); r = E("const s = document.querySelector('.modal .thumb').innerHTML; return !/#7c3aed/i.test(s) && /#000000/.test(s);"); ok(r, 'podgląd druku pokazuje wersję czarno-białą'); E("KM.ui.closeModal(); KM.prefs.printOpts = null;")

    print('7. Eksporty')
    E("KM.app.newProject(KM.template('mobile')); await new Promise(r => setTimeout(r, 100));")
    ids = E("return KM.io.formats().map(f => f.id);"); files = {}
    for i, fid in enumerate(ids):
        if i and i % 6 == 0: pg.reload(); wait(300); pg.evaluate('window.showSaveFilePicker = undefined;')
        what = 'all' if fid in ('pdf',) else 'cur'
        with pg.expect_download(timeout=30000) as dl:
            E(f"const f = KM.io.formats().find(x => x.id === '{fid}'); await f.run({{ what: '{what}', scale: 1, quality: .9, paper: 'a4', orient: 'auto', frame: true, title: true, mono: false }});")
        d = dl.value; path = os.path.join(OUT, d.suggested_filename); d.save_as(path); files[fid] = path
    for fid, path in files.items(): ok(os.path.getsize(path) > 200, f'{fid}: {os.path.basename(path)} ({os.path.getsize(path)} B)')
    from pypdf import PdfReader
    ok(len(PdfReader(files['pdf']).pages) == 3, 'PDF: 3 strony (3 ekrany)')
    import docx
    dd = docx.Document(files['docx']); txt = '\n'.join(p.text for p in dd.paragraphs); ok('Logowanie' in txt and '→' in txt and len(dd.inline_shapes) == 3, f'DOCX: specyfikacja, przejścia i {len(dd.inline_shapes)} obrazy')
    import pptx
    pr = pptx.Presentation(files['pptx']); ok(len(pr.slides) == 3, f'PPTX: {len(pr.slides)} slajdy')
    minidom.parse(files['drawio']); ok(True, 'draw.io: poprawny XML')
    J = json.load(open(files['excal'])); ok(J['type'] == 'excalidraw' and len(J['elements']) > 40, f'Excalidraw: {len(J["elements"])} elementów')
    H = open(files['proto'], encoding='utf-8').read(); ok(H.count('class="hot"') >= 3 and 'data-go="@back"' in H, 'prototyp HTML: obszary klikalne i powrót')
    C = open(files['code'], encoding='utf-8').read(); ok('<button class="btn primary"' in C and '<input type="password"' in C and 'class="bottomnav"' in C, 'kod HTML + CSS: prawdziwe znaczniki')
    md = open(files['md'], encoding='utf-8').read(); ok('## ▶ Logowanie' in md and '→' in md, 'Markdown: specyfikacja z przejściami')
    pg.goto(f'file://{files["proto"]}'); wait(200)
    pg.locator('section.on .hot[data-go]').first.click(); wait(150); r = pg.evaluate("document.querySelector('section.on').dataset.name"); ok(r == 'Start', f'wyeksportowany prototyp przechodzi między ekranami ({r})')
    pg.goto(f'file://{files["code"]}'); wait(200); r = pg.evaluate("[document.querySelectorAll('section.screen').length, document.querySelector('section.on').dataset.name]"); ok(r == [3, 'Logowanie'], f'wyeksportowany kod HTML działa {r}')
    pg.goto(f'http://127.0.0.1:{PORT}/index.html?nostart=1&lang=pl'); wait(300)

    print('8. Otwieranie projektu i wstawianie obrazu')
    with open(files['kmk'], 'rb') as fh: data = list(fh.read())
    r = E(f"KM.app.newProject(null, 'browser'); const f = new File([new Uint8Array({json.dumps(data)})], 'x.CappyMockup'); await KM.io.openFile(f); return [KM.P.screens.length, KM.P.els.length, KM.P.els.filter(e => e.link).length];")
    ok(r[0] == 3 and r[1] > 30 and r[2] == 3, f'ponowne otwarcie .CappyMockup {r}')
    with open(files['png'], 'rb') as fh: data = list(fh.read())
    r = E(f"const n = KM.P.els.length; const f = new File([new Uint8Array({json.dumps(data)})], 'ekran.png', {{ type: 'image/png' }}); await KM.io.openFile(f); return [KM.P.els.length - n, KM.P.els.at(-1).type, /^data:image\\/png/.test(KM.P.els.at(-1).p.src)];")
    ok(r == [1, 'image', True], f'wstawienie obrazu z pliku {r}')

    print('9. LibreOffice')
    so = shutil.which('soffice') or shutil.which('libreoffice')
    if so:
        for k in ('docx', 'pptx'):
            od = os.path.join(OUT, 'lo-' + k); os.makedirs(od, exist_ok=True)
            subprocess.run(f'{shlex.quote(so)} --headless --convert-to pdf --outdir {shlex.quote(od)} {shlex.quote(files[k])}', shell=True, capture_output=True, timeout=180)
            ok(any(f.endswith('.pdf') for f in os.listdir(od)), f'LibreOffice otwiera {k}')
    else: print('  – brak LibreOffice, pomijam')

    print('10. Angielski, ciemny interfejs, ekran startowy, zakładki')
    E("KM.app.setLang('en');"); r = E("return document.querySelector('[data-menu=file]').textContent;"); ok(r == 'File', 'interfejs po angielsku')
    E("KM.app.theme();"); ok(E("return document.body.classList.contains('dark');"), 'ciemny interfejs'); E("KM.app.theme(); KM.app.setLang('pl');")
    E("KM.ui.start();"); r = E("return [document.querySelectorAll('.st-card').length, document.querySelectorAll('.st-dev').length];"); ok(r == [len(E("return KM.TEMPLATES;")), 6], f'ekran startowy {r}'); E("KM.ui.closeModal();")
    for tab in ('scr', 'lay', 'pal'): pg.click(f'[data-ltab="{tab}"]'); wait(30)
    ok(True, 'zakładki lewego panelu')
    b.close()

errs = [e for e in errs if 'favicon' not in e]
ok(not errs, 'brak błędów w konsoli' + (': ' + '; '.join(errs[:5]) if errs else ''))
print('\nWynik:', 'OK' if not fails else f'BŁĘDY ({len(fails)})')
sys.exit(1 if fails else 0)
