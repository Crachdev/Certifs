/**
 * Service Worker — Certifs Quiz
 * Stratégie : Network-first avec cache de secours pour les assets statiques.
 * Permet l'installation PWA + notifications push (Feature 12).
 */

const CACHE_NAME = 'certifs-v189';
// Contenu synchronisé hors ligne : jamais purgé lors d'une mise à jour
const CONTENT_CACHE = 'certifs-content';

// Assets à précacher au premier install (shell complet)
const PRECACHE = [
  // aws-devops-pro
  "/Certifs/aws-devops-pro/index.html",
  "/Certifs/aws-devops-pro/questions.js",
  "/Certifs/aws-devops-pro/fiche.html",
  "/Certifs/aws-devops-pro/cartes.html",
  // aws-security-specialty
  "/Certifs/aws-security-specialty/cartes.html",
  // aws-soa-c03
  "/Certifs/aws-soa-c03/index.html",
  "/Certifs/aws-soa-c03/questions.js",
  "/Certifs/aws-soa-c03/fiche.html",
  "/Certifs/aws-soa-c03/cartes.html",
  // docker-dca
  "/Certifs/docker-dca/index.html",
  "/Certifs/docker-dca/questions.js",
  "/Certifs/docker-dca/fiche.html",
  "/Certifs/docker-dca/cartes.html",
  // kubernetes-cka
  "/Certifs/kubernetes-cka/index.html",
  "/Certifs/kubernetes-cka/questions.js",
  "/Certifs/kubernetes-cka/fiche.html",
  "/Certifs/kubernetes-cka/cartes.html",
  // gitlab
  "/Certifs/gitlab/index.html",
  "/Certifs/gitlab/fiche.html",
  "/Certifs/gitlab/cartes.html",
  // jenkins
  "/Certifs/jenkins/index.html",
  "/Certifs/jenkins/fiche.html",
  "/Certifs/jenkins/cartes.html",
  // pipeline-labo
  "/Certifs/pipeline-labo/index.html",
  "/Certifs/pipeline-labo/fiche.html",
  "/Certifs/pipeline-labo/cartes.html",
  // terraform-proxmox
  "/Certifs/terraform-proxmox/index.html",
  "/Certifs/terraform-proxmox/fiche.html",
  "/Certifs/terraform-proxmox/cartes.html",
  // ansible
  "/Certifs/ansible/index.html",
  "/Certifs/ansible/fiche.html",
  "/Certifs/ansible/cartes.html",
  // proxmox-devops
  "/Certifs/proxmox-devops/index.html",
  "/Certifs/proxmox-devops/fiche.html",
  "/Certifs/proxmox-devops/cartes.html",
  // proxmox-ve
  "/Certifs/proxmox-ve/index.html",
  "/Certifs/proxmox-ve/fiche.html",
  "/Certifs/proxmox-ve/cartes.html",
  "/Certifs/proxmox-ve/runbook.html",
  "/Certifs/proxmox-ve/glossaire.html",
  // ps-az040
  "/Certifs/ps-az040/index.html",
  "/Certifs/ps-az040/fiche.html",
  "/Certifs/ps-az040/cartes.html",
  // terraform-associate
  "/Certifs/terraform-associate/index.html",
  "/Certifs/terraform-associate/questions.js",
  "/Certifs/terraform-associate/fiche.html",
  "/Certifs/terraform-associate/cartes.html",
  "/Certifs/",
  "/Certifs/index.html",
  "/Certifs/search.html",
  "/Certifs/aide-memoire.html",
  "/Certifs/cas-pratiques.html",
  "/Certifs/contenus.html",
  "/Certifs/search-index.json",
  "/Certifs/engine/quiz.js",
  "/Certifs/engine/theme.js",
  "/Certifs/engine/cartes-srs.js",
  "/Certifs/engine/cursor.css",
  "/Certifs/engine/cursor-aws.css",
  "/Certifs/engine/cursor-ms.css",
  "/Certifs/engine/cursor-k8s.css",
  "/Certifs/engine/cursor-itil.css",
  "/Certifs/engine/cursor-devops.css",
  "/Certifs/engine/cursor-tf.css",
  "/Certifs/engine/cursor-gh.css",
  "/Certifs/engine/cursor-gcp.css",
  "/Certifs/engine/cursor-claude.css",
  "/Certifs/stats/index.html",
  "/Certifs/engine/notifications.js",
  "/Certifs/icons/icon-192.png",
  "/Certifs/icons/apple-touch-icon.png",
  "/Certifs/icons/icon-512.png",
  "/Certifs/manifest.json",
  // AI-900 (retirée)
  "/Certifs/ai-900-azure-ai-fundamentals/index.html",
  "/Certifs/ai-900-azure-ai-fundamentals/questions.js",
  "/Certifs/ai-900-azure-ai-fundamentals/fiche.html",
  "/Certifs/ai-900-azure-ai-fundamentals/cartes.html",
  // AI-901
  "/Certifs/ai-901-azure-ai-fundamentals/index.html",
  "/Certifs/ai-901-azure-ai-fundamentals/questions.js",
  "/Certifs/ai-901-azure-ai-fundamentals/fiche.html",
  "/Certifs/ai-901-azure-ai-fundamentals/cartes.html",
  // AWS AI Practitioner
  "/Certifs/aws-ai-practitioner/index.html",
  "/Certifs/aws-ai-practitioner/questions.js",
  "/Certifs/aws-ai-practitioner/fiche.html",
  "/Certifs/aws-ai-practitioner/cartes.html",
  // Claude CCAO-F
  "/Certifs/claude-ccao-f/index.html",
  "/Certifs/claude-ccao-f/questions.js",
  "/Certifs/claude-ccao-f/fiche.html",
  "/Certifs/claude-ccao-f/cartes.html",
  "/Certifs/claude-ccao-f/plan14.html",
  // ITIL 5 Foundation
  "/Certifs/itil-foundation-v5/index.html",
  "/Certifs/itil-foundation-v5/questions.js",
  "/Certifs/itil-foundation-v5/fiche.html",
  "/Certifs/itil-foundation-v5/plan14.html",
  "/Certifs/itil-foundation-v5/cartes.html",
  "/Certifs/kcna/index.html",
  "/Certifs/kcna/questions.js",
  "/Certifs/kcna/fiche.html",
  "/Certifs/kcna/cartes.html",
  "/Certifs/kcna/plan14.html",
  // DevOps Foundation
  "/Certifs/devops-foundation/index.html",
  "/Certifs/devops-foundation/questions.js",
  "/Certifs/devops-foundation/fiche.html",
  "/Certifs/devops-foundation/cartes.html",
  // AWS CLF-C02
  "/Certifs/aws-clf-c02/index.html",
  "/Certifs/aws-clf-c02/questions.js",
  "/Certifs/aws-clf-c02/fiche.html",
  "/Certifs/aws-clf-c02/cartes.html",
  // VMware vSphere 8
  "/Certifs/vmware-vsphere8/index.html",
  "/Certifs/vmware-vsphere8/questions.js",
  "/Certifs/vmware-vsphere8/fiche.html",
  "/Certifs/vmware-vsphere8/cartes.html",
  // AZ-802
  "/Certifs/az-802-windows-server/index.html",
  "/Certifs/az-802-windows-server/questions.js",
  "/Certifs/az-802-windows-server/fiche.html",
  "/Certifs/az-802-windows-server/cartes.html",
  // AZ-900
  "/Certifs/az-900-azure-fundamentals/index.html",
  "/Certifs/az-900-azure-fundamentals/questions.js",
  "/Certifs/az-900-azure-fundamentals/fiche.html",
  "/Certifs/az-900-azure-fundamentals/cartes.html",
  // GitHub Foundations
  "/Certifs/github-foundations/index.html",
  "/Certifs/github-foundations/questions.js",
  "/Certifs/github-foundations/fiche.html",
  "/Certifs/github-foundations/cartes.html",
  // Google Cloud Digital Leader
  "/Certifs/google-cloud-digital-leader/index.html",
  "/Certifs/google-cloud-digital-leader/questions.js",
  "/Certifs/google-cloud-digital-leader/fiche.html",
  "/Certifs/google-cloud-digital-leader/cartes.html",
  // MS-900
  "/Certifs/ms-900-microsoft-365/index.html",
  "/Certifs/ms-900-microsoft-365/questions.js",
  "/Certifs/ms-900-microsoft-365/fiche.html",
  "/Certifs/ms-900-microsoft-365/cartes.html",
  // SC-900
  "/Certifs/sc-900-security-compliance-identity/index.html",
  "/Certifs/sc-900-security-compliance-identity/questions.js",
  "/Certifs/sc-900-security-compliance-identity/fiche.html",
  "/Certifs/sc-900-security-compliance-identity/cartes.html",
  // AWS SAA-C03
  "/Certifs/aws-saa-c03/index.html",
  "/Certifs/aws-saa-c03/questions.js",
  "/Certifs/aws-saa-c03/fiche.html",
  "/Certifs/aws-saa-c03/cartes.html",
  // AWS Security Specialty
  "/Certifs/aws-security-specialty/index.html",
  "/Certifs/aws-security-specialty/questions.js",
  "/Certifs/aws-security-specialty/fiche.html"
];

/* ── Install ── */
self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(PRECACHE))
      .then(() => self.skipWaiting())
      .catch(() => self.skipWaiting()) // ne pas bloquer si un asset manque
  );
});

/* ── Activate ── */
self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE_NAME && k !== CONTENT_CACHE).map(k => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

/* ── Fetch : Network-first, fallback cache ── */
self.addEventListener("fetch", event => {
  // Ne pas intercepter les requêtes non-GET ni les API Firebase
  if (event.request.method !== "GET") return;
  if (event.request.url.includes("firestore") || event.request.url.includes("firebase")) return;
  if (event.request.url.includes("fonts.googleapis") || event.request.url.includes("fonts.gstatic")) return;

  event.respondWith(
    fetch(event.request)
      .then(response => {
        // Mettre en cache si réponse valide
        if (response && response.status === 200 && response.type !== "opaque") {
          const clone = response.clone();
          caches.open(CONTENT_CACHE).then(cache => cache.put(event.request, clone));
        }
        return response;
      })
      .catch(() => caches.match(event.request).then(r => r || (event.request.mode === "navigate"
        ? new Response('<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><body style="font:16px system-ui;padding:2rem;background:#fff;color:#111"><h2>Hors ligne</h2><p>Cette page n\'a pas été synchronisée. Reconnecte-toi, ouvre l\'accueil puis touche « Synchroniser ».</p><p><a href="/Certifs/">Retour à l\'accueil</a></p>',{headers:{"Content-Type":"text/html; charset=utf-8"}})
        : Response.error())))
  );
});

/* ── Push notifications (Feature 12) ── */
self.addEventListener("message", event => {
  if (!event.data || event.data.type !== "SHOW_NOTIF") return;
  const { title, body, url } = event.data;
  event.waitUntil(
    self.registration.showNotification(title, {
      body: body || "Clique pour réviser →",
      icon: "/Certifs/icons/icon-192.png",
      badge: "/Certifs/icons/icon-192.png",
      tag: "certifs-daily-" + (event.data.certKey || ""),
      requireInteraction: false,
      data: { url }
    })
  );
});

self.addEventListener("notificationclick", event => {
  event.notification.close();
  const url = (event.notification.data && event.notification.data.url) || "/Certifs/";
  event.waitUntil(
    clients.matchAll({ type: "window", includeUncontrolled: true }).then(list => {
      for (const client of list) {
        if (client.url.includes("/Certifs/") && "focus" in client) {
          client.navigate(url);
          return client.focus();
        }
      }
      if (clients.openWindow) return clients.openWindow(url);
    })
  );
});
