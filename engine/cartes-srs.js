/* Révision espacée des cartes mentales (ajout autonome, sans toucher à la page).
   Bouton « À revoir » sur chaque carte ; la carte revient demain, puis après 3, 7 et 14 jours
   si tu réponds « Je sais ». « Encore flou » remet le compteur à zéro.
   Stockage local : certifs.cartes.srs.<dossier du cours>. */
(function(){
  var cards=document.querySelectorAll('article.card');
  if(!cards.length)return;
  var DAYS=[1,3,7,14],DAY=86400000;
  var KEY='certifs.cartes.srs.'+(location.pathname.split('/').filter(Boolean).slice(-2,-1)[0]||'x');
  function load(){try{return JSON.parse(localStorage.getItem(KEY)||'{}')||{}}catch(e){return{}}}
  function save(m){try{localStorage.setItem(KEY,JSON.stringify(m))}catch(e){}}
  function dayStart(){var d=new Date();d.setHours(0,0,0,0);return d.getTime()}
  var m=load(),filter=false;
  var st=document.createElement('style');
  st.textContent='.srsbar{display:flex;gap:8px;flex-wrap:wrap;margin:10px 0}.srsbar button{font:500 .85rem var(--f-body,system-ui);border:1px solid var(--line);border-radius:999px;background:none;color:var(--muted);padding:6px 12px;cursor:pointer}.srsbar button[aria-pressed="true"]{background:var(--accent);border-color:var(--accent);color:#fff}.srsrow{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-top:8px;font:500 .78rem var(--f-body,system-ui);color:var(--muted)}.srsrow button{font:500 .78rem var(--f-body,system-ui);border:1px solid var(--line);border-radius:8px;background:none;color:var(--muted);padding:4px 9px;cursor:pointer}.srsrow .ok{border-color:var(--ok);color:var(--ok)}.srsrow .no{border-color:#c27500;color:#c27500}.srsrow .due{color:#c27500;font-weight:700}';
  document.head.appendChild(st);
  var bar=document.createElement('div');bar.className='srsbar';
  var fb=document.createElement('button');fb.type='button';fb.setAttribute('aria-pressed','false');
  bar.appendChild(fb);
  var anchor=document.querySelector('.chips');anchor.parentNode.insertBefore(bar,anchor);
  function isDue(e){return e&&e.due<=Date.now()}
  function count(){var n=0;for(var k in m)if(document.getElementById(k)&&isDue(m[k]))n++;return n}
  function render(){
    fb.textContent='🔁 À revoir aujourd\'hui ('+count()+')';
    fb.setAttribute('aria-pressed',filter);
    cards.forEach(function(c){
      var e=m[c.id],row=c.querySelector('.srsrow');
      if(!row){row=document.createElement('div');row.className='srsrow';c.appendChild(row)}
      row.innerHTML='';
      function btn(t,cls,fn){var b=document.createElement('button');b.type='button';b.textContent=t;if(cls)b.className=cls;b.onclick=function(){fn();save(m);render()};row.appendChild(b)}
      if(!e){btn('🔁 À revoir','',function(){m[c.id]={b:0,due:dayStart()}})}
      else if(isDue(e)){
        var s=document.createElement('span');s.className='due';s.textContent='À revoir aujourd\'hui';row.appendChild(s);
        btn('✓ Je sais','ok',function(){if(e.b>=DAYS.length-1)delete m[c.id];else m[c.id]={b:e.b+1,due:dayStart()+DAYS[e.b+1]*DAY}});
        btn('✗ Encore flou','no',function(){m[c.id]={b:0,due:dayStart()+DAYS[0]*DAY}});
      }else{
        var j=Math.max(1,Math.ceil((e.due-Date.now())/DAY));
        var t=document.createElement('span');t.textContent='Prochaine révision dans '+j+' j';row.appendChild(t);
        btn('Retirer','',function(){delete m[c.id]});
      }
      c.style.display=(filter&&!isDue(e))?'none':'';
    });
    document.querySelectorAll('main section').forEach(function(s){
      var any=false;s.querySelectorAll('article.card').forEach(function(c){if(c.style.display!=='none')any=true});
      s.style.display=any?'':'none';
    });
  }
  fb.onclick=function(){filter=!filter;render()};
  render();
})();
