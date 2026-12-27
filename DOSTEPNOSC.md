# Dostępność: CappyMockup

Cel: WCAG 2.2, poziom AA. Wzorzec: cappy-a11y v1.
Ostatni przegląd: 2026-12-27 (axe-core w Chrome, skrypt przechodzący ekran startowy klawiszem Tab, szerokość 320 px czyli powiększenie 400%).

Czytnik ekranu (NVDA) i test ręczny: jeszcze nie wykonane.

Błędy WCAG w axe przed i po poprawkach: 515 → 0. Liczone łącznie na 76 ekranach, po polsku i angielsku, przy 1280 i 320 px. Test automatyczny wykrywa tylko część problemów.

## Spełnione

- [x] Jest link „Przejdź do treści” (2.4.1), główny obszar strony, nagłówek główny (1.3.1)
- [x] Język strony zmienia się razem z PL/EN (3.1.1)
- [x] Klawisz Tab w oknie startowym przechodzi przez 14 elementów i wraca na początek. Każdy ma nazwę (2.1.1, 2.1.2, 4.1.2)
- [x] „Lista elementów” pokazuje słowami wszystko z płótna. Można z niej dodać, zaznaczyć, połączyć i usunąć elementy bez myszy (1.1.1, 2.1.1, 2.5.7)
- [x] Płótno z klawiatury: Page Down i Page Up chodzą po elementach, strzałki przesuwają, a czytnik słyszy nazwę i położenie (2.1.1, 4.1.3)
- [x] Enter i spacja dodają element z palety
- [x] Kolory akcentu mają nazwy, a ekrany i warstwy na liście działają z klawiatury
- [x] Klawiatura na dalszych ekranach: skrypt przeszedł klawiszem Tab 19 ekranów. Nigdzie się nie zaciął, a każdy element ma nazwę (2.1.1, 2.1.2, 4.1.2)
- [x] Okna: Esc zamyka sprawdzone okno (2.1.2)

## Do zrobienia

- [ ] Test z NVDA i ręczny test klawiaturą.

## Zgłaszanie problemów

Problemy z dostępnością: zakładka Issues w tym repozytorium albo kontakt przez cappysoft.pl.
