/**
 * Rappels quotidiens (multi-rappels) — Web Notifications API
 * Limite : sans serveur, un rappel ne part que si le site est ouvert
 * à partir de l'heure choisie (visite-déclenchée). Pour un rappel app fermée,
 * utiliser l'app Rappels de l'appareil.
 */
(function(){
  "use strict";
  const NOTIF_KEY="certifs.notif";
  const NOTIF_FIRED="certifs.notif.fired2";

  // slug du dossier -> [label, icône]
  const CERTS={
    "aws-clf-c02":["AWS Cloud Practitioner (CLF-C02)","🟠"],
    "aws-ai-practitioner":["AWS AI Practitioner","🧠"],
    "aws-saa-c03":["AWS Solutions Architect Associate","🟠"],
    "aws-soa-c03":["AWS SysOps Administrator","🟠"],
    "aws-security-specialty":["AWS Security Specialty","🔐"],
    "aws-devops-pro":["AWS DevOps Professional","♾️"],
    "itil-foundation-v5":["ITIL 5 Foundation","📋"],
    "devops-foundation":["DevOps Foundation","♾️"],
    "kcna":["KCNA Kubernetes & Cloud Native","☸️"],
    "kubernetes-cka":["Kubernetes CKA","☸️"],
    "docker-dca":["Docker DCA","🐳"],
    "terraform-associate":["Terraform Associate","🏗️"],
    "github-foundations":["GitHub Foundations","🐙"],
    "az-802-windows-server":["AZ-802 Windows Server","🪟"],
    "az-900-azure-fundamentals":["AZ-900 Azure Fundamentals","☁️"],
    "ai-900-azure-ai-fundamentals":["AI-900 Azure AI Fundamentals","🤖"],
    "ai-901-azure-ai-fundamentals":["AI-901 Azure AI Fundamentals","🤖"],
    "sc-900-security-compliance-identity":["SC-900 Security & Compliance","🔒"],
    "ms-900-microsoft-365":["MS-900 Microsoft 365","📧"],
    "google-cloud-digital-leader":["Google Cloud Digital Leader","🌐"],
    "claude-ccao-f":["Claude Certified Associate","✨"]
  };
  // anciennes clés -> slug
  const LEGACY={"az802.v1":"az-802-windows-server","az900.v1":"az-900-azure-fundamentals","ai901.v1":"ai-901-azure-ai-fundamentals","sc900.v1":"sc-900-security-compliance-identity","ms900.v1":"ms-900-microsoft-365","clf7.v2":"aws-clf-c02","aif.v1":"aws-ai-practitioner","gcdl.v1":"google-cloud-digital-leader","ghf.v1":"github-foundations"};

  function getPrefs(){
    let p={enabled:false,reminders:[]};
    try{
      const o=JSON.parse(localStorage.getItem(NOTIF_KEY)||"null");
      if(o){
        if(Array.isArray(o.reminders)) p={enabled:!!o.enabled,reminders:o.reminders};
        else if(o.certKey){ // migration ancien format
          p={enabled:!!o.enabled,reminders:[{cert:LEGACY[o.certKey]||o.certKey,hour:o.hour||9,minute:o.minute||0}]};
        }
      }
    }catch(e){}
    p.reminders=p.reminders.filter(r=>r&&CERTS[r.cert]);
    return p;
  }
  function savePrefs(p){try{localStorage.setItem(NOTIF_KEY,JSON.stringify(p));}catch(e){}}

  function todayKey(){const d=new Date();return d.getFullYear()+"-"+(d.getMonth()+1)+"-"+d.getDate();}
  function getFired(){try{return JSON.parse(localStorage.getItem(NOTIF_FIRED)||"{}");}catch(e){return {};}}
  function setFired(o){try{localStorage.setItem(NOTIF_FIRED,JSON.stringify(o));}catch(e){}}
  function rid(r){return r.cert+"@"+r.hour+":"+r.minute;}
  function timeReached(r){const n=new Date();return n.getHours()*60+n.getMinutes()>=r.hour*60+r.minute;}

  function baseUrl(){return window.location.origin+window.location.pathname.replace(/[^/]*$/,"");}

  function sendNotification(r){
    if(!("Notification" in window)||Notification.permission!=="granted") return;
    const [label,icon]=CERTS[r.cert];
    const url=baseUrl()+r.cert+"/";
    const msgs=[`${icon} Rappel révision — ${label}`,`📖 Aujourd'hui : ${label}`,`✏️ C'est l'heure de réviser ${label} !`,`🎯 Quelques questions ${label} ?`];
    const title=msgs[Math.floor(Math.random()*msgs.length)];
    if("serviceWorker" in navigator && navigator.serviceWorker.controller){
      navigator.serviceWorker.controller.postMessage({type:"SHOW_NOTIF",title,body:"Touche pour ouvrir le quiz →",url,certKey:r.cert});
    }else{
      const n=new Notification(title,{body:"Touche pour ouvrir le quiz →",tag:"certifs-daily-"+r.cert});
      n.onclick=function(){window.focus();window.location.href=url;n.close();};
    }
  }

  function checkAndNotify(){
    const p=getPrefs();
    if(!p.enabled||!p.reminders.length) return;
    if(!("Notification" in window)||Notification.permission!=="granted") return;
    const fired=getFired(),t=todayKey();let changed=false;
    p.reminders.forEach(r=>{
      if(fired[rid(r)]===t||!timeReached(r)) return;
      sendNotification(r);fired[rid(r)]=t;changed=true;
    });
    if(changed) setFired(fired);
  }

  function requestPermission(cb){
    if(!("Notification" in window)) return cb("unsupported");
    if(Notification.permission==="granted") return cb("granted");
    if(Notification.permission==="denied") return cb("denied");
    Notification.requestPermission().then(cb);
  }

  const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));

  function rowHtml(r){
    const opts=Object.entries(CERTS).map(([k,v])=>`<option value="${k}"${k===r.cert?" selected":""}>${v[1]} ${esc(v[0])}</option>`).join("");
    const hh=String(r.hour).padStart(2,"0"),mm=String(r.minute).padStart(2,"0");
    return `<div class="notif-row notif-rem">
      <select class="notif-select n-cert"><option value="">— Choisir —</option>${opts}</select>
      <div class="notif-time-wrap">
        <input type="number" min="0" max="23" value="${hh}" class="notif-time-input n-h" aria-label="Heure">
        <span class="notif-sep">:</span>
        <input type="number" min="0" max="59" step="5" value="${mm}" class="notif-time-input n-m" aria-label="Minutes">
        <button type="button" class="notif-chevron n-del" aria-label="Supprimer ce rappel" title="Supprimer">✕</button>
      </div></div>`;
  }

  function renderWidget(container,keepOpen){
    const prefs=getPrefs();
    const supported="Notification" in window;
    const perm=supported?Notification.permission:"unsupported";
    const on=prefs.enabled&&perm==="granted"&&prefs.reminders.length>0;
    let permMsg="";
    if(perm==="denied") permMsg=`<p class="notif-warn">⚠️ Les notifications sont bloquées. Autorise-les dans les réglages du navigateur ou de l'app installée.</p>`;
    else if(perm==="unsupported") permMsg=`<p class="notif-warn">⚠️ Ce navigateur ne supporte pas les notifications. Sur iPhone : installe le site sur l'écran d'accueil (iOS 16.4 minimum).</p>`;
    const rems=prefs.reminders.length?prefs.reminders:[{cert:"",hour:9,minute:0}];
    container.innerHTML=`
<div class="notif-widget">
  <div class="notif-header" id="notifToggleHeader">
    <span class="notif-icon">🔔</span>
    <span class="notif-title">Rappels quotidiens</span>
    <span class="notif-status ${on?"on":"off"}">${on?"Actif · "+prefs.reminders.length:"Inactif"}</span>
    <button class="notif-chevron" id="notifChevron" aria-label="Ouvrir/fermer" aria-expanded="${keepOpen}">${keepOpen?"▴":"▾"}</button>
  </div>
  <div class="notif-body" id="notifBody" ${keepOpen?"":"hidden"}>
    ${permMsg}
    <div id="notifList" style="display:grid;gap:10px">${rems.map(rowHtml).join("")}</div>
    <div class="notif-actions">
      <button type="button" id="notifAdd" class="btn-notif-off">＋ Ajouter un rappel</button>
      <button type="button" id="notifSave" class="btn-notif-save" ${!supported?"disabled":""}>${on?"✓ Enregistré — modifier":"🔔 Activer les rappels"}</button>
      ${prefs.enabled?`<button type="button" id="notifDisable" class="btn-notif-off">Désactiver</button>`:""}
    </div>
    <p class="notif-hint" style="font-size:.78rem;color:var(--muted);margin:0">Le rappel s'affiche quand tu ouvres le site après l'heure choisie. Pour être prévenu app fermée, crée aussi un rappel récurrent dans l'app Rappels de ton téléphone.</p>
  </div>
</div>`;
    const body=container.querySelector("#notifBody"),chev=container.querySelector("#notifChevron");
    container.querySelector("#notifToggleHeader").onclick=function(e){
      if(e.target.closest(".n-del")) return;
      const open=!body.hidden;body.hidden=open;chev.textContent=open?"▾":"▴";chev.setAttribute("aria-expanded",String(!open));
    };
    const list=container.querySelector("#notifList");
    list.addEventListener("click",e=>{
      const d=e.target.closest(".n-del");
      if(d){const rows=list.querySelectorAll(".notif-rem");if(rows.length>1)d.closest(".notif-rem").remove();else{rows[0].querySelector(".n-cert").value="";}}
    });
    container.querySelector("#notifAdd").onclick=function(){
      list.insertAdjacentHTML("beforeend",rowHtml({cert:"",hour:9,minute:0}));
    };
    function readRows(){
      const out=[];
      list.querySelectorAll(".notif-rem").forEach(row=>{
        const cert=row.querySelector(".n-cert").value;if(!cert) return;
        const hour=Math.max(0,Math.min(23,parseInt(row.querySelector(".n-h").value)||0));
        const minute=Math.max(0,Math.min(59,parseInt(row.querySelector(".n-m").value)||0));
        out.push({cert,hour,minute});
      });
      return out;
    }
    container.querySelector("#notifSave").onclick=function(){
      const reminders=readRows();
      if(!reminders.length){alert("Choisis au moins une certification.");return;}
      requestPermission(function(res){
        if(res==="granted"){
          savePrefs({enabled:true,reminders});
          const f=getFired();setFired({}); // réarme les rappels modifiés
          renderWidget(container,true);setTimeout(checkAndNotify,800);
        }else if(res==="denied") alert("Notifications bloquées : autorise-les dans les réglages puis réessaie.");
        else alert("Impossible d'activer les notifications sur ce navigateur.");
      });
    };
    const off=container.querySelector("#notifDisable");
    if(off) off.onclick=function(){const p=getPrefs();p.enabled=false;savePrefs(p);renderWidget(container,true);};
  }

  function init(){
    if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",()=>setTimeout(checkAndNotify,800));
    else setTimeout(checkAndNotify,800);
    const c=document.getElementById("notifWidgetContainer");
    if(c) renderWidget(c,false);
    document.addEventListener("visibilitychange",()=>{if(!document.hidden) checkAndNotify();});
  }
  window.CertifNotif={init,renderWidget,checkAndNotify,getPrefs,savePrefs,requestPermission};
  init();
})();
