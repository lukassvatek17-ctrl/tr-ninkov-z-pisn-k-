# Tréninkový zápisník

Aplikace do telefonu na zápis tréninků: série na cvik, porovnání s minulým tréninkem, vlastní sestavy a ranní váha.

- Po otevření stránky v Chromu na Androidu ji jde nainstalovat na plochu. Pak běží i bez internetu.
- V tomhle repozitáři je jen kód. Zápisy zůstávají v telefonu. Kdo si založí účet, tomu se kopírují i do Firebase, kde je přečte jen on a správce projektu. Kdo si zapne kamarády, posílá do Firebase přezdívku, level, XP, sérii, počet tréninků a po povolení i rekordy, profilovku, cviky, váhu, jídlo nebo InBody. Vidí to jen potvrzení kamarádi. Při úplně prvním otevření odejde jednou zpráva, ve které je jen čas. Vidí ji jen tvůrce a na úvodní obrazovce je to napsané.
- Záloha a obnovení: tlačítko **Záloha** na obrazovce Cviky. Soubor se zálohou ani fotky InBody sem nenahrávej, repozitář je veřejný.

## Pro úpravy

Čistý HTML a JavaScript bez sestavování, stránku podává GitHub Pages z větve `main`. Po každé změně spusť `node verze.mjs`, jinak telefony zůstanou na staré verzi.

| Soubor | Co v něm je |
| --- | --- |
| `index.html` | vzhled, cviky, tréninky, souhrn |
| `telo.js` | záložka Tělo (Dnes, Váha, Jídlo, InBody) |
| `inbody.js` | čtení listu InBody 270 z obrázku přímo v telefonu |
| `mereni.js` | délka tréninku a odpočet pauzy |
| `udaje.js` | vysvětlení údajů InBody a dobrá rozmezí podle věku, pohlaví a výšky, se zdroji |
| `skeny.js` | nahrané listy InBody (obrázek, PDF) v telefonu a jejich zobrazení |
| `jidlo.js` | čtení snědeného jídla ze screenshotu Kalorických tabulek |
| `cteni/pdf1/` | [PDF.js](https://github.com/mozilla/pdf.js) 4.10.38 (Apache 2.0), stahuje se až při prvním PDF |
| `cteni/v1/` | čtečka textu [Tesseract.js](https://github.com/naptha/tesseract.js) (Apache 2.0) a český model, stahuje se až při prvním použití |
| `figury.js` | kreslené ukázky cviků |
| `uloziste.js` | ukládání do telefonu |
| `prehled.js` | dlouhodobé grafy v Kalendář > Souhrn |
| `profil.js` | jméno a profilovka, ikona nebo vlastní fotka; kamarádi ji vidí jen po povolení |
| `uspechy.js` | série zapisování, XP, levely a odznaky, vše spočítané ze zápisů |
| `nastaveni.js` | nastavení: profil, základní údaje, co je vidět |
| `druhy.js` | vlastní druhy tréninku s názvem a barvou |
| `barvy.js` | vlastní barvy: hotové vzhledy, paleta, hlídání čitelnosti textu |
| `rozhrani.js` | záložka Uživatelské rozhraní: tmavý nebo světlý režim, písmo, tvar, ikony a emoji, pořadí záložek, první obrazovka |
| `ukazka.js` | přehrávač videa, co aplikace umí; nováčkům se pustí jednou samo, potom je v průvodci |
| `video/` | to video, stahuje se jen při přehrání, čísla v něm jsou vymyšlená |
| `uvod.js` | úvod pro nového uživatele: účet, údaje, rozdělení tréninku |
| `tajne.js` | drobná překvapení |
| `tazeni.js` | změna pořadí přetažením prstem |
| `karty.js` | pořadí karet na záložkách |
| `nabidka.js` | nabídka po podržení cviku nebo tréninku |
| `upravy.js` | úpravy, barva a skrytí karet pod popisem po podržení |
| `svaly.js` | postava zepředu a zezadu se svaly do popisu cviku: vlastní kresba, hlavní a vedlejší svaly podle názvů z navody.js |
| `narocnost.js` | náročnost 1 až 5 u každého cviku z knihovny, orientační rozdělení podle techniky a síly |
| `navody.js` | popis ke každému cviku: nastavení, postup, častá chyba, hlavní a vedlejší svaly i s částí svalu |
| `doma.js` | domácí cvičení: co mám doma, cesty k těžším cvikům, rekordy bez váhy |
| `partie.js` | nabídka po podržení partie: barva, skrytí všude nebo jen v Knihovně |
| `filtry.js` | na čem se cvik cvičí (činka, kladka, stroj…), pro okno Filtr |
| `mesicpdf.js` | měsíční přehled do PDF, kreslí a skládá se jen v telefonu |
| `vyvoj.js` | graf Vývoj opakování u cviku, malý i zvětšený s osami |
| `sbaleni.js` | sbalování částí na všech záložkách |
| `info.js` | krátké vysvětlení po podržení části nebo záložky |
| `pruvodce.js` | průvodce aplikací v Nastavení; kroky s kreslenými obrazovkami; při každé změně do něj doplň, jak nová věc funguje |
| `sluzba.js` | spojení s Firebase pro účet a kamarády |
| `ucet.js` | dobrovolný účet: přihlášení a ukládání všech zápisů mimo telefon |
| `kamaradi.js` | kamarádi: profil, kód, žebříček, jen po zapnutí |
| `rekordy.js` | osobní rekordy: cvik, kila a datum |
| `hlasky.js` | velké hlášky za milníky a jejich kresby |
| `vyzvy.js` | výzvy mezi dvěma kamarády (procenta, váha, zadaná váha, opakování, tréninky) |
| `pozvani.js` | pozvání kamaráda do stupňů u cviku |
| `privedl.js` | pozvání do aplikace a XP za nového kamaráda |
| `zed.js` | zeď kamarádů: nová PR, reakce a komentáře |
| `podnety.js` | podněty pro tvůrce |
| `novi.js` | zpráva o prvním otevření, dobrovolné jméno a přehled pro tvůrce |
| `oznameni.js` | oznámení v liště telefonu: běžící trénink, konec pauzy, zvoneček, plán |
| `upozorneni.js` | upozornění pod zvonečkem |
| `ohlednuti.js` | měsíční ohlédnutí v Souhrnu a jeho upozornění |
| `firestore.rules` | pravidla ve Firebase, kdo co smí číst a měnit |
| `zaloha.js` | záloha a obnovení |
| `sw.js` | běh bez internetu |

Písmo Barlow je pod licencí SIL OFL, viz `pisma/OFL.txt`.
