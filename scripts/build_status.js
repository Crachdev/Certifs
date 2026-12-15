#!/usr/bin/env node
// Génère contenus.html : état des contenus de chaque cours (questions, couverture, qualité, dates).
// Usage : node scripts/build_status.js   — à relancer après une modification de contenu.
// Suivi manuel facultatif : contenus-suivi.json  { "<dossier>": { "verifie": "AAAA-MM-JJ", "ref": "https://…", "note": "…" } }
const fs = require('fs'), path = require('path'), vm = require('vm'), cp = require('child_process');
const root = path.resolve(__dirname, '..');
const sh = (c) => { try { return cp.execSync(c, { cwd: root, stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim(); } catch (e) { return ''; } };
const lastMod = (f) => sh(`git log -1 --format=%cs -- "${f}"`) || '';
let suivi = {}; try { suivi = JSON.parse(fs.readFileSync(path.join(root, 'contenus-suivi.json'), 'utf8')); } catch (e) {}
let names = {};
try { names = JSON.parse(fs.readFileSync(path.join(root, 'search-index.json'), 'utf8')).certs || {}; } catch (e) {}
const dirs = fs.readdirSync(root).filter(d => fs.existsSync(path.join(root, d, 'index.html')) && !['admin', 'stats', 'engine', 'scripts', 'icons', 'parcours-devops'].includes(d)).sort();
const rows = [];
for (const d of dirs) {
  const r = { d, name: names[d] || d, quiz: false };
  const qf = path.join(root, d, 'questions.js');
  if (fs.existsSync(qf)) {
    const sb = { window: {}, console };
    try { vm.runInNewContext(fs.readFileSync(qf, 'utf8'), sb, { timeout: 5000 }); } catch (e) {}
    const W = sb.window, data = W.QDATA || {}, meta = W.QUIZ_META || {};
    let n = 0, exp = 0, why = 0;
    for (const k of Object.keys(data)) for (const q of data[k]) { n++; if ((q.e !== undefined ? q.e : q.exp)) exp++; if (q.why) why++; }
    r.quiz = true; r.n = n; r.days = Object.keys(data).length; r.exp = n ? Math.round(exp / n * 100) : 0; r.why = n ? Math.round(why / n * 100) : 0;
    r.code = meta.code || ''; if (meta.title) r.name = meta.title; r.exam = meta.exam || meta.title || ''; r.pass = meta.passScore || null; r.qmod = lastMod(d + '/questions.js');
    const out = sh(`node scripts/verifier.js ${d}`); const m = out.match(/(\d+) erreur\(s\), (\d+) avertissement/);
    r.err = m ? +m[1] : null; r.warn = m ? +m[2] : null;
  }
  const ff = path.join(root, d, 'fiche.html');
  if (fs.existsSync(ff)) { const t = fs.readFileSync(ff, 'utf8'); r.fiche = true; r.secs = (t.match(/class="section[^"]*"\s+id="s\d+/g) || []).length || (t.match(/<section[^>]*id="/g) || []).length; r.fmod = lastMod(d + '/fiche.html'); }
  const cf = path.join(root, d, 'cartes.html');
  if (fs.existsSync(cf)) { r.cartes = (fs.readFileSync(cf, 'utf8').match(/\bhub:"/g) || []).length; }
  r.s = suivi[d] || null;
  rows.push(r);
}
const quiz = rows.filter(r => r.quiz), docs = rows.filter(r => !r.quiz);
const tot = quiz.reduce((a, r) => a + r.n, 0);
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const fr = s => s ? s.split('-').reverse().join('/') : '—';
const badge = (ok, t) => `<span class="b ${ok ? 'ok' : 'wa'}">${t}</span>`;
function card(r) {
  const q = r.quiz ? `<div class="m"><b>${r.n}</b><span>questions · ${r.days} jours</span></div>
    <div class="m"><b>${r.exp} %</b><span>avec explication</span></div>
    <div class="m"><b>${r.why} %</b><span>avec détail par choix</span></div>` : '';
  const chips = [];
  if (r.quiz) chips.push(badge(r.err === 0, r.err === 0 ? 'Contrôle : aucune erreur' : 'Contrôle : ' + r.err + ' erreur(s)'), badge(!r.warn, r.warn ? r.warn + ' avertissement(s)' : 'Aucun avertissement'));
  if (r.fiche) chips.push(badge(true, `Fiche · ${r.secs} sections`));
  if (r.cartes) chips.push(badge(true, `Cartes · ${r.cartes}`));
  const dates = [r.qmod ? 'Questions modifiées le ' + fr(r.qmod) : '', r.fmod ? 'Fiche modifiée le ' + fr(r.fmod) : ''].filter(Boolean).join(' · ');
  const sv = r.s && r.s.verifie ? `Référentiel vérifié le <b>${fr(r.s.verifie)}</b>${r.s.ref ? ` · <a href="${esc(r.s.ref)}" target="_blank" rel="noopener">référentiel</a>` : ''}${r.s.note ? ' · ' + esc(r.s.note) : ''}` : 'Référentiel officiel : <i>vérification à renseigner</i>';
  return `<article class="c"><h3><a href="${r.d}/">${esc(r.name)}</a>${r.code ? ` <small>${esc(r.code)}</small>` : ''}</h3><div class="ms">${q}</div><div class="ch">${chips.join('')}</div><p class="d">${dates || '—'}</p><p class="d">${sv}</p></article>`;
}
const today = new Date().toISOString().slice(0, 10);
const html = `<!doctype html>
<html lang="fr">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<meta name="theme-color" content="#1a5c9a">
<link rel="icon" href="data:image/svg+xml,%3Csvg%20xmlns=%22http://www.w3.org/2000/svg%22%20viewBox=%220%200%2032%2032%22%3E%3Ctext%20y=%2228%22%20font-size=%2228%22%3E🗂%3C/text%3E%3C/svg%3E">
<title>État des contenus</title>
<style>
:root{--paper:#f4f6f8;--sheet:#fff;--ink:#15202b;--muted:#5b6876;--line:#d9e0e7;--accent:#1a5c9a;--ok:#1d7a4f;--ok-soft:#e3f3ea;--wa:#9a5b00;--wa-soft:#fdf0d9;color-scheme:light}
@media (prefers-color-scheme:dark){:root:not([data-theme="light"]){--paper:#0b0f14;--sheet:#111820;--ink:#dce8f2;--muted:#8097ae;--line:#1e2d3e;--accent:#60aaee;--ok:#5ccf95;--ok-soft:#163327;--wa:#f0b35a;--wa-soft:#3a2a10;color-scheme:dark}}
:root[data-theme="dark"]{--paper:#0b0f14;--sheet:#111820;--ink:#dce8f2;--muted:#8097ae;--line:#1e2d3e;--accent:#60aaee;--ok:#5ccf95;--ok-soft:#163327;--wa:#f0b35a;--wa-soft:#3a2a10;color-scheme:dark}
*{box-sizing:border-box}
body{margin:0;background:var(--paper);color:var(--ink);font:15px/1.5 "Public Sans",system-ui,sans-serif;padding-block:16px 56px;padding-left:max(16px,env(safe-area-inset-left,0px));padding-right:max(16px,env(safe-area-inset-right,0px))}
.wrap{max-width:980px;margin:0 auto}a{color:var(--accent)}
.top a{font-size:.85rem;color:var(--muted);text-decoration:none}
h1{font:700 1.7rem "Bricolage Grotesque",system-ui,sans-serif;margin:8px 0}
h2{font:700 1.1rem "Bricolage Grotesque",system-ui,sans-serif;margin:26px 0 10px}
.lead{color:var(--muted);margin:0 0 14px}
.sum{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin:14px 0}
.sum div{background:var(--sheet);border:1px solid var(--line);border-radius:10px;padding:10px 12px}.sum b{display:block;font-size:1.5rem}.sum span{color:var(--muted);font-size:.8rem}
.g{display:grid;grid-template-columns:repeat(auto-fill,minmax(290px,1fr));gap:12px}
.c{background:var(--sheet);border:1px solid var(--line);border-radius:12px;padding:12px 14px;min-width:0}
.c h3{margin:0 0 8px;font-size:1rem}.c h3 a{text-decoration:none;color:var(--ink)}.c h3 small{color:var(--muted);font-weight:500}
.ms{display:flex;gap:14px;flex-wrap:wrap}.m b{display:block;font-size:1.15rem}.m span{color:var(--muted);font-size:.74rem}
.ch{display:flex;gap:6px;flex-wrap:wrap;margin:8px 0}
.b{font-size:.74rem;border-radius:999px;padding:2px 9px;border:1px solid}.b.ok{color:var(--ok);background:var(--ok-soft);border-color:var(--ok)}.b.wa{color:var(--wa);background:var(--wa-soft);border-color:var(--wa)}
.d{margin:2px 0;color:var(--muted);font-size:.8rem}
.foot{color:var(--muted);font-size:.8rem;margin-top:26px}
</style>
</head>
<body>
<div class="wrap">
<div class="top"><a href="./">← Accueil</a></div>
<h1>🗂 État des contenus</h1>
<p class="lead">Où en est chaque cours : volume, qualité contrôlée automatiquement, dates de modification. Page générée le ${fr(today)} par <code>node scripts/build_status.js</code>.</p>
<div class="sum"><div><b>${quiz.length}</b><span>cours avec quiz</span></div><div><b>${tot}</b><span>questions au total</span></div><div><b>${quiz.reduce((a, r) => a + (r.err || 0), 0)}</b><span>erreurs détectées</span></div><div><b>${quiz.reduce((a, r) => a + (r.warn || 0), 0)}</b><span>avertissements</span></div><div><b>${rows.filter(r => r.cartes).length}</b><span>cours avec cartes mentales</span></div></div>
<h2>Cours avec quiz</h2>
<div class="g">${quiz.map(card).join('')}</div>
<h2>Cours sans quiz (fiches et pratique)</h2>
<div class="g">${docs.map(card).join('')}</div>
<p class="foot">Un avertissement n'est pas une erreur : explication courte, énoncé répété ou compteur affiché à corriger. La date de vérification du référentiel officiel se renseigne dans <code>contenus-suivi.json</code> (dossier, date, lien), puis on relance le script.</p>
</div>
<script src="engine/theme.js"></script>
</body>
</html>`;
fs.writeFileSync(path.join(root, 'contenus.html'), html);
console.log('contenus.html :', rows.length, 'cours,', tot, 'questions');
