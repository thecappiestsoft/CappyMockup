# 🦫 CappyMockup

🌐 **Opis, zrzuty ekranu i wskazówki dla nauczycieli:** [CappyMockup na CappySoft.pl](https://cappysoft.pl/2026/12/18/cappymockup/)

**Projektant makiet aplikacji mobilnych, stron WWW i programów, działający w przeglądarce.** Przeciągasz na ekran przyciski, pola, menu i karty, łączysz ekrany, a potem klikasz **▶ Podgląd** i testujesz prototyp jak prawdziwą aplikację. Gotowy projekt wyeksportujesz do obrazu, PDF, Worda, PowerPointa, klikalnej strony HTML albo **kodu HTML + CSS**.

Program działa bez instalacji i bez internetu, a pliki zostają na Twoim komputerze.

👉 **Uruchom:** otwórz `index.html` albo jednoplikową wersję `dist/CappyMockup.html`.

---

## Co potrafi

### Ekrany i urządzenia
- Telefon (390×844), tablet, strona WWW (z paskiem przeglądarki i adresem), okno programu, zegarek albo dowolny rozmiar.
- Wiele ekranów obok siebie na jednym obszarze roboczym. Ekran przesuwasz za nazwę, razem z całą zawartością. Każdy ekran może mieć tło, opis (trafia do specyfikacji) i oznaczenie jako ekran startowy.

### 55 gotowych elementów w 6 grupach
| Grupa | Elementy |
|---|---|
| Podstawowe | tekst, nagłówek, akapit, odnośnik, prostokąt, elipsa, linia, strzałka, obraz (zastępczy albo z pliku), ikona (50 ikon), panel z tytułem |
| Formularze | przycisk (5 rodzajów, z ikoną), pole tekstowe (hasło, e-mail, liczba, błąd), pole wielowierszowe, pole wyboru, przycisk opcji, grupa opcji, przełącznik, lista rozwijana, suwak, wyszukiwarka, data, licznik + −, pasek postępu, gwiazdki, tag |
| Nawigacja | pasek tytułu aplikacji, menu strony WWW, zakładki, dolne menu, okruszki, stronicowanie, menu boczne, menu podręczne, kroki kreatora |
| Treść | karta, lista (awatary, ikony, obrazki), tabela, okno dialogowe, komunikat (info/sukces/ostrzeżenie/błąd), akordeon (FAQ), awatar, plakietka, dymek, wykres (słupki, linia, koło, pierścień), wideo, mapa, galeria |
| Urządzenie | pasek stanu telefonu, klawiatura ekranowa, pasek przewijania, pasek „Home” |
| Notatki | karteczka, znacznik z numerem, komentarz ze strzałką |

Listy (menu, zakładki, tabela, lista) wpisuje się po jednej pozycji w wierszu. Ikonę dodaje się nazwą na początku, np. `home Start`. Paski nawigacji same dokują się u góry albo na dole ekranu.

### Trzy style
- **Szkic odręczny**: drżąca kreska i odręczne pismo, jak na kartce.
- **Szkielet (wireframe)**: szare, czyste linie.
- **Kolorowy projekt**: kolor przewodni, zaokrąglenia i cienie.

Styl zmienia się jednym kliknięciem dla całego projektu.

### Edycja
- Dodawanie elementu: przeciągnięcie z palety albo kliknięcie.
- Dwuklik albo Enter zmienia tekst elementu, a wszystkie właściwości są w panelu po prawej.
- Inteligentne prowadnice wyrównują element do krawędzi i środków innych elementów i ekranu. Siatka z przyciąganiem i regulowanym krokiem.
- Zaznaczanie ramką, Shift+klik, wyrównywanie i równe rozkładanie, grupowanie, blokada, kolejność warstw, ukrywanie. Lista warstw ekranu.
- Alt + przeciąganie kopiuje. Kopiuj i wklej na inny ekran wstawia w to samo miejsce. Strzałki przesuwają o 1 lub 10 px.
- Wklejenie (Ctrl+V) lub upuszczenie obrazu wstawia go do projektu, np. jako zrzut ekranu do odrysowania.
- Cofanie i ponawianie, autozapis, lista ostatnich projektów.

### Prototyp
- W sekcji **„⚡ Po kliknięciu”** (albo z menu pod prawym przyciskiem myszy) wybierasz, co robi element:
  - **przejście do ekranu** z listy wszystkich ekranów, także do **＋ nowego ekranu**, który powstaje od razu,
  - **wstecz**, czyli powrót do poprzedniego ekranu,
  - **pokaż / ukryj element**, np. dzwonek otwierający listę powiadomień; element zaznaczony jako **🙈 „Ukryty na starcie”** pojawia się dopiero po kliknięciu,
  - **pokaż komunikat** w dymku,
  - **otwórz adres WWW** w nowej karcie.
- Elementy klikalne mają na obszarze roboczym przerywaną ramkę i znaczek ⚡. W podglądzie **podświetlają się po najechaniu**. Efekt wybierasz sam: blask, uniesienie, powiększenie, rozjaśnienie, ramka albo brak.
- **🎨 Własny CSS**: dla elementu klikalnego wpisujesz zwykłe reguły CSS na stałe i osobno dla `:hover`. Działają w podglądzie, w eksporcie prototypu i w kodzie HTML + CSS.
- Strzałki pokazują przejścia między ekranami na obszarze roboczym.
- **▶ Podgląd (F5)** pokazuje ekrany na pełnym oknie. Kliknięcia przechodzą między ekranami, a kliknięcie obok podświetla obszary klikalne.

## Zapis, eksport i druk

| Rodzaj | Formaty |
|---|---|
| **Projekt** | `.CappyMockup` – ekrany, elementy, przejścia, styl (JSON) |
| Obrazy | PNG (z przezroczystością), JPG, WebP, BMP, SVG – bieżący ekran, wszystkie ekrany albo cały obszar, z ramką urządzenia lub bez |
| Dokumenty | **PDF** (ekran na stronę), **Word DOCX** (specyfikacja: obraz każdego ekranu, opis, lista przejść, uwagi), **PowerPoint PPTX** (slajd na ekran z opisem i przejściami), **Markdown** (specyfikacja tekstowa) |
| Strona i kod | **Klikalny prototyp HTML** (jeden plik, działa jak aplikacja), **kod HTML + CSS** (prawdziwe znaczniki `button`, `input`, `nav`, `table`, `dialog`… z pozycjonowaniem i przełączaniem ekranów) |
| Inne programy | **draw.io / diagrams.net** (`.drawio`, otwiera się też w CappyDiagram), **Excalidraw** (`.excalidraw`) |
| **Druk** | 🖨️ / Ctrl+P: bieżący ekran, wszystkie albo cały obszar; papier i orientacja; ramka urządzenia; opis ekranu i lista przejść pod obrazem. Tryb **🖤 oszczędzania tuszu**: czarne linie i teksty, białe wypełnienia, bez cieni i kolorowych przycisków. Widać go od razu w podglądzie. |

**Import:** `.CappyMockup` oraz obrazy (PNG, JPG, GIF, WebP, SVG, BMP) przez menu, przeciągnięcie albo wklejenie.

## Gotowe przykłady
- aplikacja mobilna z 3 połączonymi ekranami (logowanie → start → profil);
- sklep internetowy (strona produktu);
- panel nauczyciela z wyborem daty, wykresami i tabelą; dzwonek otwiera listę powiadomień, a karty i awatar pokazują komunikaty;
- formularz zapisu z ekranem podziękowania;
- strona szkoły;
- menu gry w stylu szkicu, z ekranem opcji;
- czat klasowy.

## Skróty

| Klawisze | Działanie |
|---|---|
| dwuklik / Enter / F2 | edycja tekstu |
| Del | usuń |
| strzałki (Shift) | przesuń o 1 px (10 px) |
| Alt + przeciąganie | kopiuj |
| Shift + przeciąganie | ruch w linii prostej / proporcje przy zmianie rozmiaru |
| Ctrl+C / X / V / D | kopiuj / wytnij / wklej / duplikuj |
| Ctrl+G / Ctrl+Shift+G | grupuj / rozgrupuj |
| Ctrl+] / Ctrl+[ (+Shift) | do przodu / do tyłu (na wierzch / na spód) |
| Ctrl+L | zablokuj |
| Ctrl+A | zaznacz wszystko na ekranie |
| Ctrl+Z / Ctrl+Y | cofnij / ponów |
| Spacja + przeciąganie, kółko | przesuwanie widoku |
| Ctrl + kółko, Ctrl+0, Ctrl+1 | powiększenie, pokaż wszystko, 100% |
| F5 | podgląd prototypu |
| Ctrl+S / O / E / P | zapisz / otwórz / eksportuj / drukuj |

## Budowa

Czysty JavaScript bez bibliotek i bez kroku budowania.

- `js/kapi-office.js`: wspólny moduł CappyOffice (DOCX, PDF, PPTX, XLSX, ZIP, BMP, druk); nie zmieniać w aplikacji
- `js/util.js`: tekst, geometria, pobieranie
- `js/style.js`: style rysowania (szkic z „drżeniem” kreski, szkielet, kolor, druk) i ikony
- `js/comps.js`: 55 elementów, czyli ich wygląd, wartości domyślne i pola właściwości
- `js/model.js`: projekt, ekrany i urządzenia, elementy, historia
- `js/render.js`: ramki urządzeń, ekrany, strzałki przejść, eksport SVG
- `js/templates.js`: przykłady
- `js/office.js`: podłączenie CappyOffice do aplikacji
- `js/editor.js`: widok, zaznaczanie, prowadnice, zmiana rozmiaru, edycja tekstu, schowek
- `js/io.js`: eksporty (w tym prototyp i kod HTML+CSS), import, druk
- `js/ui.js`: menu, paleta z miniaturami, ekrany, warstwy, właściwości, podgląd prototypu, okna
- `js/app.js`: start, zapis i odczyt, autozapis
- `tools/test.py`: testy w Chromium (Playwright): wszystkie elementy w 4 stylach, przykłady, mysz (paleta, przesuwanie, rozmiar, ramka, Alt), edycja, ekrany, prototyp (akcje, ukrywanie, podświetlenie, własny CSS), schowek, grupy, druk czarno-biały, wszystkie eksporty (także działanie wyeksportowanego prototypu i kodu), ponowne otwarcie, LibreOffice
- `tools/safe-test.js`: spreparowany plik, autozapis, ustawienia i adres niczego nie uruchamiają w aplikacji ani w eksportach (podgląd, prototyp, kod HTML, SVG, draw.io), a zwykłe pliki otwierają się bez zmian (`node tools/safe-test.js`, bez bibliotek, potrzebny Chrome lub Edge)
- `tools/bundle.js`: wersja w jednym pliku `dist/CappyMockup.html`

```
pip install playwright pypdf python-docx python-pptx
python -m playwright install chromium
python tools/test.py
```

## Program na Windows, macOS i Linux

Gotowe wersje, które działają bez internetu i przeglądarki, są w [wydaniach](https://github.com/thecappiestsoft/CappyMockup/releases/latest). Nie mają płatnego podpisu, więc przy pierwszym uruchomieniu system pokaże ostrzeżenie.

Buduje je GitHub Actions z folderu [`desktop/`](desktop): podnieś wersję w `desktop/package.json`, scal zmianę i dodaj tag z tym samym numerem, np. `v1.0.1`. Paczki trafią do szkicu wydania.

## Licencja

Kod: [MIT](LICENSE). © 2026 [CappySoft.pl](https://cappysoft.pl)

## Dostępność

Stan dostępności (WCAG 2.2 AA) opisuje [DOSTEPNOSC.md](DOSTEPNOSC.md).
