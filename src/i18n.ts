export type Lang = 'fr' | 'en'

// One step of the method followed in a project. `icon` picks the pictogram (see ProjectSteps.tsx).
export type StepIcon = 'design' | 'simulation' | 'board' | 'firmware' | 'ai' | 'integration' | 'test' | 'model' | 'network' | 'safety' | 'software' | 'navigation' | 'fleet' | 'automation' | 'compliance'
export type Step = { icon: StepIcon; title: string; detail: string; points: string[] }
type Project = { subtitle: string; meta: string; description: string; tags: string[]; steps: Step[] }
type Experience = { year: string; role: string; meta: string[]; desc: string }
type Row = [period: string, name: string, detail: string, note: string]
type Engagement = [name: string, period: string, role: string]

// Project titles and GitHub links, in the same order as `projects.items` below.
// Targeted CV of each expertise row, in the same order as expertise.items. The PDFs are in public/cv:
// Ahmed_Ghfiri_CV_<name>_FR.pdf and _EN.pdf; the general CV is Ahmed_Ghfiri_CV_FR.pdf / _EN.pdf.
export const expertiseCv: string[] = [
  'Mechanical_Design',
  'Electronics',
  'Embedded_RTOS',
  'Robotics_AI_Vision',
  'Automation',
  'Drones_UAV',
  'Aerospace',
]
/** Address of a CV: the targeted one when `name` is given, otherwise the general one. */
export const cvUrl = (lang: Lang, name?: string) =>
  `/cv/Ahmed_Ghfiri_CV_${name ? `${name}_` : ''}${lang.toUpperCase()}.pdf`

// Logo of each school, in the same order as education.formationItems (files in public/schools).
export const schoolLogos: { file: string; width: number; height: number }[] = [
  { file: 'esprit.webp', width: 474, height: 183 },
  { file: 'iset-beja.webp', width: 160, height: 183 },
  { file: 'lycee-tabarka.webp', width: 536, height: 353 },
]

// Interactive 3D model shown beside a project: GLB in public/projects/, camera
// angle for model-viewer ("theta phi radius") and alt text.
export type Model3DInfo = { src: string; orbit: string; alt: Record<Lang, string> }

export const projectInfo: { number: string; title: Record<Lang, string>; link?: string; model3d?: Model3DInfo }[] = [
  { number: '01', title: { fr: 'AquaWing', en: 'AquaWing' }, link: 'https://github.com/Ahmedmecatronique/AquaWing', model3d: {
    src: '/projects/aquawing/aquawing.glb', orbit: '35deg 65deg 105%',
    alt: { fr: 'Modèle 3D du drone AquaWing', en: '3D model of the AquaWing drone' },
  } },
  { number: '02', title: { fr: 'Bras manipulateur 6 axes', en: '6-axis robotic arm' }, link: 'https://github.com/Ahmedmecatronique/robot-6-axe-ros', model3d: {
    src: '/projects/bras6axe/bras6axe.glb', orbit: '-30deg 75deg 105%',
    alt: { fr: 'Modèle 3D du bras manipulateur 6 axes', en: '3D model of the 6-axis robotic arm' },
  } },
  { number: '03', title: { fr: 'Flotte multi-drones', en: 'Multi-drone fleet' }, model3d: {
    src: '/projects/flotte/x500.glb', orbit: '35deg 65deg 105%',
    alt: { fr: 'Modèle 3D du drone Holybro X500 V1 (modèle du fabricant)', en: '3D model of the Holybro X500 V1 drone (manufacturer model)' },
  } },
  { number: '04', title: { fr: 'Machine d’irradiation', en: 'Irradiation machine' }, model3d: {
    src: '/projects/irradiation/convoyeur.glb', orbit: '35deg 68deg 105%',
    alt: { fr: 'Modèle 3D du convoyeur de la machine d’irradiation', en: '3D model of the irradiation machine conveyor' },
  } },
]

export type Content = {
  title: string
  nav: Record<'home' | 'about' | 'expertise' | 'projects' | 'experience' | 'education' | 'certifications' | 'contact', string>
  ui: { switchLang: string; openMenu: string; closeMenu: string }
  hero: { role: string; headline: string; lead: string; projects: string; contact: string; portrait: string }
  about: { displayPre: string; displayHighlight: string; displayLine2: string; paragraphs: string[] }
  expertise: { titleA: string; titleB: string; items: [title: string, desc: string][] }
  cv: { targeted: string; general: string }
  projects: { titleA: string; titleB: string; view: string; method: string; items: Project[] }
  // `image` is the file name (without extension) of the certificate picture in public/certificates.
  // Leave it out for documents that must not be published.
  certifications: { titleA: string; titleB: string; view: string; close: string; items: [date: string, name: string, issuerAndType: string, extra: string, image?: string][] }
  experience: { items: Experience[] }
  education: { formation: string; engagement: string; formationItems: Row[]; engagementItems: Engagement[] }
  stack: { titleA: string; titleB: string; toolsWord: string; groups: { name: string; tools: string[] }[] }
  contact: { titleA: string; titleB: string; lead: string; location: string; languages: string; availability: string }
  footer: { text: string }
  chat: {
    launcher: string; open: string; close: string; title: string; subtitle: string; welcome: string
    placeholder: string; send: string; typing: string; reset: string; disclaimer: string; suggestions: string[]
  }
}

export const content: Record<Lang, Content> = {
  fr: {
    title: 'Ahmed Ghfiri | Mécatronique & Systèmes autonomes',
    nav: { home: 'Accueil', about: 'À propos', expertise: 'Expertise', projects: 'Projets', experience: 'Expérience', education: 'Formation', certifications: 'Certifications', contact: 'Contact' },
    ui: { switchLang: 'Switch to English', openMenu: 'Ouvrir le menu', closeMenu: 'Fermer le menu' },
    hero: {
      role: 'Élève ingénieur mécatronique',
      headline: 'Concevoir. Fabriquer. Faire fonctionner.',
      lead: 'Systèmes embarqués, drones et robotique : conception mécanique, cartes sur mesure, firmware temps réel, IA embarquée, essais et validation.',
      projects: 'Voir les projets',
      contact: 'Me contacter',
      portrait: 'Portrait d’Ahmed Ghfiri',
    },
    about: {
      displayPre: 'Je donne une forme ',
      displayHighlight: 'physique',
      displayLine2: 'aux systèmes intelligents.',
      paragraphs: [
        'Élève ingénieur en dernière année de génie électromécanique, spécialité mécatronique, à ESPRIT Tunis (programme accrédité EUR-ACE / CTI).',
        'Je peux mener un système de bout en bout : conception mécanique, conception de carte, firmware temps réel, perception embarquée, supervision, essais et validation.',
        'Parti d’une licence en génie mécanique, j’ai construit mes compétences en électronique, programmation embarquée, conception de cartes, simulation et IA projet après projet. Ce que je sais faire de mieux, c’est apprendre vite et aller jusqu’au prototype qui fonctionne.',
        'Je recherche un stage de fin d’études de 6 mois, idéalement en laboratoire de recherche, avec pour objectif à long terme un doctorat en robotique et systèmes autonomes, en particulier les drones.',
      ],
    },
    expertise: {
      titleA: 'Les outils',
      titleB: 'du mouvement.',
      items: [
        ['Conception mécanique & CAO', 'SolidWorks, ANSYS, Abaqus (FEA), simulation structurelle et aérodynamique'],
        ['Électronique & hardware embarqué', 'STM32, Altium Designer, KiCad, conception PCB, acquisition IMU, GPS, baromètre et magnétomètre'],
        ['Logiciel embarqué & temps réel', 'C/C++, STM32, bare metal et HAL, FreeRTOS, micro-ROS, drivers de périphériques, boucles de contrôle temps réel'],
        ['IA & vision par ordinateur', 'YOLO, OpenCV, détection d’objets, vision thermique/RGB, IA embarquée sur Raspberry Pi'],
        ['Automatisation industrielle', 'Siemens TIA Portal, PLC, PLCSIM, capteurs et actionneurs industriels'],
        ['Systèmes autonomes & robotique', 'ROS 2 (Humble), contrôle de drones, cinématique directe/inverse, PID, navigation GPS autonome'],
        ['Aéronautique & simulation', 'Cellule VTOL, simulation aérodynamique (ANSYS), analyse structurelle (Abaqus), contrôle de vol, essais en vol'],
      ],
    },
    cv: { targeted: 'CV (PDF)', general: 'Télécharger mon CV (PDF)' },
    projects: {
      titleA: 'Du concept',
      titleB: 'au terrain.',
      view: 'Voir',
      method: 'Méthode de résolution',
      items: [
        { subtitle: 'Drone VTOL autonome de sauvetage', meta: 'Projet CDIO · ESPRIT · 2025–2026', description: 'Cellule UAV VTOL validée par simulation aéro/structurelle, pile de vol autonome complète, détection IA de victimes (RGB + thermique, seuil 85 %), largage de bouée CO2 automatique.', tags: ['SolidWorks', 'STM32', 'Raspberry Pi', 'YOLO', 'PID', 'FastAPI / WebSocket'], steps: [
          { icon: 'design', title: 'Conception', detail: 'La cellule VTOL est dessinée sous SolidWorks, avec comparaison de profils aérodynamiques.', points: ['SolidWorks', 'Comparaison de profils', 'Cellule VTOL'] },
          { icon: 'simulation', title: 'Simulation', detail: 'Avant de construire, la cellule est validée par simulation aérodynamique et par analyse structurelle des contraintes.', points: ['ANSYS : aérodynamique', 'Abaqus : contraintes'] },
          { icon: 'firmware', title: 'Firmware', detail: 'Le STM32 exécute le contrôle de vol temps réel en C/C++ : asservissement d’attitude, PID réglables en vol, gestion des capteurs et des moteurs.', points: ['Navigation GPS par waypoints', 'PID réglables en vol', 'Protocole UART custom vers Raspberry Pi'] },
          { icon: 'ai', title: 'IA embarquée', detail: 'Le Raspberry Pi détecte les victimes en temps réel en fusionnant les caméras RGB et thermique.', points: ['YOLO + OpenCV', 'Alerte au-delà de 85 % de confiance', 'Heatmaps de risque de noyade'] },
          { icon: 'integration', title: 'Intégration', detail: 'Moteurs, caméras, GPS et mécanisme de largage sont intégrés dans la cellule, avec un packaging pensé pour l’équilibre et le refroidissement.', points: ['Largage automatique d’une bouée CO2', 'Équilibre et refroidissement'] },
          { icon: 'test', title: 'Essais', detail: 'La station sol suit le vol en direct, et les résultats de simulation sont confrontés au comportement réel.', points: ['Station sol FastAPI / WebSocket', 'Télémétrie et double flux vidéo', 'Réglage des gains à distance'] },
        ] },
        { subtitle: 'Pile de contrôle ROS 2 / STM32', meta: 'Projet personnel · 2025–2026', description: 'Architecture ROS 2 Humble de 10 nœuds (cinématique, trajectoires 100 Hz, sécurité, vision, saisie d’objet), firmware STM32 FreeRTOS + micro-ROS avec PID 1 kHz et génération de pas à 20 kHz sur 6 axes, jumeau numérique 3D et calibration caméra main-œil.', tags: ['SolidWorks', 'ROS 2', 'STM32', 'FreeRTOS', 'micro-ROS', 'PySide6 / OpenGL', 'OpenCV'], steps: [
          { icon: 'design', title: 'CAO', detail: 'Le bras complet est modélisé dans SOLIDWORKS 2025 : 696 pièces, dont 460 pièces du commerce et 209 vis à filetage réel. Étude contrôlée en CAO, pas encore fabriquée.', points: ['Réducteurs cycloïdaux, sans pignons ni courroies', '8,93 kg, 0 interférence', 'Couples vérifiés par Monte-Carlo'] },
          { icon: 'model', title: 'Modèle', detail: 'Une seule source de vérité, robot.yaml, alimente l’URDF, la cinématique, la sécurité, l’IHM et le firmware.', points: ['Modèle DH, poignet sphérique', 'IK analytique, 8 configurations', 'Repli Levenberg-Marquardt'] },
          { icon: 'network', title: 'Architecture', detail: '10 nœuds ROS 2 Humble sur Raspberry Pi 4 se partagent cinématique, trajectoires, sécurité, vision et saisie.', points: ['Trajectoires quintiques à 100 Hz', 'Services, actions, QoS par flux', 'rosbag2'] },
          { icon: 'firmware', title: 'Firmware', detail: 'Un STM32 Nucleo-F446RE sous FreeRTOS et micro-ROS pilote les 6 axes.', points: ['PID 1 kHz sur encodeurs', 'Génération de pas à 20 kHz', 'Homing et watchdog'] },
          { icon: 'safety', title: 'Sûreté', detail: 'La sécurité est traitée en couches, avec des limites à chaque niveau.', points: ['Arrêt d’urgence avec heartbeat', 'Watchdog de liaison 300 ms', 'Écart de poursuite surveillé'] },
          { icon: 'software', title: 'Jumeau 3D', detail: 'Une IHM PySide6 / OpenGL affiche le robot mesuré et un robot fantôme de consigne.', points: ['Courbes PID', 'Mode apprentissage', 'DDS natif ou rosbridge'] },
          { icon: 'ai', title: 'Vision', detail: 'La caméra repère les objets à saisir, et des tests unitaires vérifient l’ensemble.', points: ['ArUco et HSV', 'Calibration caméra et main-œil', '54 tests unitaires'] },
        ] },
        { subtitle: 'Plateforme R&D · TECHNOZOR', meta: 'Stage R&D · 2 mois · 2026', description: 'Conception d’une cellule UAV, deux variantes avioniques (PixHawk + carte STM32 custom), châssis étanche modulaire pour drone sous-marin autonome et contribution à une plateforme cloud de supervision multi-UAV.', tags: ['Altium', 'PixHawk', 'STM32 custom', 'AUV', 'Cloud'], steps: [
          { icon: 'design', title: 'Cellule', detail: 'Conception d’une cellule UAV et intégration mécatronique.', points: ['Placement des composants et câblage', 'Contraintes thermiques et CEM'] },
          { icon: 'board', title: 'Carte', detail: 'Une carte de contrôle de vol STM32 entièrement custom, du schéma aux essais en vol, à côté d’une variante PixHawk.', points: ['Altium Designer et KiCad', 'IMU, flash « blackbox », 4 sorties ESC', 'Alimentation Li-Po avec régulation LDO'] },
          { icon: 'firmware', title: 'Bring-up', detail: 'Mise en service bare metal de la carte.', points: ['Horloges, drivers I2C / SPI / UART', 'ADC + DMA, décodage RC, PWM', 'Journalisation flash'] },
          { icon: 'navigation', title: 'Navigation', detail: 'Intégration de la chaîne de navigation et d’attitude, puis fermeture de la boucle de contrôle temps réel.', points: ['IMU, GPS, baromètre, magnétomètre'] },
          { icon: 'test', title: 'Validation', detail: 'Les deux architectures sont comparées sur le même banc, jusqu’à la validation en vol.', points: ['Plan de tests', 'Mesures et analyse des écarts'] },
          { icon: 'fleet', title: 'Flotte', detail: 'Portage de la pile de contrôle sur un drone sous-marin autonome et contribution à une plateforme cloud de gestion de flotte.', points: ['Châssis modulaire étanche (AUV)', 'Télémétrie, dispatch de missions', 'Coordination multi-drones'] },
        ] },
        { subtitle: 'Automatisation industrielle · COFICAB', meta: 'Stage · 4 mois · 2024', description: 'Conception et modélisation d’une machine d’irradiation, remplacement d’une procédure manuelle par un contrôle automatisé conforme aux normes de radiation.', tags: ['SolidWorks', 'Raspberry Pi 5', 'Automatisation industrielle'], steps: [
          { icon: 'design', title: 'Conception', detail: 'Conception et modélisation complète de la machine d’irradiation de câbles sous SolidWorks.', points: ['SolidWorks'] },
          { icon: 'automation', title: 'Automatisation', detail: 'La procédure manuelle est remplacée par un système de contrôle automatisé.', points: ['Raspberry Pi 5'] },
          { icon: 'compliance', title: 'Conformité', detail: 'Le système respecte les normes de radiation industrielle.', points: ['Normes de radiation industrielle'] },
        ] },
      ],
    },
    experience: {
      items: [
        { year: '2026', role: 'Stagiaire R&D Drones', meta: ['Technozor', 'Tunis', 'Juil.–Août 2026 (2 mois)'], desc: 'Conception d’une carte de contrôle de vol STM32 custom (Altium, KiCad) et d’une variante PixHawk, mise en service depuis le bare metal et essais en vol. Châssis étanche pour drone sous-marin.' },
        { year: '2025', role: 'Stagiaire Ingénieur', meta: ['STEG', 'Tunis', '2025 (1,5 mois)'], desc: 'Cartographie du réseau national de distribution électrique (HT / MT / BT, postes de transformation).' },
        { year: '2024', role: 'Stage pratique, département Maintenance', meta: ['COFICAB', 'Tunis', 'Févr.–Mai 2024 (4 mois)'], desc: 'Conception SolidWorks d’une machine d’irradiation de câbles et automatisation de la procédure (Raspberry Pi 5), conforme aux normes de radiation industrielle.' },
        { year: '2023', role: 'Stagiaire en Automatisation', meta: ['Société Nouvelle du Liège', 'Tabarka', 'Janv.–Févr. 2023'], desc: 'Systèmes automatiques et programmation d’automates (PLC).' },
        { year: '2022', role: 'Stage d’initiation', meta: ['Entreprise Mécanique Générale', 'Port de Tabarka', 'Janv.–Févr. 2022'], desc: 'Techniques d’usinage et fabrication mécanique en atelier.' },
      ],
    },
    education: {
      formation: 'Formation académique',
      engagement: 'Engagement',
      formationItems: [
        ['2024–présent', 'ESPRIT, Tunis', 'Diplôme d’ingénieur en génie électromécanique, spécialité mécatronique (dernière année, PFE de 6 mois à réaliser). Programmes accrédités EUR-ACE par la CTI jusqu’en 2028.', ''],
        ['2021–2024', 'ISET Béja', 'Licence en génie mécanique, spécialité mécatronique.', ''],
        ['2021', 'Lycée de Tabarka', 'Baccalauréat sciences techniques.', ''],
      ],
      engagementItems: [
        ['Club Aéro ESPRIT', '2025–2026', 'Vice-président'],
        ['IEEE', 'Depuis 2024', 'Membre'],
        ['Club pour enfants', '', 'Formateur Arduino'],
      ],
    },
    certifications: {
      titleA: 'Certifications',
      titleB: 'et formations.',
      view: 'Voir le certificat',
      close: 'Fermer',
      items: [
        ['16 novembre 2026', 'SOLIDWORKS Design Professional (CSWP)', 'Dassault Systèmes · Certification officielle', 'ID : C-YJFB3XWRMU', 'cswp'],
        ['13 novembre 2026', 'Generative AI with Diffusion Models', 'NVIDIA Deep Learning Institute · Certificat NVIDIA DLI', 'ID : hydCuEsvQwCNjfWodMvBiQ', 'nvidia-diffusion-models'],
        ['9 octobre 2026', 'MATLAB Onramp', 'MathWorks · Formation en ligne terminée à 100 %', '', 'matlab-onramp'],
        ['7 octobre 2026', 'Applications of AI for Predictive Maintenance', 'NVIDIA Deep Learning Institute · Certificat NVIDIA DLI', 'ID : FvnkGbXrSS6WbV9CjRXhzQ', 'nvidia-predictive-maintenance'],
        ['Juin 2025', 'Bal des Projets, 12e édition', 'ESPRIT · Attestation de participation', '', 'bal-des-projets'],
        ['Avril 2022', 'Certified SolidWorks Associate (CSWA) – Mechanical Design', 'Dassault Systèmes · Certification officielle', 'Score : 195/240 (seuil 165) · ID : C-5DJU3FYW6E', 'cswa'],
        ['Avril 2022', 'Robotique (Arduino)', 'Elites Pro Academy, Béja · Certificat de formation accélérée', '', 'arduino-robotics'],
      ],
    },
    stack: {
      titleA: 'Stack',
      titleB: 'technique',
      toolsWord: 'outils',
      groups: [
        { name: 'Mécanique / CAO', tools: ['SolidWorks (CSWA)', 'CATIA V5', 'ANSYS', 'Abaqus', 'HyperMesh', 'OptiStruct', 'MATLAB / Simulink'] },
        { name: 'Électronique', tools: ['STM32', 'STM32CubeIDE', 'ARM Cortex-M', 'Raspberry Pi', 'Arduino', 'PixHawk', 'FPGA', 'Intel Quartus', 'QuestaSim', 'Altium Designer', 'KiCad', 'LTspice'] },
        { name: 'Programmation', tools: ['C', 'C++', 'Python', 'VHDL', 'Java', 'JavaScript', 'RTOS / FreeRTOS', 'Bare metal / HAL', 'micro-ROS'] },
        { name: 'Protocoles', tools: ['UART', 'SPI', 'I2C', 'CAN', 'TCP/IP', 'DDS', 'PROFINET', 'PROFIBUS'] },
        { name: 'IoT', tools: ['Node-RED', 'MQTT', 'Zigbee', 'ESP32'] },
        { name: 'Robotique & contrôle', tools: ['ROS 2 (Humble)', 'PID', 'Cinématique directe et inverse', 'Modèle DH', 'Fusion multi-capteurs', 'Filtre de Kalman', 'Filtre de Mahony', 'Navigation par waypoints'] },
        { name: 'IA & vision', tools: ['OpenCV', 'YOLO / PyTorch', 'Vision thermique', 'ArUco', 'Calibration caméra / main-œil', 'IA embarquée'] },
        { name: 'Automatisation', tools: ['Siemens TIA Portal', 'PLCSIM', 'FluidSIM'] },
        { name: 'Web / backend', tools: ['FastAPI', 'WebSocket', 'SQLite', 'JWT', 'Docker', 'Linux', 'Git', 'HTML5', 'CSS3', 'PySide6 / Qt', 'OpenGL'] },
        { name: 'Essais & validation', tools: ['Debug sur cible (SWD)', 'Bancs d’essais', 'Plans d’essais', 'Tests unitaires'] },
      ],
    },
    contact: {
      titleA: 'Construisons la suite',
      titleB: 'ensemble.',
      lead: 'Élève ingénieur en mécatronique, je recherche un stage de fin d’études de 6 mois, à partir de janvier 2027, en systèmes embarqués, drones ou robotique, idéalement en laboratoire.',
      location: 'Tunis',
      languages: 'Langues : Arabe (natif) · Français (C1) · Anglais (B2)',
      availability: 'Disponible pour un PFE de 6 mois, dès janvier 2027',
    },
    footer: { text: '© 2026 Ahmed Ghfiri' },
    chat: {
      launcher: 'Une question ?',
      open: 'Ouvrir l’assistant',
      close: 'Fermer l’assistant',
      title: 'Assistant d’Ahmed',
      subtitle: 'Profil, projets, compétences, disponibilité',
      welcome: 'Bonjour ! Je suis l’assistant virtuel de ce portfolio. Posez-moi vos questions sur le profil d’Ahmed Ghfiri : parcours, projets, compétences, disponibilité ou contact.',
      placeholder: 'Posez votre question…',
      send: 'Envoyer',
      typing: 'L’assistant écrit…',
      reset: 'Nouvelle conversation',
      disclaimer: 'Assistant automatique : réponses basées sur le contenu de ce portfolio. Pour toute confirmation, contactez Ahmed directement.',
      suggestions: ['Quel est son profil ?', 'Est-il disponible pour un stage ?', 'Quels sont ses projets ?', 'Quelles sont ses compétences ?', 'Comment le contacter ?'],
    },
  },

  en: {
    title: 'Ahmed Ghfiri | Mechatronics & Autonomous Systems',
    nav: { home: 'Home', about: 'About', expertise: 'Expertise', projects: 'Projects', experience: 'Experience', education: 'Education', certifications: 'Certifications', contact: 'Contact' },
    ui: { switchLang: 'Passer en français', openMenu: 'Open menu', closeMenu: 'Close menu' },
    hero: {
      role: 'Mechatronics engineering student',
      headline: 'Design it. Build it. Make it work.',
      lead: 'Embedded systems, drones and robotics: mechanical design, custom PCBs, real-time firmware, embedded AI, testing and validation.',
      projects: 'See the projects',
      contact: 'Contact me',
      portrait: 'Portrait of Ahmed Ghfiri',
    },
    about: {
      displayPre: 'I give a ',
      displayHighlight: 'physical',
      displayLine2: 'form to intelligent systems.',
      paragraphs: [
        'Final-year engineering student in electromechanical engineering, mechatronics track, at ESPRIT Tunis (EUR-ACE / CTI accredited programme).',
        'I can take a system from start to finish: mechanical design, board design, real-time firmware, embedded perception, supervision, testing and validation.',
        'Starting from a bachelor’s degree in mechanical engineering, I built my skills in electronics, embedded programming, board design, simulation and AI project after project. What I do best is learn fast and go all the way to a working prototype.',
        'I am looking for a 6-month final-year internship, ideally in a research laboratory, with the long-term goal of a PhD in robotics and autonomous systems, especially drones.',
      ],
    },
    expertise: {
      titleA: 'The tools',
      titleB: 'of motion.',
      items: [
        ['Mechanical design & CAD', 'SolidWorks, ANSYS, Abaqus (FEA), structural and aerodynamic simulation'],
        ['Electronics & embedded hardware', 'STM32, Altium Designer, KiCad, PCB design, IMU, GPS, barometer and magnetometer acquisition'],
        ['Embedded software & real time', 'C/C++, STM32, bare metal and HAL, FreeRTOS, micro-ROS, peripheral drivers, real-time control loops'],
        ['AI & computer vision', 'YOLO, OpenCV, object detection, thermal/RGB vision, embedded AI on Raspberry Pi'],
        ['Industrial automation', 'Siemens TIA Portal, PLC, PLCSIM, industrial sensors and actuators'],
        ['Autonomous systems & robotics', 'ROS 2 (Humble), drone control, forward/inverse kinematics, PID, autonomous GPS navigation'],
        ['Aerospace & simulation', 'VTOL airframe, aerodynamic simulation (ANSYS), structural analysis (Abaqus), flight control, flight tests'],
      ],
    },
    cv: { targeted: 'Résumé (PDF)', general: 'Download my résumé (PDF)' },
    projects: {
      titleA: 'From concept',
      titleB: 'to the field.',
      view: 'View',
      method: 'How it was solved',
      items: [
        { subtitle: 'Autonomous VTOL rescue drone', meta: 'CDIO project · ESPRIT · 2025–2026', description: 'VTOL UAV airframe validated by aerodynamic/structural simulation, complete autonomous flight stack, AI victim detection (RGB + thermal, 85% threshold), automatic CO2 buoy release.', tags: ['SolidWorks', 'STM32', 'Raspberry Pi', 'YOLO', 'PID', 'FastAPI / WebSocket'], steps: [
          { icon: 'design', title: 'Design', detail: 'The VTOL airframe is designed in SolidWorks, with a comparison of airfoil profiles.', points: ['SolidWorks', 'Airfoil comparison', 'VTOL airframe'] },
          { icon: 'simulation', title: 'Simulation', detail: 'Before building, the airframe is validated by aerodynamic simulation and structural stress analysis.', points: ['ANSYS: aerodynamics', 'Abaqus: stress'] },
          { icon: 'firmware', title: 'Firmware', detail: 'The STM32 runs real-time flight control in C/C++: attitude control, PID gains tunable in flight, sensor and motor management.', points: ['GPS waypoint navigation', 'PID gains tunable in flight', 'Custom UART protocol to the Raspberry Pi'] },
          { icon: 'ai', title: 'Embedded AI', detail: 'The Raspberry Pi detects victims in real time by fusing the RGB and thermal cameras.', points: ['YOLO + OpenCV', 'Alert above 85% confidence', 'Drowning-risk heatmaps'] },
          { icon: 'integration', title: 'Integration', detail: 'Motors, cameras, GPS and the release mechanism are integrated into the airframe, with packaging designed for balance and cooling.', points: ['Automatic release of a CO2 buoy', 'Balance and cooling'] },
          { icon: 'test', title: 'Testing', detail: 'The ground station follows the flight live, and simulation results are compared with real behaviour.', points: ['FastAPI / WebSocket ground station', 'Telemetry and dual video stream', 'Remote gain tuning'] },
        ] },
        { subtitle: 'ROS 2 / STM32 control stack', meta: 'Personal project · 2025–2026', description: 'ROS 2 Humble architecture of 10 nodes (kinematics, 100 Hz trajectories, safety, vision, object grasping), STM32 FreeRTOS + micro-ROS firmware with 1 kHz PID and 20 kHz step generation on 6 axes, 3D digital twin and hand-eye camera calibration.', tags: ['SolidWorks', 'ROS 2', 'STM32', 'FreeRTOS', 'micro-ROS', 'PySide6 / OpenGL', 'OpenCV'], steps: [
          { icon: 'design', title: 'CAD', detail: 'The full arm is modelled in SOLIDWORKS 2025: 696 parts, including 460 off-the-shelf parts and 209 screws with real threads. A design study checked in CAD, not built yet.', points: ['Cycloidal reducers, no gears or belts', '8.93 kg, zero interference', 'Torques checked by Monte Carlo'] },
          { icon: 'model', title: 'Model', detail: 'A single source of truth, robot.yaml, feeds the URDF, kinematics, safety, HMI and firmware.', points: ['DH model, spherical wrist', 'Analytical IK, 8 configurations', 'Levenberg-Marquardt fallback'] },
          { icon: 'network', title: 'Architecture', detail: '10 ROS 2 Humble nodes on a Raspberry Pi 4 share kinematics, trajectories, safety, vision and grasping.', points: ['Quintic trajectories at 100 Hz', 'Services, actions, QoS per stream', 'rosbag2'] },
          { icon: 'firmware', title: 'Firmware', detail: 'An STM32 Nucleo-F446RE running FreeRTOS and micro-ROS drives the 6 axes.', points: ['1 kHz PID on encoders', '20 kHz step generation', 'Homing and watchdog'] },
          { icon: 'safety', title: 'Safety', detail: 'Safety is handled in layers, with limits at every level.', points: ['Emergency stop with heartbeat', '300 ms link watchdog', 'Tracking-error check'] },
          { icon: 'software', title: '3D twin', detail: 'A PySide6 / OpenGL HMI shows the measured robot and a ghost robot for the setpoint.', points: ['PID curves', 'Teach mode', 'Native DDS or rosbridge'] },
          { icon: 'ai', title: 'Vision', detail: 'The camera locates the objects to grasp, and unit tests check the whole stack.', points: ['ArUco and HSV', 'Camera and hand-eye calibration', '54 unit tests'] },
        ] },
        { subtitle: 'R&D platform · TECHNOZOR', meta: 'R&D internship · 2 months · 2026', description: 'Design of a UAV airframe, two avionics variants (PixHawk + custom STM32 board), a modular waterproof chassis for an autonomous underwater drone, and contribution to a cloud platform for multi-UAV supervision.', tags: ['Altium', 'PixHawk', 'Custom STM32', 'AUV', 'Cloud'], steps: [
          { icon: 'design', title: 'Airframe', detail: 'Design of a UAV airframe and mechatronic integration.', points: ['Component placement and wiring', 'Thermal and EMC constraints'] },
          { icon: 'board', title: 'Board', detail: 'A fully custom STM32 flight-controller board, from schematic to flight tests, alongside a PixHawk variant.', points: ['Altium Designer and KiCad', 'IMU, blackbox flash, 4 ESC outputs', 'Li-Po supply with LDO regulation'] },
          { icon: 'firmware', title: 'Bring-up', detail: 'Bare-metal bring-up of the board.', points: ['Clocks, I2C / SPI / UART drivers', 'ADC + DMA, RC decoding, PWM', 'Flash logging'] },
          { icon: 'navigation', title: 'Navigation', detail: 'Integration of the navigation and attitude chain, then closing of the real-time control loop.', points: ['IMU, GPS, barometer, magnetometer'] },
          { icon: 'test', title: 'Validation', detail: 'The two architectures are compared on the same bench, up to validation in flight.', points: ['Test plan', 'Measurements and analysis of the differences'] },
          { icon: 'fleet', title: 'Fleet', detail: 'Porting of the control stack to an autonomous underwater drone and contribution to a cloud fleet-management platform.', points: ['Modular waterproof chassis (AUV)', 'Telemetry, mission dispatch', 'Multi-drone coordination'] },
        ] },
        { subtitle: 'Industrial automation · COFICAB', meta: 'Internship · 4 months · 2024', description: 'Design and modelling of an irradiation machine, replacing a manual procedure with automated control compliant with radiation standards.', tags: ['SolidWorks', 'Raspberry Pi 5', 'Industrial automation'], steps: [
          { icon: 'design', title: 'Design', detail: 'Complete design and modelling of the cable irradiation machine in SolidWorks.', points: ['SolidWorks'] },
          { icon: 'automation', title: 'Automation', detail: 'The manual procedure is replaced with an automated control system.', points: ['Raspberry Pi 5'] },
          { icon: 'compliance', title: 'Compliance', detail: 'The system complies with industrial radiation standards.', points: ['Industrial radiation standards'] },
        ] },
      ],
    },
    experience: {
      items: [
        { year: '2026', role: 'Drone R&D Intern', meta: ['Technozor', 'Tunis', 'Jul.–Aug. 2026 (2 months)'], desc: 'Designed a custom STM32 flight-controller board (Altium, KiCad) and a PixHawk variant, brought them up from bare metal and ran flight tests. Waterproof chassis for an underwater drone.' },
        { year: '2025', role: 'Engineering Intern', meta: ['STEG', 'Tunis', '2025 (1.5 months)'], desc: 'Mapping of the national electricity distribution network (HV / MV / LV, transformer substations).' },
        { year: '2024', role: 'Work placement, Maintenance department', meta: ['COFICAB', 'Tunis', 'Feb.–May 2024 (4 months)'], desc: 'SolidWorks design of a cable irradiation machine and automation of the procedure (Raspberry Pi 5), compliant with industrial radiation standards.' },
        { year: '2023', role: 'Automation Intern', meta: ['Société Nouvelle du Liège', 'Tabarka', 'Jan.–Feb. 2023'], desc: 'Automated systems and PLC programming.' },
        { year: '2022', role: 'Introductory internship', meta: ['Entreprise Mécanique Générale', 'Port of Tabarka', 'Jan.–Feb. 2022'], desc: 'Machining techniques and mechanical manufacturing in a workshop.' },
      ],
    },
    education: {
      formation: 'Academic background',
      engagement: 'Involvement',
      formationItems: [
        ['2024–present', 'ESPRIT, Tunis', 'Engineering degree in electromechanical engineering, mechatronics track (final year, 6-month final-year project to be completed). Programmes accredited EUR-ACE by the CTI until 2028.', ''],
        ['2021–2024', 'ISET Béja', 'Bachelor’s degree in mechanical engineering, mechatronics track.', ''],
        ['2021', 'Tabarka High School', 'Baccalaureate in technical sciences.', ''],
      ],
      engagementItems: [
        ['ESPRIT Aero Club', '2025–2026', 'Vice-president'],
        ['IEEE', 'Since 2024', 'Member'],
        ['Children’s club', '', 'Arduino instructor'],
      ],
    },
    certifications: {
      titleA: 'Certifications',
      titleB: 'and training.',
      view: 'View certificate',
      close: 'Close',
      items: [
        ['16 November 2026', 'SOLIDWORKS Design Professional (CSWP)', 'Dassault Systèmes · Official certification', 'ID: C-YJFB3XWRMU', 'cswp'],
        ['13 November 2026', 'Generative AI with Diffusion Models', 'NVIDIA Deep Learning Institute · NVIDIA DLI certificate', 'ID: hydCuEsvQwCNjfWodMvBiQ', 'nvidia-diffusion-models'],
        ['9 October 2026', 'MATLAB Onramp', 'MathWorks · Online course, 100% completed', '', 'matlab-onramp'],
        ['7 October 2026', 'Applications of AI for Predictive Maintenance', 'NVIDIA Deep Learning Institute · NVIDIA DLI certificate', 'ID: FvnkGbXrSS6WbV9CjRXhzQ', 'nvidia-predictive-maintenance'],
        ['June 2025', 'Bal des Projets, 12th edition', 'ESPRIT · Certificate of participation', '', 'bal-des-projets'],
        ['April 2022', 'Certified SolidWorks Associate (CSWA) – Mechanical Design', 'Dassault Systèmes · Official certification', 'Score: 195/240 (pass mark 165) · ID: C-5DJU3FYW6E', 'cswa'],
        ['April 2022', 'Robotics (Arduino)', 'Elites Pro Academy, Béja · Intensive course certificate', '', 'arduino-robotics'],
      ],
    },
    stack: {
      titleA: 'Tech',
      titleB: 'stack',
      toolsWord: 'tools',
      groups: [
        { name: 'Mechanics / CAD', tools: ['SolidWorks (CSWA)', 'CATIA V5', 'ANSYS', 'Abaqus', 'HyperMesh', 'OptiStruct', 'MATLAB / Simulink'] },
        { name: 'Electronics', tools: ['STM32', 'STM32CubeIDE', 'ARM Cortex-M', 'Raspberry Pi', 'Arduino', 'PixHawk', 'FPGA', 'Intel Quartus', 'QuestaSim', 'Altium Designer', 'KiCad', 'LTspice'] },
        { name: 'Programming', tools: ['C', 'C++', 'Python', 'VHDL', 'Java', 'JavaScript', 'RTOS / FreeRTOS', 'Bare metal / HAL', 'micro-ROS'] },
        { name: 'Protocols', tools: ['UART', 'SPI', 'I2C', 'CAN', 'TCP/IP', 'DDS', 'PROFINET', 'PROFIBUS'] },
        { name: 'IoT', tools: ['Node-RED', 'MQTT', 'Zigbee', 'ESP32'] },
        { name: 'Robotics & control', tools: ['ROS 2 (Humble)', 'PID', 'Forward & inverse kinematics', 'DH model', 'Multi-sensor fusion', 'Kalman filter', 'Mahony filter', 'Waypoint navigation'] },
        { name: 'AI & vision', tools: ['OpenCV', 'YOLO / PyTorch', 'Thermal vision', 'ArUco', 'Camera / hand-eye calibration', 'Embedded AI'] },
        { name: 'Automation', tools: ['Siemens TIA Portal', 'PLCSIM', 'FluidSIM'] },
        { name: 'Web / backend', tools: ['FastAPI', 'WebSocket', 'SQLite', 'JWT', 'Docker', 'Linux', 'Git', 'HTML5', 'CSS3', 'PySide6 / Qt', 'OpenGL'] },
        { name: 'Testing & validation', tools: ['On-target debugging (SWD)', 'Test benches', 'Test plans', 'Unit testing'] },
      ],
    },
    contact: {
      titleA: 'Let’s build what’s next',
      titleB: 'together.',
      lead: 'Mechatronics engineering student, I am looking for a 6-month final-year internship, starting January 2027, in embedded systems, drones or robotics, ideally in a research lab.',
      location: 'Tunis',
      languages: 'Languages: Arabic (native) · French (C1) · English (B2)',
      availability: 'Available for a 6-month final-year project from January 2027',
    },
    footer: { text: '© 2026 Ahmed Ghfiri' },
    chat: {
      launcher: 'Any questions?',
      open: 'Open the assistant',
      close: 'Close the assistant',
      title: 'Ahmed’s assistant',
      subtitle: 'Profile, projects, skills, availability',
      welcome: 'Hello! I am the virtual assistant of this portfolio. Ask me anything about Ahmed Ghfiri’s profile: background, projects, skills, availability or contact details.',
      placeholder: 'Ask your question…',
      send: 'Send',
      typing: 'The assistant is typing…',
      reset: 'New conversation',
      disclaimer: 'Automated assistant: answers are based on the content of this portfolio. For confirmation, please contact Ahmed directly.',
      suggestions: ['What is his profile?', 'Is he available for an internship?', 'What are his projects?', 'What are his skills?', 'How can I contact him?'],
    },
  },
}
