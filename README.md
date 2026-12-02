# Frázový trenér

Webová appka na procvičování frází: čeština → angličtina / španělština.

- 300 frází v 5 kategoriích (A–E), každá 20 levelů po 3 větách
- 300 slovíček v režimu Slovník (`words.js`)
- fráze jsou v `data.js`, appka v `index.html`

Online: https://ltn3k.github.io/fraze/

## Hra „Moje město“

- obsah (slova, levely, souřadnice) v `content/`, osnova v `curriculum.js`, kód v `js/`, styly v `css/`
- mapa souborů („kde co je“) a historie změn: `docs/STAV.md`
- formát kódu: Prettier (`.prettierrc`, šířka 100) – `npx prettier --write "js/**/*.js" "content/*.js"`
- testy: `tests/README.md`; na GitHubu běží samy při každém nahrání (Actions)
