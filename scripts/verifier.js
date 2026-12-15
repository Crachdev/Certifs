#!/usr/bin/env node
// Contrôle des banques de questions : node scripts/verifier.js [dossier ...]
// Sans argument : tous les dossiers qui contiennent questions.js. Code de sortie 1 si erreur.
const fs = require('fs'), path = require('path'), vm = require('vm');
const root = path.resolve(__dirname, '..');
const args = process.argv.slice(2);
const dirs = args.length ? args : fs.readdirSync(root).filter(d => fs.existsSync(path.join(root, d, 'questions.js')));
let errTotal = 0, warnTotal = 0;
const norm = q => ({
  id: q.id, q: q.q || q.question,
  choices: q.choices || q.o, answer: q.answer !== undefined ? q.answer : q.a,
  exp: q.exp !== undefined ? q.exp : q.e, why: q.why, key: q.key
});
for (const d of dirs) {
  const file = path.join(root, d, 'questions.js');
  const src = fs.readFileSync(file, 'utf8');
  const sb = { window: {}, console };
  try { vm.runInNewContext(src, sb, { timeout: 5000 }); } catch (e) { console.log(`✗ ${d} : chargement impossible (${e.message})`); errTotal++; continue; }
  const W = sb.window, data = W.QDATA || {};
  const errs = [], warns = [], ids = new Map(), texts = new Map(), qtexts = new Map();
  let total = 0, nWhy = 0, nKey = 0;
  for (const day of Object.keys(data)) {
    (data[day] || []).forEach((raw, i) => {
      const x = norm(raw), tag = `${x.id || 'J' + day + '#' + (i + 1)}`;
      total++;
      if (!x.q || typeof x.q !== 'string' || !x.q.trim()) errs.push(`${tag} : énoncé vide`);
      const ch = x.choices;
      if (!Array.isArray(ch) || ch.length < 2) { errs.push(`${tag} : choix manquants`); return; }
      if (ch.some(c => typeof c !== 'string' || !c.trim())) errs.push(`${tag} : choix vide`);
      if (new Set(ch.map(c => String(c).trim().toLowerCase())).size !== ch.length) errs.push(`${tag} : choix en double`);
      const ans = Array.isArray(x.answer) ? x.answer : [x.answer];
      if (!ans.length || ans.some(a => !Number.isInteger(a) || a < 0 || a >= ch.length)) errs.push(`${tag} : réponse hors limites (${JSON.stringify(x.answer)})`);
      if (new Set(ans).size !== ans.length) errs.push(`${tag} : réponse répétée`);
      if (ans.length >= ch.length) errs.push(`${tag} : toutes les options sont correctes`);
      if (!x.exp || !String(x.exp).trim()) warns.push(`${tag} : pas d'explication`);
      else if (String(x.exp).trim().length < 25) warns.push(`${tag} : explication très courte`);
      const qk = String(x.q).toLowerCase().replace(/\s+/g, ' ').trim();
      if (qtexts.has(qk) && !texts.has((String(x.q) + '|' + ch.map(c => String(c).trim().toLowerCase()).sort().join('|')).toLowerCase().replace(/\s+/g, ' '))) warns.push(`${tag} : même énoncé que ${qtexts.get(qk)} avec d'autres choix`); else if (!qtexts.has(qk)) qtexts.set(qk, tag);
      if (x.why !== undefined) {
        nWhy++;
        if (!Array.isArray(x.why) || x.why.length !== ch.length) errs.push(`${tag} : why (${x.why && x.why.length}) ≠ choix (${ch.length})`);
        else {
          if (x.why.some(w => !w || !String(w).trim())) errs.push(`${tag} : why vide`);
          ans.forEach((a, k) => { const w = String(x.why[a] || ''); if (/^\s*(faux|incorrect|✗)/i.test(w)) warns.push(`${tag} : why de la bonne réponse commence par « faux »`); });
        }
      }
      if (x.key !== undefined) { nKey++; if (!String(x.key).trim()) errs.push(`${tag} : key vide`); }
      if (x.id) { if (ids.has(x.id)) errs.push(`${tag} : identifiant en double`); ids.set(x.id, 1); }
      const t = (String(x.q) + '|' + ch.map(c => String(c).trim().toLowerCase()).sort().join('|')).toLowerCase().replace(/\s+/g, ' ');
      if (texts.has(t)) warns.push(`${tag} : question et choix identiques à ${texts.get(t)}`); else texts.set(t, tag);
    });
  }
  // Cohérence des compteurs
  const head = src.split('\n').slice(0, 3).join(' ');
  const m = head.match(/(\d{2,4})\s+questions/);
  if (m && +m[1] !== total) warns.push(`en-tête annonce ${m[1]} questions, réel ${total}`);
  const meta = W.QUIZ_META || {};
  if (meta.totalQ !== undefined && meta.totalQ !== total) errs.push(`QUIZ_META.totalQ=${meta.totalQ}, réel ${total}`);
  const idx = path.join(root, d, 'index.html');
  if (fs.existsSync(idx)) {
    const h = fs.readFileSync(idx, 'utf8'), r = h.match(/>\s*0\s*\/\s*(\d{2,4})\s*</);
    if (r && +r[1] !== total) warns.push(`index.html affiche 0/${r[1]}, réel ${total}`);
  }
  const rootIdx = path.join(root, 'index.html');
  if (fs.existsSync(rootIdx)) {
    const h = fs.readFileSync(rootIdx, 'utf8'), r = h.match(new RegExp('"' + d.replace(/[-]/g, '\\-') + '"\\s*:\\s*(\\d+)'));
    if (r && +r[1] !== total) errs.push(`index racine : total "${d}" = ${r[1]}, réel ${total}`);
  }
  const mark = errs.length ? '✗' : warns.length ? '!' : '✓';
  console.log(`${mark} ${d} : ${total} questions` + (nWhy ? `, ${nWhy} avec why` : '') + (nKey ? `, ${nKey} avec key` : '') + ` — ${errs.length} erreur(s), ${warns.length} avertissement(s)`);
  errs.slice(0, 15).forEach(e => console.log('    ERREUR  ' + e)); if (errs.length > 15) console.log(`    … ${errs.length - 15} autres erreurs`);
  if (args.length) { warns.slice(0, 15).forEach(w => console.log('    avert.  ' + w)); if (warns.length > 15) console.log(`    … ${warns.length - 15} autres avertissements`); }
  errTotal += errs.length; warnTotal += warns.length;
}
console.log(`\nBilan : ${errTotal} erreur(s), ${warnTotal} avertissement(s)`);
process.exit(errTotal ? 1 : 0);
