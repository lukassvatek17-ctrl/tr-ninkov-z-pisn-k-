# Tréninkový zápisník

Aplikace do telefonu na zápis tréninků: tři série na cvik, porovnání s minulým tréninkem, vlastní sestavy, odpočet pauzy a ranní váha.

- Po otevření stránky v Chromu na Androidu ji jde nainstalovat na plochu. Pak běží i bez internetu.
- V tomhle repozitáři je jen kód. Zápisy zůstávají v telefonu a nikam se neodesílají.
- Záloha a obnovení: tlačítko **Záloha** na obrazovce Cviky. Soubor se zálohou sem nenahrávej, repozitář je veřejný.

## Pro úpravy

Čistý HTML a JavaScript bez sestavování, stránku podává GitHub Pages z větve `main`. Po každé změně spusť `node verze.mjs`, jinak telefony zůstanou na staré verzi.

| Soubor | Co v něm je |
| --- | --- |
| `index.html` | vzhled, cviky, tréninky, souhrn |
| `telo.js` | záložka Váha |
| `figury.js` | kreslené ukázky cviků |
| `uloziste.js` | ukládání do telefonu |
| `zaloha.js` | záloha a obnovení |
| `sw.js` | běh bez internetu |

Písmo Barlow je pod licencí SIL OFL, viz `pisma/OFL.txt`.
