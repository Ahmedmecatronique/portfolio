---
nom: Ahmed Ghfiri
titre: Élève ingénieur mécatronique — Systèmes embarqués · Drones · Robotique
localisation: Tunis, Tunisie (mobile en France)
email: ahmedghfiri1@gmail.com
telephone: "+216 50 822 198"
github: https://github.com/Ahmedmecatronique
linkedin: "[À COMPLÉTER]"
disponibilite: Stage de fin d'études (PFE) de 6 mois, début flexible entre décembre 2026 et avril 2027
langues: [Arabe (maternelle), Français (C1), Anglais (B2)]
mis_a_jour: 2026-11-27
---

# Ahmed Ghfiri — Base de données du portfolio

> Fichier source unique pour alimenter le site portfolio (sections, cartes de projets, timeline, compétences).
> Règle : ne rien inventer. Les champs `[À COMPLÉTER]` restent à remplir.

---

## 1. Hero / Accroche

**Titre principal**
Élève ingénieur en mécatronique — Systèmes embarqués, drones et robotique

**Sous-titre**
De la conception mécanique au firmware temps réel : je conçois des systèmes complets, de la carte électronique jusqu'au vol.

**Variante anglaise**
Mechatronics engineering student — Embedded systems, drones & robotics. I build complete systems end to end: mechanical design, custom PCBs, real-time firmware, embedded AI, testing and validation.

**Boutons d'action suggérés**
- Voir mes projets → `#projets`
- Télécharger mon CV → `/cv/Ahmed_Ghfiri_CV.pdf`
- GitHub → https://github.com/Ahmedmecatronique
- Me contacter → `mailto:ahmedghfiri1@gmail.com`

---

## 2. À propos

Élève ingénieur en dernière année de génie électromécanique, spécialité mécatronique, à ESPRIT Tunis (programme accrédité EUR-ACE / CTI). Mon profil est hybride : mécanique, électronique, logiciel embarqué et intelligence artificielle. Je peux mener un système de bout en bout — conception mécanique, conception de carte, firmware temps réel, perception embarquée, supervision, essais et validation.

Parti d'une licence en génie mécanique, j'ai construit mes compétences en électronique, programmation embarquée, conception de cartes, simulation et IA projet après projet. Ce que je sais faire de mieux, c'est apprendre vite et aller jusqu'au prototype qui fonctionne.

**Je recherche** un stage de fin d'études de 6 mois en France (systèmes embarqués, drones, robotique, automatisation), idéalement en laboratoire de recherche, avec pour objectif à long terme un doctorat en drones et navigation autonome.

**Qualités** : autonomie, rigueur, curiosité, apprentissage rapide, goût du terrain, communication avec des équipes pluridisciplinaires (mécanique, électronique, logiciel).

**Chiffres clés (pour bandeau de stats)**
| Valeur | Libellé |
|---|---|
| 1er | de promotion en systèmes embarqués (1re et 2e année ingénieur) |
| 9e / 33 | classement général 2025-2026 |
| 3 | projets majeurs open source (drone VTOL, bras 6 axes, contrôleur de vol) |
| 5 | stages en entreprise (2022 – 2026) |
| 7 | certifications (Dassault Systèmes, NVIDIA, MathWorks…) |

---

## 3. Projets

### 3.1 AquaWing — Drone VTOL autonome de sauvetage en mer
- **Type** : Projet CDIO d'un an, ESPRIT
- **Période** : 2025 – 2026
- **Rôle** : conception mécanique, firmware de vol, intégration mécatronique, IA embarquée, station sol
- **Dépôt** : https://github.com/Ahmedmecatronique/AquaWing
- **Tags** : `STM32` `C/C++` `Raspberry Pi` `YOLO` `OpenCV` `SolidWorks` `ANSYS` `Abaqus` `FastAPI` `GPS`
- **Résumé (carte)** : Drone VTOL qui patrouille en mer, détecte les victimes par IA (RGB + thermique) et largue automatiquement une bouée de sauvetage.
- **Détails** :
  - Conception de la cellule VTOL sous SolidWorks ; simulation aérodynamique (ANSYS) et analyse structurelle des contraintes (Abaqus) ; comparaison de profils aérodynamiques
  - Firmware de contrôle de vol temps réel sur STM32 en C/C++ : asservissement d'attitude, PID réglables en vol, gestion capteurs et moteurs
  - Protocole UART custom STM32 ↔ Raspberry Pi (trames, contrôle d'intégrité, gestion des erreurs)
  - Navigation GPS autonome par waypoints et largage automatique d'une bouée CO2, sans pilote
  - Détection de victimes en temps réel (Python, OpenCV, YOLO) : fusion caméras RGB et thermique, alerte au-delà de 85 % de confiance, heatmaps de risque de noyade
  - Intégration mécatronique : moteurs, caméras, GPS, mécanisme de largage ; packaging pour l'équilibre et le refroidissement
  - Station sol temps réel (FastAPI, WebSocket, HTML/CSS/JS, SQLite, JWT) : télémétrie, double flux vidéo, réglage des gains à distance
  - Confrontation des résultats de simulation au comportement réel lors des essais
- **Retombée** : projet présenté au 12e « Bal des Projets » ESPRIT (juin 2025) ; il m'a permis d'obtenir le stage TECHNOZOR.
- **Médias** : `[À COMPLÉTER — photos, vidéo de vol, captures station sol]`

### 3.2 Bras manipulateur 6 axes — ROS 2 / STM32
- **Type** : Projet personnel
- **Période** : 2025 – 2026
- **Dépôt** : https://github.com/Ahmedmecatronique/robot-6-axe-ros
- **Tags** : `ROS 2 Humble` `STM32F446` `FreeRTOS` `micro-ROS` `Python` `PySide6` `OpenGL` `OpenCV` `ArUco`
- **Résumé (carte)** : Pile de contrôle complète d'un bras 6 axes, de la cinématique inverse au firmware temps réel, avec jumeau numérique 3D et vision.
- **Détails** :
  - Architecture ROS 2 Humble : 10 nœuds sur Raspberry Pi 4 (Ubuntu 22.04) — cinématique, trajectoires quintiques à 100 Hz, sécurité, vision, saisie, rosbag2 ; services, actions, QoS par type de flux
  - Cinématique : modèle DH, poignet sphérique, IK analytique 8 configurations avec repli Levenberg-Marquardt, gestion des singularités et limites articulaires
  - Firmware STM32 Nucleo-F446RE (FreeRTOS + micro-ROS) : PID 1 kHz sur encodeurs, génération de pas 20 kHz pour 6 axes (NEMA 17 + A4988), homing, watchdog
  - Sûreté en couches : arrêt d'urgence avec heartbeat, watchdog de liaison 300 ms, écart de poursuite, limites à chaque niveau
  - IHM jumeau numérique 3D (PySide6/Qt, pyqtgraph, OpenGL) : robot mesuré + robot fantôme de consigne, courbes PID, onglet caméra, mode apprentissage ; trois transports (DDS natif, rosbridge WebSocket, démo)
  - Vision : ArUco et HSV, calibration caméra et main-œil (eye-to-hand)
  - Méthode : une seule source de vérité (`robot.yaml`) pour URDF, cinématique, sécurité, IHM et firmware ; 54 tests unitaires
- **Médias** : `[À COMPLÉTER — vidéo du bras en mouvement, capture de l'IHM]`

### 3.3 Contrôleur de vol quadricoptère en virgule fixe
- **Type** : Projet personnel
- **Période** : 2025 – 2026
- **Dépôt** : https://github.com/Ahmedmecatronique/firmware_drone_manuel_stm32f103c8t6
- **Tags** : `STM32F103` `C` `Virgule fixe` `PID` `IMU` `ESP32` `nRF24`
- **Résumé (carte)** : Firmware de vol complet sur un microcontrôleur sans FPU, entièrement en virgule fixe.
- **Détails** :
  - STM32F103 sans unité flottante : tout le firmware écrit en virgule fixe
  - Boucle PID à 3 000 Hz, estimation d'attitude à partir de l'IMU
  - Radiocommande nRF24 depuis un ESP32
- **Statut** : `[À VÉRIFIER — le README indique « pas encore testé sur carte ni en vol »]`

### 3.4 Machine d'irradiation de câbles automatisée (COFICAB)
- **Type** : Projet de stage industriel
- **Période** : févr. – mai 2024
- **Tags** : `SolidWorks` `Raspberry Pi 5` `Automatisation`
- **Résumé (carte)** : Conception complète d'une machine sous SolidWorks et remplacement d'une procédure manuelle par un contrôle automatisé.

### 3.5 Contrôleur de vol STM32 custom + drone sous-marin (TECHNOZOR)
- **Type** : Projet de stage R&D
- **Période** : juil. – août 2026
- **Tags** : `Altium Designer` `KiCad` `STM32` `PixHawk` `Bare metal` `AUV`
- **Résumé (carte)** : Carte de contrôle de vol conçue de zéro, mise en service bare metal et validée en vol, puis portée sur un drone sous-marin.
- Voir le détail dans la section Expérience.

---

## 4. Expérience professionnelle (timeline)

### TECHNOZOR — Tunis
**Stagiaire R&D drones et systèmes embarqués** · juil. – août 2026 (2 mois)
- Conception d'une cellule UAV et intégration mécatronique : packaging, placement des composants, câblage, contraintes thermiques et CEM
- Deux variantes de contrôleur de vol sur la même cellule : une basée PixHawk, une carte STM32 entièrement custom sous Altium Designer et KiCad (schéma, routage, fabrication, assemblage, essais en vol)
- Carte custom : STM32, IMU/gyro, flash « blackbox », 4 sorties ESC brushless, entrée RC, USB-C, SWD, alimentation Li-Po avec régulation LDO
- Mise en service bare metal : horloges, drivers I2C / SPI / UART, ADC + DMA, décodage RC, PWM, modes de veille, journalisation flash
- Intégration de la chaîne de navigation et d'attitude (IMU, GPS, baromètre, magnétomètre) et fermeture de la boucle de contrôle temps réel
- Validation comparative des deux architectures sur le même banc : plan de tests, mesures, analyse des écarts, jusqu'à la validation en vol
- Châssis modulaire étanche et portage de la pile de contrôle sur un drone sous-marin autonome (AUV)
- Contribution à une plateforme cloud de gestion de flotte (télémétrie, dispatch de missions, coordination multi-drones)

### STEG — Société Tunisienne de l'Électricité et du Gaz, Tunis
**Stagiaire ingénieur** · 2025 (1,5 mois)
- Cartographie du réseau national de distribution électrique : topologie HT / MT / BT et postes de transformation

### COFICAB — Tunis
**Stagiaire, département Maintenance** · 5 févr. – 25 mai 2024 (4 mois)
- Conception et modélisation complète sous SolidWorks d'une machine d'irradiation de câbles
- Remplacement d'une procédure manuelle par un système de contrôle automatisé sur Raspberry Pi 5, conforme aux normes de radiation industrielle

### Société Nouvelle du Liège — Tabarka
**Stagiaire automatisation** · 9 janv. – 4 févr. 2023 (1 mois)
- Systèmes automatisés et programmation d'automates (PLC)

### Entreprise de Mécanique Générale — Port de Tabarka
**Stagiaire d'initiation** · 17 janv. – 12 févr. 2022 (1 mois)
- Techniques d'usinage et fabrication mécanique en atelier

---

## 5. Formation

### ESPRIT — Tunis · 2024 – 2027
**Diplôme d'ingénieur en génie électromécanique, spécialité mécatronique** (accréditation EUR-ACE / CTI) — dernière année
- 1er de la promotion en systèmes embarqués (1re et 2e année) ; 9e sur 33 au classement général 2025-2026
- Matières clés : systèmes embarqués avancés, micro-informatique et temps réel, FPGA et VHDL, électronique embarquée, CAO électronique, automatique

### ISET Béja · 2021 – 2024
**Licence en génie mécanique, spécialité mécatronique** — mention Assez bien

### Lycée de Tabarka · 2021
**Baccalauréat technique**

---

## 6. Compétences

> Format conseillé pour le site : une carte par catégorie, avec des badges.

| Catégorie | Compétences |
|---|---|
| **Logiciel embarqué** | C, C++, bare metal, HAL, STM32CubeIDE, ARM Cortex-M, FreeRTOS, micro-ROS, temps réel, virgule fixe, basse consommation, watchdog, machines à états |
| **Microcontrôleurs & cartes** | STM32 (F446, F103), Raspberry Pi 3/4/5, ESP32, Arduino, FPGA |
| **Périphériques** | GPIO, timers, PWM, ADC, DMA, interruptions, encodeurs, A4988, ESC brushless, servomoteurs |
| **Communication** | UART, SPI, I2C, CAN, nRF24, TCP/IP, HTTP(S), WebSocket, DDS, MQTT (notions), conception de trames |
| **Conception de cartes** | Altium Designer, KiCad, routage multicouche, fabrication, assemblage, bring-up, alimentation Li-Po/LDO, thermique & CEM |
| **Électronique numérique** | VHDL (RTL, FSM), QuestaSim, Intel Quartus |
| **Robotique & contrôle** | ROS 2 Humble, ROS, rosbag2, rosbridge, PID, boucle fermée, trajectoires, waypoints, cinématique directe/inverse, DH, fusion IMU/GPS/baro/magnéto, PixHawk |
| **IA & vision** | OpenCV, YOLO, vision thermique, fusion RGB/thermique, IA embarquée, ArUco, calibration caméra et main-œil |
| **Automatisme industriel** | Siemens TIA Portal, PLCSIM, automates Siemens, SCADA |
| **CAO mécanique** | SolidWorks (niveau avancé — CSWA & CSWP), CATIA V5, conception orientée fabrication, conception étanche et modulaire |
| **Simulation & calcul** | MATLAB / Simulink, Abaqus (FEA), ANSYS (CFD), HyperMesh, OptiStruct, FluidSIM, RDM |
| **Logiciel & web** | Python, FastAPI, SQLite, JWT, HTML/CSS/JS, PySide6/Qt, pyqtgraph, OpenGL, Docker, Linux (Ubuntu), Git/GitHub |
| **Essais & méthode** | Plans d'essais, bancs de test, debug sur cible (SWD), analyse de traces, tests unitaires, rapports techniques, démarche CDIO |

**Compétences mises en avant (top 8 pour la page d'accueil)**
STM32 · C/C++ · FreeRTOS · ROS 2 · Altium / KiCad · SolidWorks · OpenCV / YOLO · Python

**À ne pas afficher (non pratiqué)** : LiDAR, SLAM, GNSS RTK, CANoe, AUTOSAR, radar, génération de code Simulink.

---

## 7. Certifications

| Certification | Organisme | Date | Identifiant / lien |
|---|---|---|---|
| SOLIDWORKS Design Professional (CSWP) | Dassault Systèmes | 16 nov. 2026 | C-YJFB3XWRMU |
| Generative AI with Diffusion Models | NVIDIA DLI | 13 nov. 2026 | https://learn.nvidia.com/certificates?id=hydCuEsvQwCNjfWodMvBiQ |
| MATLAB Onramp | MathWorks | 9 oct. 2026 | — |
| Applications of AI for Predictive Maintenance | NVIDIA DLI | 7 oct. 2026 | https://learn.nvidia.com/certificates?id=FvnkGbXrSS6WbV9CjRXhzQ |
| Certified SOLIDWORKS Associate (CSWA) — 195/240 | Dassault Systèmes | 21 avr. 2022 | — |
| Mechanical Design | Dassault Systèmes / SOLIDWORKS | 20 avr. 2022 | — |
| Robotique Arduino | Elites Pro Academy, Béja | avr. 2022 | — |

**Attestation** : participation au 12e « Bal des Projets », ESPRIT, juin 2025.

---

## 8. Recommandation (section témoignage)

> « Ahmed a su démontrer de solides compétences techniques, un grand sérieux, ainsi qu'une remarquable capacité d'adaptation. »
> — **Wafa Gritli**, enseignante-formatrice, ESPRIT (octobre 2026)

Contexte : projet universitaire de systèmes embarqués sur STM32F4 — intégration de capteurs et d'actionneurs, programmation C/C++, périphériques et protocoles UART, SPI, I2C. La lettre souligne aussi son sens de l'analyse, sa curiosité et son esprit d'équipe.

---

## 9. Engagement & vie associative

- **Club Aéro ESPRIT** — Vice-président (2025-2026), membre depuis 2024 : construction d'avions RC et de drones de compétition
- **IEEE** — Membre depuis 2024
- **Formateur Arduino** pour enfants dans une association : bases de la programmation, capteurs et actionneurs `[À COMPLÉTER — nom de l'association, dates]`
- **Compétition type F1 in Schools** : conception et simulation d'une voiture `[À COMPLÉTER — nom, année, rôle, résultat]`

---

## 10. Langues

| Langue | Niveau |
|---|---|
| Arabe | Langue maternelle |
| Français | C1 (courant) |
| Anglais | B2 (professionnel) |

---

## 11. Contact

- **Email** : ahmedghfiri1@gmail.com
- **Téléphone** : +216 50 822 198
- **GitHub** : https://github.com/Ahmedmecatronique
- **LinkedIn** : `[À COMPLÉTER]`
- **Localisation** : Tunis, Tunisie — mobile en France
- **Disponibilité** : PFE de 6 mois, début entre décembre 2026 et avril 2027

---

## 12. SEO / métadonnées du site

- **Title** : Ahmed Ghfiri — Ingénieur mécatronique | Systèmes embarqués, drones, robotique
- **Description** : Portfolio d'Ahmed Ghfiri, élève ingénieur en mécatronique : drone VTOL autonome AquaWing, bras robotique 6 axes ROS 2, cartes de contrôle de vol STM32.
- **Mots-clés** : systèmes embarqués, STM32, drones, UAV, robotique, ROS 2, FreeRTOS, mécatronique, PCB, SolidWorks, stage PFE France

---

## 13. À compléter avant mise en ligne

- [ ] Lien LinkedIn
- [ ] Photos et vidéos des projets (vol d'AquaWing, bras en mouvement, cartes PCB)
- [ ] Photo de profil professionnelle
- [ ] Nom de l'outil d'analyse de profils aérodynamiques (AquaWing)
- [ ] Association et dates (formateur Arduino)
- [ ] Détails de la compétition automobile
- [ ] Statut réel du contrôleur de vol STM32F103 (testé en vol ou non)
- [ ] Mettre à jour le CV joint avec la certification CSWP (nov. 2026)
