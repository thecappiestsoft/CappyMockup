/* CappyMockup · gotowe przykłady makiet */
'use strict';
(function () {
const { t } = KM;
function mk(title, style, accent) {
  const P = KM.newProject(); P.title = title; P.style = style; P.accent = accent; let X = 0;
  const scr = (name, dev, o = {}) => {
    const s = KM.newScreen(name, dev, 0, 0); Object.assign(s, o); const pad = KM.framePad(s); s.x = X + pad[3]; s.y = pad[0]; X = KM.frameBox(s).x + KM.frameBox(s).w + 140; P.screens.push(s);
    const add = (type, x, y, w, h, p, ex) => { const e = KM.newEl(type, s.x + x, s.y + y, w, h, p); Object.assign(e, ex || {}); P.els.push(e); return e; };
    return { s, add };
  };
  const free = (type, x, y, w, h, p) => { const e = KM.newEl(type, x, y, w, h, p); P.els.push(e); return e; };
  return { P, scr, free };
}
const phoneTop = (add, light) => { add('statusbar', 0, 0, 390, 28, { dark: !light }); };

KM.TEMPLATES = [
  { id: 'mobile', icon: '📱', name: () => t('Aplikacja mobilna (3 ekrany, klikalna)', 'Mobile app (3 screens, clickable)'), make() {
    const { P, scr, free } = mk(t('Aplikacja „Koło zainteresowań”', '“School Clubs” app'), 'color', '#7c3aed');
    const A = scr(t('Logowanie', 'Log in'), 'phone'); const B = scr(t('Start', 'Home'), 'phone'); const C = scr(t('Profil', 'Profile'), 'phone');
    let a = A.add; phoneTop(a, true);
    a('image', 135, 96, 120, 120, { r: 60 }); a('heading', 32, 240, 326, 40, { text: t('Witaj!', 'Welcome!'), align: 'middle' }); a('para', 32, 286, 326, 24, { text: t('Zaloguj się, aby zobaczyć swoje koła', 'Log in to see your clubs'), align: 'middle', size: 15, color: '#64748b' });
    a('input', 32, 336, 326, 64, { label: 'E-mail', icon: 'mail', placeholder: 'ola@szkola.pl' }); a('input', 32, 414, 326, 64, { label: t('Hasło', 'Password'), icon: 'lock', kind: 'password', text: 'tajne123' });
    a('checkbox', 32, 494, 180, 24, { text: t('Zapamiętaj mnie', 'Remember me') }); a('link', 214, 494, 144, 24, { text: t('Nie pamiętasz hasła?', 'Forgot password?'), align: 'end', size: 13.5 }, { act: { k: 'msg', v: t('Wysłaliśmy link do zmiany hasła 📧', 'We sent you a reset link 📧') }, fx: 'bright' });
    a('button', 32, 548, 326, 50, { text: t('Zaloguj się', 'Log in') }, { link: B.s.id }); a('text', 32, 616, 326, 20, { text: t('lub', 'or'), align: 'middle', size: 14, color: '#94a3b8' }); a('button', 32, 646, 326, 50, { text: t('Załóż konto', 'Sign up'), variant: 'outline' }); a('homebar', 0, 818, 390, 24);
    let b = B.add; phoneTop(b, false); b('navbar', 0, 28, 390, 60, { text: t('Cześć, Ola! 👋', 'Hi, Olivia! 👋'), left: 'menu', right: '' }); b('icon', 290, 46, 24, 24, { icon: 'bell', color: '#ffffff' }); b('avatar', 334, 40, 40, 40, { text: 'OK' }, { link: C.s.id });
    b('search', 16, 104, 358, 42, { placeholder: t('Szukaj kół i wydarzeń…', 'Search clubs and events…') }); b('tabs', 16, 160, 358, 38, { items: t('Wszystko\nSport\nMuzyka\nGry', 'All\nSport\nMusic\nGames'), pills: true });
    b('card', 16, 214, 358, 268, { title: t('Turniej szachowy', 'Chess tournament'), text: t('Piątek, 14:00 · sala 12. Zapisy do czwartku.', 'Friday 2 pm · room 12. Sign up by Thursday.'), button: t('Zapisz się', 'Sign up') });
    b('text', 16, 498, 200, 24, { text: t('Twoje koła', 'Your clubs'), bold: true, size: 17 }); b('list', 0, 526, 390, 216, { items: t('Robotyka | czwartki, 15:00\nChór | poniedziałki, 14:30\nKoło fotograficzne | środy, 15:15', 'Robotics | Thursdays, 3 pm\nChoir | Mondays, 2:30 pm\nPhotography | Wednesdays, 3:15 pm'), lead: 'avatar', chevron: true });
    b('bottomnav', 0, 754, 390, 66, { sel: 1 }); b('homebar', 0, 818, 390, 24);
    let c = C.add; phoneTop(c, true); c('navbar', 0, 28, 390, 56, { text: t('Profil', 'Profile'), left: '', right: 'settings', center: true, filled: false }); c('icon', 14, 44, 24, 24, { icon: 'back' }, { link: '@back' });
    c('avatar', 145, 104, 100, 100, { text: 'OK', online: true }); c('heading', 20, 214, 350, 36, { text: 'Ola Kowalska', level: 2, align: 'middle' }); c('para', 20, 252, 350, 22, { text: t('Klasa 2a · 3 koła', 'Class 2a · 3 clubs'), align: 'middle', size: 14, color: '#64748b' });
    [[t('12\nprojektów', '12\nprojects')], [t('5\nodznak', '5\nbadges')], [t('98%\nobecności', '98%\nattendance')]].forEach(([s], i) => c('rect', 20 + i * 120, 294, 110, 70, { text: s, fill: '#f5f3ff', stroke: '#ddd6fe', r: 14 }));
    c('list', 0, 384, 390, 220, { items: t('settings Ustawienia\nbell Powiadomienia\nlock Prywatność\nlogout Wyloguj się', 'settings Settings\nbell Notifications\nlock Privacy\nlogout Log out'), lead: 'icon', chevron: true }); c('toggle', 20, 620, 350, 32, { text: t('Tryb ciemny', 'Dark mode'), on: false, right: true });
    c('bottomnav', 0, 754, 390, 66, { sel: 4 }); c('homebar', 0, 818, 390, 24);
    free('note', -240, 420, 190, 150, { text: t('Kliknij ▶ Podgląd i przycisk „Zaloguj się”, aby przejść dalej. Awatar na ekranie Start otwiera profil.', 'Click ▶ Preview and the “Log in” button to continue. The avatar on Home opens the profile.') });
    P.start = A.s.id; return P; } },
  { id: 'shop', icon: '🛒', name: () => t('Sklep internetowy – produkt', 'Online shop – product page'), make() {
    const { P, scr } = mk(t('Sklep „KapiPlecaki”', '“KapiBags” shop'), 'clean', '#4f46e5');
    const { add: a } = scr(t('Strona produktu', 'Product page'), 'browser', { url: 'https://kapiplecaki.pl/plecak-kapibara' });
    a('webnav', 0, 0, 1280, 64, { text: 'KapiPlecaki', items: t('Plecaki\nTorby\nPromocje\nKontakt', 'Backpacks\nBags\nSale\nContact'), sel: 1, button: t('Koszyk (2)', 'Cart (2)') });
    a('breadcrumb', 40, 84, 400, 24, { items: t('Start\nPlecaki\nPlecak „Kapibara”', 'Home\nBackpacks\n“Capybara” backpack') });
    a('carousel', 40, 124, 560, 400, { count: 4 }); for (let i = 0; i < 4; i++) a('image', 40 + i * 144, 540, 128, 92, {});
    a('heading', 640, 124, 600, 44, { text: t('Plecak szkolny „Kapibara”', '“Capybara” school backpack'), level: 1 }); a('rating', 640, 178, 130, 24, { value: 4 }); a('link', 782, 178, 140, 24, { text: t('128 opinii', '128 reviews'), size: 14 });
    a('heading', 640, 216, 300, 40, { text: '149,99 zł', level: 2, color: '#4f46e5' }); a('para', 640, 266, 560, 64, { text: t('Wygodny plecak 25 l z kieszenią na laptopa, odblaskami i uśmiechniętą kapibarą. Wodoodporny materiał.', 'A comfy 25 l backpack with a laptop pocket, reflectors and a smiling capybara. Waterproof fabric.'), size: 15 });
    a('text', 640, 344, 80, 24, { text: t('Kolor:', 'Colour:'), bold: true, size: 15 }); [t('brązowy', 'brown'), t('zielony', 'green'), t('granatowy', 'navy')].forEach((s, i) => a('chip', 640 + i * 116, 374, 106, 32, { text: s, x: false, on: i === 0 }));
    a('select', 640, 424, 240, 64, { label: t('Rozmiar', 'Size'), text: 'M (25 l)' }); a('text', 900, 424, 140, 20, { text: t('Ilość', 'Quantity'), bold: true, size: 13 }); a('stepper', 900, 448, 130, 40, { value: 1 });
    a('button', 640, 512, 300, 54, { text: t('Dodaj do koszyka', 'Add to cart'), icon: 'cart' }); a('button', 956, 512, 220, 54, { text: t('Do ulubionych', 'Wishlist'), variant: 'outline', icon: 'heart' });
    a('alert', 640, 584, 536, 52, { text: t('Darmowa dostawa od 100 zł · wysyłka w 24 h', 'Free delivery over 100 zł · ships in 24 h'), kind: 'info' });
    a('tabs', 40, 664, 1200, 44, { items: t('Opis\nSpecyfikacja\nOpinie (128)', 'Description\nSpecification\nReviews (128)'), sel: 1 }); a('para', 40, 724, 1200, 50, { size: 15 });
    return P; } },
  { id: 'dashboard', icon: '📊', name: () => t('Panel nauczyciela (dashboard)', 'Teacher dashboard'), make() {
    const { P, scr } = mk(t('Dziennik – panel', 'Gradebook – dashboard'), 'color', '#0284c7');
    const { add: a } = scr(t('Panel', 'Dashboard'), 'browser', { url: 'https://dziennik.szkola.pl/panel', bg: '#f8fafc' });
    a('sidebar', 0, 0, 240, 800, { text: '📘 ' + t('Dziennik', 'Gradebook'), dark: true }); a('search', 272, 20, 340, 42, { placeholder: t('Szukaj ucznia…', 'Find a student…') });
    const today = (() => { const d = new Date(); return `${String(d.getDate()).padStart(2, '0')}.${String(d.getMonth() + 1).padStart(2, '0')}.${d.getFullYear()}`; })();
    a('date', 630, 20, 200, 42, { text: today }); a('select', 846, 20, 150, 42, { text: t('Klasa 2a', 'Class 2a') });
    const notif = a('menu', 950, 70, 300, 168, { items: t('bell Nowa ocena: Anna – 5\nchat Wiadomość od rodzica\ncalendar Zebranie jutro 17:00\n-\nlist Pokaż wszystkie', 'bell New grade: Anna – 5\nchat Message from a parent\ncalendar Meeting tomorrow 5 pm\n-\nlist Show all') }, { startHidden: true });
    a('icon', 1156, 29, 24, 24, { icon: 'bell' }, { act: { k: 'toggle', v: notif.id }, fx: 'zoom' }); a('badge', 1170, 22, 20, 18, { text: '3' });
    a('avatar', 1206, 18, 46, 46, { text: 'AN' }, { act: { k: 'msg', v: t('Zalogowano jako Anna Nowak', 'Signed in as Anna Nowak') }, fx: 'lift' });
    a('heading', 272, 84, 700, 40, { text: t('Dzień dobry, Pani Anno!', 'Good morning, Ms Anna!'), level: 2 });
    [[t('28', '28'), t('uczniów w klasie', 'students')], ['4,6', t('średnia klasy', 'class average')], ['96%', t('frekwencja', 'attendance')], ['7', t('zadań do sprawdzenia', 'to mark')]].forEach(([a1, b1], i) => a('card', 272 + i * 244, 140, 228, 104, { title: a1, text: b1, image: false, button: '' }, { act: { k: 'msg', v: b1 + ': ' + a1 }, fx: 'lift' }));
    a('chart', 272, 264, 600, 300, { kind: 'bar', values: '4.1, 4.3, 4.6, 4.4, 4.8, 4.6', title: t('Średnia ocen w miesiącach', 'Average grade per month'), frame: true });
    a('chart', 892, 264, 352, 300, { kind: 'donut', values: '92, 5, 3', title: t('Frekwencja', 'Attendance'), frame: true });
    a('table', 272, 588, 972, 180, { items: t('Uczeń, Klasa, Średnia, Frekwencja\nAnna Nowak, 2a, 5,2, 98%\nBartek Wiśniewski, 2a, 4,4, 91%\nCelina Lis, 2a, 4,9, 100%', 'Student, Class, Average, Attendance\nAnna Smith, 2a, 5.2, 98%\nBen Jones, 2a, 4.4, 91%\nClara Fox, 2a, 4.9, 100%') });
    return P; } },
  { id: 'form', icon: '📝', name: () => t('Formularz zapisu', 'Sign-up form'), make() {
    const { P, scr } = mk(t('Zapisy na wycieczkę', 'School trip sign-up'), 'clean', '#0f766e');
    const A = scr(t('Formularz', 'Form'), 'browser', { url: 'https://szkola.pl/wycieczka', bg: '#f8fafc' }); const B = scr(t('Dziękujemy', 'Thank you'), 'browser', { url: 'https://szkola.pl/wycieczka/ok', bg: '#f8fafc' });
    const a = A.add; a('panel', 290, 40, 700, 720, { text: t('Wycieczka do Krakowa – zgłoszenie', 'Trip to Kraków – sign-up') }); a('steps', 330, 96, 620, 56, { items: t('Dane\nZgody\nPotwierdzenie', 'Details\nConsents\nConfirm'), sel: 1 });
    a('input', 330, 176, 300, 64, { label: t('Imię', 'First name'), text: 'Ola' }); a('input', 650, 176, 300, 64, { label: t('Nazwisko', 'Last name'), text: 'Kowalska' });
    a('input', 330, 256, 300, 64, { label: t('E-mail rodzica', 'Parent e-mail'), icon: 'mail', placeholder: 'rodzic@mail.pl' }); a('date', 650, 256, 300, 64, { label: t('Data urodzenia', 'Date of birth'), text: '12.05.2012' });
    a('select', 330, 336, 300, 64, { label: t('Klasa', 'Class'), text: '6b' }); a('text', 650, 336, 300, 20, { text: t('Dieta', 'Diet'), bold: true, size: 13 }); a('radios', 650, 360, 300, 84, { items: t('Zwykła\nWegetariańska\nBezglutenowa', 'Standard\nVegetarian\nGluten-free'), sel: 1 });
    a('textarea', 330, 464, 620, 96, { placeholder: t('Uwagi (np. alergie, leki)…', 'Notes (allergies, medicines)…') });
    a('checkbox', 330, 580, 620, 24, { text: t('Akceptuję regulamin wycieczki', 'I accept the trip rules'), on: true }); a('checkbox', 330, 612, 620, 24, { text: t('Zgoda na publikację zdjęć', 'Photo consent'), on: false });
    a('button', 690, 670, 120, 46, { text: t('Anuluj', 'Cancel'), variant: 'secondary' }); a('button', 822, 670, 128, 46, { text: t('Wyślij', 'Send'), icon: 'send' }, { link: B.s.id });
    const b = B.add; b('panel', 390, 160, 500, 360, { text: t('Zgłoszenie wysłane', 'Sign-up sent') }); b('icon', 600, 230, 80, 80, { icon: 'check', color: '#0f766e' }); b('heading', 410, 326, 460, 40, { text: t('Dziękujemy!', 'Thank you!'), align: 'middle', level: 2 }); b('para', 430, 372, 420, 48, { text: t('Potwierdzenie wyślemy na e-mail rodzica.', 'We will e-mail a confirmation to the parent.'), align: 'middle' }); b('button', 560, 440, 160, 46, { text: t('Wróć', 'Back'), variant: 'outline' }, { link: '@back' });
    P.start = A.s.id; return P; } },
  { id: 'school', icon: '🏫', name: () => t('Strona szkoły', 'School website'), make() {
    const { P, scr } = mk(t('Strona szkoły', 'School website'), 'color', '#16a34a');
    const { add: a } = scr(t('Strona główna', 'Home page'), 'browser', { url: 'https://sp12.edu.pl' });
    a('webnav', 0, 0, 1280, 68, { text: 'SP nr 12', items: t('Aktualności\nO szkole\nDla rodziców\nKontakt', 'News\nAbout\nParents\nContact'), sel: 1, button: t('e-Dziennik', 'Gradebook') });
    a('image', 0, 68, 1280, 340, {}); a('rect', 0, 68, 1280, 340, { fill: '#14532d', stroke: '#14532d', r: 0 }); a('heading', 80, 150, 700, 60, { text: t('Uczymy z pasją od 1965 roku', 'Teaching with passion since 1965'), color: '#ffffff' }); a('para', 80, 222, 640, 52, { text: t('Nowoczesne pracownie, koła zainteresowań i przyjazna atmosfera.', 'Modern labs, clubs and a friendly atmosphere.'), color: '#dcfce7', size: 17 });
    a('button', 80, 300, 200, 50, { text: t('Poznaj nas', 'Meet us'), color: '#facc15' }); a('button', 296, 300, 200, 50, { text: t('Rekrutacja', 'Admissions'), variant: 'outline', color: '#ffffff' });
    a('heading', 80, 440, 500, 40, { text: t('Aktualności', 'News'), level: 2 });
    [[t('Dzień Kapibary', 'Capybara Day'), t('Uczniowie klas 4–6 przygotowali wystawę o kapibarach.', 'Grades 4–6 made a capybara exhibition.')], [t('Sukces w konkursie', 'Contest win'), t('Drużyna robotyków zajęła 1. miejsce w województwie.', 'Our robotics team won the regional final.')], [t('Zebranie z rodzicami', 'Parents’ meeting'), t('Zapraszamy 15 stycznia o 17:00.', 'Join us on 15 January at 5 pm.')]].forEach(([h, tx], i) => a('card', 80 + i * 384, 496, 360, 260, { title: h, text: tx, button: '', price: '' }));
    a('rect', 0, 770, 1280, 30, { fill: '#1f2937', stroke: '#1f2937', r: 0, text: '© 2026 SP nr 12 · ul. Kapibarowa 1' });
    return P; } },
  { id: 'game', icon: '🎮', name: () => t('Menu gry (szkic)', 'Game menu (sketch)'), make() {
    const { P, scr, free } = mk('Kapi Quest', 'sketch', '#1f2937');
    const A = scr(t('Menu główne', 'Main menu'), 'desktop'); const B = scr(t('Opcje', 'Options'), 'desktop');
    const a = A.add; a('image', 0, 0, 1024, 680, { text: t('tło: las nocą', 'background: forest at night') }); a('heading', 212, 90, 600, 70, { text: 'KAPI QUEST', align: 'middle', size: 54 }); a('text', 212, 164, 600, 26, { text: t('Przygoda dzielnej kapibary', 'A brave capybara’s adventure'), align: 'middle', size: 18 });
    [[t('Nowa gra', 'New game'), 'play'], [t('Wczytaj', 'Load'), 'folder'], [t('Opcje', 'Options'), 'settings'], [t('Wyjście', 'Quit'), 'logout']].forEach(([s, i2], i) => a('button', 382, 240 + i * 74, 260, 56, { text: s, icon: i2, variant: i ? 'secondary' : 'primary', pill: true }, i === 2 ? { link: B.s.id } : {}));
    a('text', 760, 640, 250, 24, { text: 'v0.1 · CappySoft', align: 'end', size: 13 }); a('marker', 652, 254, 28, 28, { text: '1' });
    const b = B.add; b('heading', 40, 30, 600, 44, { text: t('Opcje', 'Options'), level: 1 }); b('panel', 40, 96, 450, 300, { text: t('Dźwięk i obraz', 'Sound & video') });
    b('text', 64, 150, 200, 24, { text: t('Głośność muzyki', 'Music volume') }); b('slider', 250, 150, 220, 24, { value: 70 }); b('text', 64, 196, 200, 24, { text: t('Efekty', 'Effects') }); b('slider', 250, 196, 220, 24, { value: 45 });
    b('toggle', 64, 246, 400, 28, { text: t('Pełny ekran', 'Fullscreen'), on: true }); b('toggle', 64, 290, 400, 28, { text: t('Napisy', 'Subtitles'), on: false }); b('select', 64, 332, 400, 50, { label: '', text: t('Poziom trudności: normalny', 'Difficulty: normal') });
    b('panel', 520, 96, 460, 300, { text: t('Sterowanie', 'Controls') }); b('table', 544, 146, 412, 220, { items: t('Akcja | Klawisz\nSkok | Spacja\nW lewo | A\nW prawo | D\nPlecak | E', 'Action | Key\nJump | Space\nLeft | A\nRight | D\nBackpack | E') });
    b('button', 40, 600, 180, 50, { text: t('Wstecz', 'Back'), icon: 'back', variant: 'secondary' }, { link: '@back' }); b('button', 800, 600, 180, 50, { text: t('Zapisz', 'Save') }, { link: '@back' });
    free('callout', -260, 250, 230, 80, { text: t('❶ Przycisk „Opcje” prowadzi do ekranu ustawień', '❶ The “Options” button opens settings') });
    P.start = A.s.id; return P; } },
  { id: 'chat', icon: '💬', name: () => t('Czat klasowy', 'Class chat'), make() {
    const { P, scr } = mk(t('Czat klasowy', 'Class chat'), 'color', '#2563eb');
    const { add: a } = scr(t('Rozmowa', 'Conversation'), 'phone', { bg: '#f8fafc' }); phoneTop(a, true);
    a('navbar', 0, 28, 390, 60, { text: t('Klasa 2a', 'Class 2a'), left: 'back', right: 'more phone', filled: false, center: true }); a('avatar', 52, 40, 36, 36, { text: '2a', online: true });
    const msg = (mine, y, txt, h = 52, w = 250) => a('rect', mine ? 390 - 16 - w : 16, y, w, h, { text: txt, fill: mine ? '#2563eb' : '#ffffff', stroke: mine ? '#2563eb' : '#e2e8f0', r: 18 });
    a('text', 16, 104, 358, 20, { text: t('Dzisiaj', 'Today'), align: 'middle', size: 12, color: '#94a3b8' });
    msg(false, 132, t('Kto ma notatki z biologii? 🙏', 'Who has the biology notes? 🙏')); msg(true, 196, t('Ja! Wysyłam zdjęcia', 'Me! Sending photos'), 44, 200); a('image', 174, 252, 200, 140, { r: 14 }); msg(false, 404, t('Dzięki! Jutro sprawdzian?', 'Thanks! Test tomorrow?'), 52, 230); msg(true, 468, t('Tak, rozdziały 3–4 📚', 'Yes, chapters 3–4 📚'), 44, 210);
    a('text', 30, 528, 200, 20, { text: t('Kuba pisze…', 'Jack is typing…'), size: 13, italic: true, color: '#94a3b8' });
    a('rect', 0, 740, 390, 80, { fill: '#ffffff', stroke: '#e2e8f0', r: 0 }); a('icon', 14, 762, 24, 24, { icon: 'attach', color: '#64748b' }); a('input', 48, 752, 272, 44, { placeholder: t('Napisz wiadomość…', 'Write a message…') }); a('button', 330, 752, 46, 44, { text: '', icon: 'send', pill: true }); a('homebar', 0, 818, 390, 24);
    return P; } },
];
KM.template = id => KM.TEMPLATES.find(x => x.id === id);
})();
