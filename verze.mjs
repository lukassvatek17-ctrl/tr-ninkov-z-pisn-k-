// Spusť `node verze.mjs` po každé úpravě aplikace. Bez nové verze by telefon dál používal starou uloženou kopii.
import{readFileSync,readdirSync,writeFileSync}from'node:fs';
import{createHash}from'node:crypto';
const h=createHash('sha256'),sw=readFileSync('sw.js','utf8');
const files=['index.html','figury.js','telo.js','inbody.js','skeny.js','udaje.js','mereni.js','jidlo.js','uloziste.js','zaloha.js','prehled.js','profil.js','nastaveni.js','pruvodce.js','barvy.js','druhy.js','rozhrani.js','ukazka.js','uvod.js','tajne.js','tazeni.js','karty.js','nabidka.js','upravy.js','svaly.js','narocnost.js','navody.js','partie.js','filtry.js','doma.js','mesicpdf.js','vyvoj.js','sbaleni.js','info.js','hlasky.js','rekordy.js','uspechy.js','sluzba.js','kamaradi.js','ucet.js','upozorneni.js','ohlednuti.js','vyzvy.js','pozvani.js','privedl.js','zed.js','podnety.js','novi.js','oznameni.js','manifest.webmanifest',...['ikony','pisma'].flatMap(d=>readdirSync(d).sort().map(f=>d+'/'+f))];
for(const f of files)h.update(f).update(readFileSync(f));
h.update(sw.replace(/VERZE='[^']*'/,''));
const v=h.digest('hex').slice(0,10);
writeFileSync('sw.js',sw.replace(/VERZE='[^']*'/,`VERZE='${v}'`));console.log('Verze',v);
