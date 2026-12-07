# Portfolio — Ahmed Ghfiri

Portfolio personnel d'**Ahmed Ghfiri**, élève ingénieur en mécatronique à ESPRIT (Tunis) :
systèmes embarqués, robotique, drones et automatisation.

**Site en ligne : [www.ahmedghfiri.com](https://www.ahmedghfiri.com)**

[![Déployé sur Vercel](https://img.shields.io/badge/déployé%20sur-Vercel-000?logo=vercel)](https://www.ahmedghfiri.com)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-7-646CFF?logo=vite&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178C6?logo=typescript&logoColor=white)

---

## Sommaire

1. [Fonctionnalités](#fonctionnalités)
2. [Technologies](#technologies)
3. [Structure du projet](#structure-du-projet)
4. [Lancer le site en local](#lancer-le-site-en-local)
5. [Modifier le contenu](#modifier-le-contenu)
6. [Assistant (chatbot)](#assistant-chatbot)
7. [Mettre le site à jour en ligne](#mettre-le-site-à-jour-en-ligne)
8. [Déploiement Vercel](#déploiement-vercel)
9. [Statistiques de visite](#statistiques-de-visite)
10. [Crédits et licences](#crédits-et-licences)
11. [Contact](#contact)

---

## Fonctionnalités

- **Intro vidéo** avec l'animation « hello » au premier chargement (une fois par onglet),
  et une image de remplacement si la lecture automatique est bloquée sur téléphone.
- **Bilingue français / anglais** avec un bouton FR / EN ; le choix est mémorisé.
- **Mode sombre / mode clair** ; le choix est mémorisé.
- **Fond photo animé** qui suit le défilement de la page.
- **Responsive** : menu hamburger plein écran, mise en page sur une colonne sur téléphone,
  deux colonnes sur tablette.
- **Stack technique** en menus dépliables, avec les logos officiels en couleur.
- **Sections** : À propos, Expertise, Projets, Expérience, Formation & engagement,
  Certifications, Stack technique, Contact.
- **Méthode de résolution** : sous chaque projet, un schéma interactif des étapes suivies
  (conception, simulation, firmware, essais…). Un clic sur une étape affiche son détail.
- **Contact** : e-mail, WhatsApp, GitHub et LinkedIn cliquables.
- **Assistant (chatbot)** : bouton « Une question ? » en bas à droite, qui répond aux
  recruteurs en français ou en anglais à partir du contenu du portfolio.

## Technologies

| Rôle | Outil |
|---|---|
| Interface | React 19 + TypeScript |
| Outil de build | Vite 7 |
| Styles | CSS (variables dans `:root`) + Tailwind CSS 4 |
| Icônes | lucide-react |
| Statistiques | @vercel/analytics |
| Hébergement | Vercel (déploiement automatique depuis GitHub) |

## Structure du projet

```
├── index.html              Page d'entrée (titre, description, balise viewport)
├── api/
│   └── chat.ts             Fonction Vercel du chatbot (connexion optionnelle à une IA)
├── public/
│   ├── frames/             240 images du fond animé (frame_001.jpg … frame_240.jpg)
│   ├── logos/              Logos des outils de la section Stack technique
│   ├── schools/            Logos des écoles de la section Formation
│   └── cv/                 CV en PDF : général + un par domaine, en français et en anglais
├── src/
│   ├── main.tsx            Point d'entrée : intro + site + statistiques Vercel
│   ├── App.tsx             Structure de toutes les sections du site
│   ├── i18n.ts             TOUS les textes du site, en français et en anglais
│   ├── ChatWidget.tsx      Fenêtre du chatbot (bouton, messages, saisie)
│   ├── chat/
│   │   ├── knowledge/      BASE DE DONNÉES du chatbot : knowledge.fr.md + knowledge.en.md
│   │   ├── knowledge.ts    Lecture de la base (sections, tableaux, listes)
│   │   ├── knowledge.generated.ts  Copie de la base, générée automatiquement
│   │   ├── profile.ts      Coordonnées citées par le chatbot
│   │   └── localAnswers.ts Réponses intégrées du chatbot (mots-clés → réponse)
│   ├── SplashScreen.tsx    Intro vidéo « hello »
│   ├── index.css           Styles, couleurs et tailles (variables dans :root)
│   └── vite-env.d.ts       Types Vite (import de fichiers .mp4, .jpg…)
├── vedio/
│   ├── mov vedio .mp4      Vidéo de l'intro (H.264 720p, optimisée pour le web)
│   └── intro-poster.jpg    Première image de la vidéo (image de remplacement)
├── scripts/
│   └── build-knowledge.mjs Génère knowledge.generated.ts à partir des fichiers .md
├── package.json            Dépendances et commandes npm
└── vite.config.ts          Configuration Vite
```

## Lancer le site en local

Prérequis : [Node.js](https://nodejs.org) version 20 ou plus.

```bash
npm install        # installer les dépendances (une seule fois)
npm run dev        # lancer le site sur http://localhost:5173
```

Autres commandes :

```bash
npm run build      # créer la version de production dans le dossier dist/
npm run preview    # tester localement la version de production
```

> L'intro ne s'affiche qu'une fois par onglet. Pour la revoir, ouvre un nouvel onglet.

## Modifier le contenu

### Textes (français et anglais)

Tous les textes sont dans **`src/i18n.ts`**, avec un bloc `fr` et un bloc `en`.
Pour changer un texte, modifie-le **dans les deux blocs**.

| Section | Clé dans `i18n.ts` |
|---|---|
| Accueil (titre, accroche) | `hero` |
| À propos | `about` |
| Expertise | `expertise` (+ CV ciblé de chaque ligne dans `expertiseCv`, en haut de `i18n.ts`, même ordre que `expertise.items`) |
| Boutons de téléchargement des CV | `cv` (textes) ; fichiers dans `public/cv/` : `Ahmed_Ghfiri_CV_FR.pdf` et `_EN.pdf` (général, section Contact), `Ahmed_Ghfiri_CV_<Domaine>_FR.pdf` et `_EN.pdf` (ciblés, section Expertise). Pour mettre un CV à jour, remplace le PDF en gardant le même nom. |
| Projets | `projects` (+ titres et liens GitHub dans `projectInfo`, en haut de `i18n.ts`) |
| Étapes de la méthode d'un projet | `projects.items[n].steps` : `icon`, `title`, `detail`, `points` (icônes disponibles : type `StepIcon` dans `i18n.ts`, dessin dans `src/ProjectSteps.tsx`) |
| Expérience | `experience` |
| Formation & engagement | `education` (+ logos des écoles dans `schoolLogos`, en haut de `i18n.ts`, même ordre que `formationItems` ; images dans `public/schools/`) |
| Certifications | `certifications` |
| Stack technique | `stack` |
| Contact | `contact` |
| Bas de page | `footer` |
| Assistant (chatbot) | `chat` |

### Ajouter un outil à la Stack technique

1. Ajoute son nom dans la bonne catégorie de `stack.groups`, dans `src/i18n.ts` (FR et EN).
2. Pour afficher son logo, mets l'image (SVG ou PNG à fond transparent) dans `public/logos/`,
   puis ajoute une ligne dans `toolLogos`, dans `src/App.tsx` :
   ```ts
   'Nom de l’outil': 'nom-du-fichier.svg',
   ```
   Sans logo, l'outil affiche automatiquement sa première lettre dans un carré cyan.

### Ajouter l'image d'un certificat

La section Certifications affiche une miniature par certificat ; un clic l'ouvre en plein
écran. Seules des images sont publiées,
jamais les PDF.

1. Mets deux images dans `public/certificates/` : `nom.webp` (environ 1600 px de large) et
   `nom-thumb.webp` (environ 360 px).
2. Dans `src/i18n.ts`, ajoute `'nom'` en 5e valeur de la ligne du certificat (FR et EN).
   Sans cette valeur, la ligne s'affiche sans image.

**Avant de publier une image, masque toute donnée personnelle** (numéro de CIN, date de
naissance, adresse). Les relevés de notes, diplômes, passeport et documents ISET / ESPRIT
ne sont pas publiés.

### Couleurs, polices et tailles

Toutes les valeurs sont regroupées en haut de **`src/index.css`**, dans `:root`
(mode sombre) et `:root[data-theme="light"]` (mode clair) : `--accent`, `--text`, `--bg`,
`--fs-body`, `--gutter`, etc.

### Vidéo de l'intro

Remplace `vedio/mov vedio .mp4` en gardant le même nom. Pour qu'elle démarre vite sur
téléphone, encode-la en H.264 avec l'index au début du fichier :

```bash
ffmpeg -i ma-video.mp4 -an -c:v libx264 -profile:v main -crf 25 -vf "scale=1280:720" -movflags +faststart "vedio/mov vedio .mp4"
ffmpeg -i "vedio/mov vedio .mp4" -frames:v 1 -q:v 4 vedio/intro-poster.jpg
```

## Assistant (chatbot)

Le bouton **« Une question ? »** ouvre un assistant qui répond aux recruteurs (profil,
projets, compétences, stages, formation, disponibilité, contact), en français ou en anglais
selon la langue de la question.

**Il ne dit que ce qui est écrit dans sa base de données**,
`src/chat/knowledge/knowledge.fr.md` (et sa traduction `knowledge.en.md`, utilisée pour les
questions en anglais). Si la réponse n'y figure pas (salaire, visa, âge…), il le dit et
renvoie vers ton e-mail.

### Mettre à jour la base de données

1. Modifie `src/chat/knowledge/knowledge.fr.md`, puis reporte le changement dans
   `knowledge.en.md` (mêmes sections, même ordre, mêmes numéros).
2. Lance `npm run build` (ou `npm run dev`) : `knowledge.generated.ts` est régénéré.
3. `git add .`, `git commit -m "…"`, `git push`.

Ce que l'assistant ne lit jamais dans ces fichiers :

- les champs encore marqués `[À COMPLÉTER]` ou `[À VÉRIFIER]` (`[TO COMPLETE]`, `[TO VERIFY]`) ;
- les sections 12 (SEO) et 13 (liste « à compléter ») ;
- les notes écrites en citation `> …` (sauf un vrai témoignage, qui commence par « ou —) ;
- les lignes « texte → cible » (boutons du site).

Les technologies de la ligne **« non pratiqué »** (section 6) sont annoncées comme non
pratiquées si un recruteur pose la question.

Il fonctionne de deux façons :

| Mode | Quand | Comment |
|---|---|---|
| Réponses intégrées | Par défaut, sans rien configurer | `src/chat/localAnswers.ts` reconnaît le sujet de la question par mots-clés (une faute de frappe est tolérée) ; sinon il cherche les mots de la question dans toute la base de données. Gratuit, instantané, rien n'est envoyé à un serveur. |
| IA | Si `ANTHROPIC_API_KEY` est définie sur Vercel | `api/chat.ts` envoie la question et la base de données à **Claude Haiku 5.5** (API Anthropic). Il répond seulement avec les informations du site ; sinon il donne l'e-mail, le WhatsApp et le LinkedIn d'Ahmed. Si l'IA ne répond pas, les réponses intégrées prennent le relais. |

### Activer l'IA (optionnel)

1. Crée une clé sur [console.anthropic.com](https://console.anthropic.com) → *API Keys*.
   Fixe aussi un **plafond de dépenses mensuel** (*Settings* → *Limits*) pour ne jamais payer plus que prévu.
2. Sur Vercel : projet → *Settings* → *Environment Variables*, ajoute :

   | Variable | Valeur |
   |---|---|
   | `ANTHROPIC_API_KEY` | la clé secrète (obligatoire) |

3. Redéploie le site (*Deployments* → *Redeploy*).

En local, copie `.env.example` en `.env.local` et remplis la clé : `npm run dev` sert alors
`/api/chat` comme Vercel. **Ne mets jamais la clé dans le code** et ne la préfixe pas par
`VITE_` : elle serait visible dans le navigateur.

La fonction limite la longueur des questions, le nombre de requêtes par visiteur
(20 par 10 minutes) et refuse les appels venant d'un autre site.

### Ajuster les réponses

- **Textes de la fenêtre** (titre, message d'accueil, questions suggérées) : clé `chat` de
  `src/i18n.ts`.
- **Coordonnées** citées par l'assistant : `contactInfo`, dans `src/chat/profile.ts`
  (à garder identiques à celles de la section Contact de `App.tsx`).
- **Nouveau sujet ou nouveaux mots-clés** : liste `topics`, dans `src/chat/localAnswers.ts`.
- **Consignes données à l'IA** : fonction `systemPrompt`, dans `api/chat.ts`.

## Mettre le site à jour en ligne

Chaque `git push` sur la branche `main` redéploie automatiquement le site sur Vercel
(environ 1 à 2 minutes) :

```bash
npm run build                          # vérifier que tout fonctionne
git add .
git commit -m "Description du changement"
git push
```

## Déploiement Vercel

- **Adresse du site** : https://www.ahmedghfiri.com
- **Dépôt GitHub** : https://github.com/Ahmedmecatronique/portfolio
- **Réglages Vercel** (détectés automatiquement) :

  | Réglage | Valeur |
  |---|---|
  | Framework | Vite |
  | Commande de build | `npm run build` |
  | Dossier de sortie | `dist` |
  | Branche de production | `main` |

- **Changer l'adresse** : sur Vercel, ouvre le projet → *Settings* → *Domains*, puis ajoute
  une autre adresse en `.vercel.app` ou ton propre nom de domaine.
- **Suivre les déploiements** : onglet *Deployments* du projet sur
  [vercel.com/dashboard](https://vercel.com/dashboard).

## Statistiques de visite

Le site utilise **Vercel Web Analytics** (`@vercel/analytics`, sans cookies).
Les statistiques se consultent dans l'onglet **Analytics** du projet sur Vercel
(à activer une fois avec le bouton *Enable*). Seules les visites du site en ligne sont
comptées, pas celles de `localhost`.

## Crédits et licences

- **Code** : © 2026 Ahmed Ghfiri. Tous droits réservés.
- **Logos des outils** : [Devicon](https://devicon.dev) (licence MIT) et
  [Simple Icons](https://simpleicons.org) (licence CC0), plus quelques logos fournis
  par l'auteur. Ce sont des marques déposées de leurs propriétaires respectifs ;
  elles servent uniquement à indiquer les outils maîtrisés.
- **Polices** : Manrope, DM Mono et Alex Brush, via [Google Fonts](https://fonts.google.com).
- **Photos et vidéo** : © Ahmed Ghfiri.
- **Modèles 3D** (`public/projects/*/*.glb`) : conçus par Ahmed Ghfiri dans SOLIDWORKS. Le bras
  contient des vis CHC ISO 4762 issues de [FreeCAD-library](https://github.com/FreeCAD/FreeCAD-library)
  (licence [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/)) ; modifications : filetage taillé
  dans SOLIDWORKS, maillage simplifié et recoloré. Les goupilles viennent de normtorial.com. Les
  roulements et le presse-étoupe téléchargés ne sont pas inclus (licences).
  Le drone du projet « Flotte multi-drones » est le **Holybro X500 V1** : modèle CAO du fabricant
  (téléchargé), et non une conception d'Ahmed Ghfiri ; maillage simplifié et recoloré.
- **Viewer 3D** : [model-viewer](https://modelviewer.dev) (Apache 2.0) et le décodeur
  [meshoptimizer](https://github.com/zeux/meshoptimizer) (MIT), servi depuis `public/vendor`.

## Contact

- **E-mail** : [ahmedghfiri1@gmail.com](mailto:ahmedghfiri1@gmail.com)
- **WhatsApp** : [+216 50 822 198](https://wa.me/21650822198)
- **LinkedIn** : [ahmed-ghfiri](https://www.linkedin.com/in/ahmed-ghfiri-63baa0298/)
- **GitHub** : [Ahmedmecatronique](https://github.com/Ahmedmecatronique)
- **Site** : [www.ahmedghfiri.com](https://www.ahmedghfiri.com)
