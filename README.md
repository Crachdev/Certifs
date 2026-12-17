# Certifs — Outil de révision certifications

> **Droits réservés.** Ce projet n'est pas libre de droits : aucune autorisation n'est donnée de copier, redistribuer, modifier ou réutiliser son contenu (questions, explications, fiches, code) sans accord écrit. Voir le fichier [LICENSE](LICENSE).

Révision rapide de certifications éditeurs avec quiz interactifs générés depuis la documentation officielle.

## Contenu par famille

L'accueil regroupe le contenu en 9 familles. Deux types de cartes : **🎓 Certification** (quiz, fiche et plan d'examen) et **📘 Fiche de révision** (révision sans examen).

| Famille | Contenu |
|---|---|
| Microsoft Windows Server | 🎓 AZ-802 (750 q) · 📘 PowerShell AZ-040 |
| Microsoft Azure | 🎓 AZ-900, AI-901, SC-900, MS-900 (350 q chacune) · à venir : AZ-104 |
| AWS | 🎓 CLF-C02 (419), AI Practitioner (350), SAA-C03 (1500), SCS-C02 (750), DOP-C02 (327), SOA-C03 (750) |
| Google Cloud | 🎓 Cloud Digital Leader (353) · à venir : Generative AI Leader |
| Anthropic | 🎓 Claude Certified Associate CCAO-F (393) |
| ITIL | 🎓 ITIL 5 Foundation (519, 10 jours) |
| DevOps | 🎓 GitHub Foundations (400), Terraform (250), CKA (250), Docker DCA (250), KCNA (360), DevOps Foundation (421) |
| SysOps | 🎓 VMware vSphere 8 VCP-DCV (329, fiche + labos + commandes) · 📘 Proxmox VE (avec labo PBS), Proxmox DevOps, Ansible (avec AWX), Linux, Kubernetes, RKE2 et Rancher |
| Réseau & sécurité | à venir : CCNA |
| Lab Infra SysOps | 📘 Parcours Proxmox et DevOps, Git et CI/CD, Terraform sur Proxmox, Supervision, Labo IaC, GitLab et Runner, Jenkins, Pipeline CI/CD de bout en bout |
| Archives | AI-900 (retirée, remplacée par AI-901) |

## Structure

Chaque dossier de certification contient :
- `index.html` — quiz interactif autonome (aucune dépendance, fonctionne hors-ligne)
- Questions originales écrites depuis la documentation officielle, jamais copiées depuis des dumps

## Utilisation

Ouvrir `index.html` directement dans un navigateur, ou accéder via GitHub Pages :
👉 https://crachdev.github.io/Certifs/aws-clf-c02/

## Contrôle qualité

`node scripts/verifier.js` contrôle toutes les banques de questions (identifiants uniques, réponses valides, explications complètes, compteurs cohérents) ; à lancer avant chaque publication. Pour un seul dossier : `node scripts/verifier.js aws-clf-c02`.
