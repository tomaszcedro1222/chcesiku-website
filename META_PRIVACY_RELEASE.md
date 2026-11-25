# Prywatność Meta - uzupełnienie strony 25.11.2026

Zakres: polityka PL (`privacy.html`), źródło EN
(`content/pages.en-legal.json`), wygenerowana polityka EN i dopasowanie
istniejącego testu chroniącego pozostałe treści prawne.

Punkt wyjścia: publiczne `origin/main` = `736e7e9`. Lokalna gałąź `main`
w innym checkoutcie jest starsza i nie stanowi podstawy publikacji.

## Zmiana treści

- Osobna zgoda na dopasowanie własnych reklam i grupy odbiorców Meta.
- Brak automatycznego rozszerzania starszej zgody pomiarowej; opis dotyczy
  wersji pokazujących i zapisujących nowy cel.
- Pierwszeństwo ATT w iOS, zachowana blokada identyfikatora reklamowego
  Androida dla Meta, odrębność Google UMP.
- Zakres zdarzeń zgodny z katalogiem aplikacji, bez danych konkretnej toalety,
  konta, treści czy dokładnej lokalizacji; jawny zakres niewysłanej kolejki SDK.
- Cofnięcie, lokalny zapis wyboru, kontakt w sprawie usunięcia i odnośnik do Meta.
- Okno 30 dni grupy to kryterium aktywności, nie obietnica usunięcia wszystkich
  danych Meta ani natychmiastowego usunięcia uczestnika po cofnięciu zgody.

## Sprawdzenie

- Generator strony: sukces, zmienione wyłącznie oczekiwane strony prawne.
- `node --test test/*.test.mjs`: 51/51 zaliczonych.
- `git diff --check`: bez uwag.
- Lokalny podgląd PL/EN: nowa sekcja obecna, zachowany układ strony.
- Brak zmian skryptów analityki, formularzy konta, poleceń, domeny,
  powiązań mobilnych i usług backendu.

## Wdrożenie Pages

- Commit treści: `a969604`. Dwie próby runu `45620746062` zatrzymały się
  na wykrywaniu artefaktu, mimo poprawnego przesłania `github-pages`.
- Potwierdzono istniejący artefakt przez publiczne API. Objaw odpowiada
  https://github.com/actions/deploy-pages/issues/451.
- W `.github/workflows/pages.yml` rozdzielono przygotowanie i publikację
  na zadania `prepare` oraz `deploy`, powiązane `needs: prepare`.
  Akcje, uprawnienia, środowisko, pliki, domena i hosting pozostają te same.
- Wynik kolejnego wdrożenia wymaga osobnego potwierdzenia na stronie publicznej.

Publikacja tej treści nie publikuje aplikacji, nie włącza zgód użytkownikom
ani nie zmienia kampanii. Deklaracje sklepów i test grupy Meta są osobnymi
operacjami; sam ten dokument nie potwierdza ich zapisania.
