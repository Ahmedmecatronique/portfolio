// Offline answer engine of the chatbot: no server and no API key needed.
// It recognises the subject of a question from keywords (French and English)
// and builds the answer from the texts of src/i18n.ts, so it can only say what
// the portfolio says. Used whenever the AI endpoint (api/chat.ts) is not available.
import { content, projectInfo } from '../i18n'
import type { Content, Lang } from '../i18n'
import { contactInfo } from './profile'

// Positions inside the lists of src/i18n.ts. Keep in sync if those lists are reordered.
const EXPERTISE = { mechanical: 0, electronics: 1, ai: 2, automation: 3, robotics: 4 }
const STACK = { mechanical: 0, electronics: 1, programming: 2, protocols: 3, robotics: 4, ai: 5, automation: 6, web: 7, testing: 8 }
const PROJECT = { aquawing: 0, arm: 1, fleet: 2, irradiation: 3 }

const LANGS: Lang[] = ['fr', 'en']

// ---------- Text matching ----------

export function normalize(text: string): string {
  return text
    .toLowerCase()
    .replace(/œ/g, 'oe')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9+#]+/g, ' ')
    .trim()
}

type Question = { text: string; tokens: string[] }

function parseQuestion(raw: string): Question {
  const normalized = normalize(raw)
  return { text: ` ${normalized} `, tokens: normalized.split(' ').filter(Boolean) }
}

// A keyword matches at the start of a word ("stag" finds "stage" and "stagiaire").
// Short keywords (< 4 letters) and `exact` ones must match a whole word.
function mentions(question: Question, keyword: string, exact = false): boolean {
  if (keyword.includes(' ')) return question.text.includes(` ${keyword}${exact ? ' ' : ''}`)
  if (exact || keyword.length < 4) return question.tokens.includes(keyword)
  return question.tokens.some(token => token.startsWith(keyword))
}

const FRENCH_WORDS = new Set(['est', 'il', 'elle', 'quel', 'quelle', 'quels', 'quelles', 'ses', 'son', 'sa', 'les', 'des', 'une', 'pour', 'avec', 'dans', 'comment', 'pourquoi', 'qui', 'que', 'quoi', 'bonjour', 'salut', 'merci', 'stage', 'peut', 'fait', 'sur', 'du', 'de', 'la', 'le', 'un', 'je', 'vous', 'parle', 'langues', 'disponible', 'competences', 'projets', 'formation', 'ou', 'quand', 'et', 'lui'])
const ENGLISH_WORDS = new Set(['is', 'he', 'she', 'what', 'which', 'his', 'her', 'the', 'an', 'for', 'with', 'in', 'how', 'why', 'where', 'who', 'hello', 'hi', 'thanks', 'thank', 'does', 'do', 'can', 'about', 'of', 'and', 'you', 'tell', 'me', 'has', 'have', 'available', 'skills', 'projects', 'when', 'did', 'are', 'any', 'him', 'know'])

// Answers follow the language of the question; the site language decides when unclear.
function detectLang(question: Question, siteLang: Lang): Lang {
  const french = question.tokens.filter(token => FRENCH_WORDS.has(token)).length
  const english = question.tokens.filter(token => ENGLISH_WORDS.has(token)).length
  if (french === english) return siteLang
  return french > english ? 'fr' : 'en'
}

// ---------- Small formatting helpers ----------

const list = (lines: string[]) => lines.map(line => `• ${line}`).join('\n')
const say = (lang: Lang, fr: string, en: string) => (lang === 'fr' ? fr : en)
const colon = (lang: Lang) => (lang === 'fr' ? ' :' : ':')
const quote = (lang: Lang, text: string) => (lang === 'fr' ? `« ${text} »` : `“${text}”`)

// ---------- Answers built from the portfolio content ----------

function projectAnswer(index: number) {
  return (c: Content, lang: Lang) => {
    const info = projectInfo[index]
    const project = c.projects.items[index]
    const lines = [
      `${info.title[lang]} — ${project.subtitle}`,
      project.meta,
      '',
      project.description,
      '',
      `Technologies${colon(lang)} ${project.tags.join(', ')}`,
    ]
    if (index === PROJECT.aquawing) lines.push(`Architecture${colon(lang)} ${c.system.nodes.map(n => n.title).join(' → ')}`)
    if (info.link) lines.push(`${say(lang, 'Code source', 'Source code')}${colon(lang)} ${info.link}`)
    return lines.join('\n')
  }
}

function experienceLine(item: Content['experience']['items'][number]) {
  return `${item.role} — ${item.meta.join(', ')}. ${item.desc}`
}

// A skills domain: its expertise line, its tools, then where it was put into practice.
function domainAnswer(expertiseIndex: number | null, stackIndexes: number[], extraAliases: string[] = []) {
  return (c: Content, lang: Lang) => {
    const lines: string[] = []
    if (expertiseIndex !== null) {
      const [title, desc] = c.expertise.items[expertiseIndex]
      lines.push(`${title}${colon(lang)} ${desc}.`)
    }
    for (const index of stackIndexes) {
      const group = c.stack.groups[index]
      lines.push(`${group.name}${colon(lang)} ${group.tools.join(', ')}.`)
    }
    const aliases = [...extraAliases, ...stackIndexes.flatMap(gi => c.stack.groups[gi].tools.flatMap((_, ti) => toolAliases(gi, ti)))]
    const related = projectsMentioning(aliases, lang)
    if (related.length) lines.push(`${say(lang, 'Projets liés', 'Related projects')}${colon(lang)} ${related.join(', ')}.`)
    const internships = internshipsMentioning(aliases, c)
    if (internships.length) lines.push(`${say(lang, 'Stages liés', 'Related internships')}${colon(lang)} ${internships.join(', ')}.`)
    return lines.join('\n')
  }
}

const answers = {
  greeting: (_c: Content, lang: Lang) => say(lang,
    'Bonjour ! Je peux vous renseigner sur le profil d’Ahmed Ghfiri : parcours, projets, compétences, disponibilité et contact. Que souhaitez-vous savoir ?',
    'Hello! I can tell you about Ahmed Ghfiri’s profile: background, projects, skills, availability and contact details. What would you like to know?'),

  thanks: (_c: Content, lang: Lang) => say(lang,
    `Avec plaisir ! Pour aller plus loin, vous pouvez écrire directement à Ahmed : ${contactInfo.email}`,
    `You are welcome! To go further, you can write to Ahmed directly: ${contactInfo.email}`),

  identity: (_c: Content, lang: Lang) => say(lang,
    'Je suis un assistant automatique intégré à ce portfolio, pas Ahmed lui-même. Je réponds uniquement à partir des informations publiées sur ce site.',
    'I am an automated assistant built into this portfolio, not Ahmed himself. I only answer from the information published on this site.'),

  profile: (c: Content, lang: Lang) => [
    say(lang, 'Ahmed Ghfiri se présente ainsi :', 'Ahmed Ghfiri introduces himself as follows:'),
    quote(lang, `${c.about.p1} ${c.about.p2}`),
    '',
    `${c.contact.availability}.`,
  ].join('\n'),

  strengths: (c: Content, lang: Lang) => {
    const projects = projectInfo.map(info => info.title[lang]).join(', ')
    const companies = c.experience.items.map(item => item.meta[0]).join(', ')
    return [
      say(lang, 'Ce que montre son portfolio :', 'What his portfolio shows:'),
      list([
        `${say(lang, 'Profil pluridisciplinaire', 'Cross-disciplinary profile')}${colon(lang)} ${c.expertise.items.map(([title]) => title).join(' · ')}`,
        `${c.projects.items.length} ${say(lang, 'projets', 'projects')}${colon(lang)} ${projects}`,
        `${c.experience.items.length} ${say(lang, 'stages', 'internships')}${colon(lang)} ${companies}`,
        `Certifications${colon(lang)} ${c.certifications.items.map(([, name]) => name).join(' · ')}`,
        `${say(lang, 'Engagement', 'Involvement')}${colon(lang)} ${c.education.engagementItems.map(([name, , role]) => `${role} (${name})`).join(' · ')}`,
      ]),
    ].join('\n')
  },

  availability: (c: Content, lang: Lang) => [
    `${c.contact.availability}.`,
    `${say(lang, 'Sa recherche, avec ses mots', 'What he is looking for, in his words')}${colon(lang)} ${quote(lang, c.contact.lead)}`,
    `${say(lang, 'Actuellement basé à', 'Currently based in')} ${c.contact.location}. ${c.contact.languages}.`,
  ].join('\n'),

  contact: (c: Content, lang: Lang) => [
    say(lang, 'Vous pouvez contacter Ahmed directement :', 'You can contact Ahmed directly:'),
    list([
      `E-mail${colon(lang)} ${contactInfo.email}`,
      `WhatsApp${colon(lang)} ${contactInfo.whatsapp} (${contactInfo.whatsappUrl})`,
      `LinkedIn${colon(lang)} ${contactInfo.linkedin}`,
      `GitHub${colon(lang)} ${contactInfo.github}`,
    ]),
    `${c.contact.availability}.`,
  ].join('\n'),

  cv: (_c: Content, lang: Lang) => say(lang,
    `Le CV n’est pas téléchargeable sur ce site. Vous pouvez le demander à Ahmed par e-mail (${contactInfo.email}) ou via LinkedIn : ${contactInfo.linkedin}`,
    `The CV cannot be downloaded from this site. You can ask Ahmed for it by e-mail (${contactInfo.email}) or on LinkedIn: ${contactInfo.linkedin}`),

  location: (c: Content, lang: Lang) =>
    `${say(lang, 'Ahmed est basé à', 'Ahmed is based in')} ${c.contact.location}.\n${c.contact.availability}.`,

  languages: (c: Content) => `${c.contact.languages}.`,

  education: (c: Content, lang: Lang) => [
    `${c.education.formation}${colon(lang)}`,
    list(c.education.formationItems.map(([period, school, detail]) => `${period} — ${school}${colon(lang)} ${detail}`)),
  ].join('\n'),

  certifications: (c: Content, lang: Lang) => [
    `Certifications${colon(lang)}`,
    list(c.certifications.items.map(([date, name, issuer, extra]) => `${name} — ${issuer} (${date})${extra ? ` · ${extra}` : ''}`)),
  ].join('\n'),

  experience: (c: Content, lang: Lang) => [
    say(lang, `Ahmed a effectué ${c.experience.items.length} stages :`, `Ahmed has completed ${c.experience.items.length} internships:`),
    list(c.experience.items.map(experienceLine)),
  ].join('\n'),

  engagement: (c: Content, lang: Lang) => [
    `${c.education.engagement}${colon(lang)}`,
    list(c.education.engagementItems.map(([name, period, role]) => `${name}${period ? ` (${period})` : ''}${colon(lang)} ${role}`)),
  ].join('\n'),

  projects: (c: Content, lang: Lang) => [
    say(lang, `Ahmed présente ${c.projects.items.length} projets :`, `Ahmed presents ${c.projects.items.length} projects:`),
    list(projectInfo.map((info, i) => `${info.title[lang]} — ${c.projects.items[i].subtitle} (${c.projects.items[i].meta})`)),
    say(lang,
      `Demandez-moi le détail d’un projet, par exemple « ${projectInfo[0].title.fr} ».`,
      `Ask me for the details of a project, for example “${projectInfo[0].title.en}”.`),
  ].join('\n'),

  skills: (c: Content, lang: Lang) => [
    say(lang, 'Ses domaines d’expertise :', 'His areas of expertise:'),
    list(c.expertise.items.map(([title, desc]) => `${title}${colon(lang)} ${desc}`)),
    `${say(lang, 'Sa stack complète couvre', 'His full stack covers')}${colon(lang)} ${c.stack.groups.map(group => group.name).join(', ')}.`,
    say(lang,
      'Demandez-moi un outil précis, par exemple « ROS 2 » ou « STM32 ».',
      'Ask me about a specific tool, for example “ROS 2” or “STM32”.'),
  ].join('\n'),

  // "Does he know X?" where X is not a tool of the stack: say so, then show what is covered.
  unknownSkill: (c: Content, lang: Lang): string => [
    say(lang,
      'Je ne trouve pas cet élément tel quel dans le portfolio. Voici ce qu’il couvre :',
      'I cannot find this as such in the portfolio. Here is what it covers:'),
    list(c.expertise.items.map(([title, desc]) => `${title}${colon(lang)} ${desc}`)),
    `${say(lang, 'Pour en avoir le cœur net, écrivez à Ahmed', 'To be sure, write to Ahmed')}${colon(lang)} ${contactInfo.email}`,
  ].join('\n'),

  notListed: (_c: Content, lang: Lang) => say(lang,
    `Cette information ne figure pas dans le portfolio, et je préfère ne pas l’inventer. Le plus simple est de poser la question directement à Ahmed : ${contactInfo.email}`,
    `This information is not in the portfolio, and I would rather not make it up. The easiest way is to ask Ahmed directly: ${contactInfo.email}`),

  fallback: (_c: Content, lang: Lang) => say(lang,
    `Je n’ai pas trouvé de réponse à cette question dans le portfolio. Je peux vous renseigner sur son profil, ses projets, ses compétences, ses stages, sa formation, sa disponibilité ou ses coordonnées. Pour toute autre question, écrivez à Ahmed : ${contactInfo.email}`,
    `I could not find an answer to this question in the portfolio. I can tell you about his profile, projects, skills, internships, education, availability or contact details. For anything else, write to Ahmed: ${contactInfo.email}`),
}

// ---------- Topics: which keywords lead to which answer ----------

type Answer = (c: Content, lang: Lang) => string
type Topic = {
  id: string
  /** A matching topic hides its parent: "AquaWing" wins over the list of all projects. */
  parent?: string
  /** Small talk: only answered when the question is about nothing else. */
  lowPriority?: boolean
  /** Keywords worth 1 point (accent-free, lowercase). */
  keys?: string[]
  /** Unambiguous keywords worth 3 points. */
  strong?: string[]
  answer: Answer
}

const topics: Topic[] = [
  { id: 'unknownSkill', lowPriority: true, keys: ['know', 'connait', 'connaissance', 'maitris', 'sait', 'familiar', 'utilise', 'use', 'capable', 'peut il', 'can he'], answer: answers.unknownSkill },
  { id: 'greeting', lowPriority: true, keys: ['bonjour', 'bonsoir', 'salut', 'coucou', 'hello', 'hi', 'hey', 'good morning', 'good afternoon'], answer: answers.greeting },
  { id: 'thanks', lowPriority: true, keys: ['merci', 'thank', 'thx', 'parfait', 'super', 'great', 'perfect'], answer: answers.thanks },
  { id: 'identity', strong: ['qui es tu', 'tu es qui', 'who are you', 'es tu', 'tu es', 'etes vous', 'vous etes', 'are you', 'chatbot', 'un robot', 'a robot', 'un bot', 'a bot', 'un humain', 'a human'], answer: answers.identity },
  { id: 'notListed', strong: ['salaire', 'salary', 'remuner', 'gratification', 'pretention', 'compensation', 'visa', 'titre de sejour', 'work permit', 'permis de travail', 'quel age', 'how old', 'age', 'teletravail', 'remote', 'nationalit', 'married', 'moyenne', 'gpa', 'notes', 'grades', 'classement', 'ranking', 'religion'], answer: answers.notListed },

  { id: 'availability', strong: ['disponib', 'availab', 'pfe'], keys: ['stage', 'stagiaire', 'internship', 'intern', 'fin d etudes', 'final year', 'end of studies', 'quand', 'when', 'start', 'debut', 'commenc', 'duree', 'duration', 'how long', 'combien de temps', 'recherche', 'cherche', 'looking for', 'seeking', 'mobil', 'relocat', 'france', 'alternance', 'apprenti', 'opportunit', 'open to', 'ouvert', 'emploi', 'cdi', 'job', 'full time', 'temps plein'], answer: answers.availability },
  { id: 'contact', strong: ['contact', 'joindre', 'email', 'mail', 'telephone', 'phone', 'whatsapp', 'linkedin', 'coordonnees', 'reach him', 'get in touch'], keys: ['numero', 'appeler', 'github', 'rendez vous', 'entretien', 'interview', 'meeting'], answer: answers.contact },
  { id: 'cv', strong: ['cv', 'resume', 'curriculum', 'telecharger', 'download'], answer: answers.cv },
  { id: 'location', strong: ['habite', 'localis', 'located', 'based', 'ou vit', 'where is he', 'where does he live', 'ville', 'city', 'pays', 'country', 'tunis'], keys: ['location', 'live', 'vit'], answer: answers.location },
  { id: 'languages', strong: ['langue', 'anglais', 'english', 'francais', 'french', 'arabe', 'arabic', 'bilingu', 'toeic', 'toefl', 'ielts'], keys: ['parle', 'speak', 'language'], answer: answers.languages },
  { id: 'education', strong: ['esprit', 'iset', 'diplom', 'degree'], keys: ['formation', 'etud', 'study', 'studi', 'ecole', 'school', 'universit', 'licence', 'bachelor', 'education', 'cursus', 'academi', 'graduat', 'lycee', 'baccalaureat', 'bac'], answer: answers.education },
  { id: 'certifications', strong: ['certif', 'cswa', 'nvidia', 'onramp'], keys: ['attestation', 'badge', 'mooc'], answer: answers.certifications },
  { id: 'engagement', strong: ['club', 'ieee', 'associat', 'benevol', 'volunteer', 'extracurricular', 'parascolaire', 'leadership'], keys: ['engagement', 'involve', 'activit', 'communaut', 'community'], answer: answers.engagement },
  { id: 'strengths', keys: ['pourquoi', 'why', 'atout', 'strength', 'point fort', 'points forts', 'qualit', 'recrut', 'hire', 'embauch', 'valeur ajoutee', 'stand out', 'differenc', 'meilleur', 'best'], answer: answers.strengths },
  { id: 'profile', keys: ['profil', 'present', 'qui est', 'who is', 'about him', 'about ahmed', 'parle moi', 'tell me about', 'tell me more', 'decri', 'describ', 'introduc', 'en bref', 'summar', 'bio'], answer: answers.profile },

  { id: 'experience', strong: ['stages', 'internships', 'experiences', 'work experience', 'experience professionnelle'], keys: ['experienc', 'parcours', 'entreprise', 'compan', 'worked', 'travaill', 'professionnel', 'professional', 'background', 'career', 'carriere'], answer: answers.experience },
  // One topic per employer, e.g. "Technozor" or "STEG": answers with that internship.
  ...content.fr.experience.items.map((item, index): Topic => ({
    id: `company-${index}`,
    parent: 'experience',
    strong: [...new Set(LANGS.map(lang => normalize(content[lang].experience.items[index]?.meta[0] ?? item.meta[0])))],
    answer: (c, lang) => `${say(lang, 'Stage', 'Internship')}${colon(lang)} ${experienceLine(c.experience.items[index])}`,
  })),

  { id: 'projects', strong: ['projets', 'projects'], keys: ['projet', 'project', 'realis', 'portfolio', 'travaux', 'built', 'construit', 'achievement'], answer: answers.projects },
  { id: 'aquawing', parent: 'projects', strong: ['aquawing', 'aqua wing', 'vtol', 'sauvetage', 'rescue', 'bouee', 'buoy', 'cdio'], answer: projectAnswer(PROJECT.aquawing) },
  { id: 'arm', parent: 'projects', strong: ['bras', '6 axes', '6 axis', 'six axes', 'six axis', 'manipulat', 'robotic arm', 'robot arm', 'jumeau numerique', 'digital twin'], answer: projectAnswer(PROJECT.arm) },
  { id: 'fleet', parent: 'projects', strong: ['technozor', 'flotte', 'fleet', 'multi drone', 'sous marin', 'underwater', 'auv'], answer: projectAnswer(PROJECT.fleet) },
  { id: 'irradiation', parent: 'projects', strong: ['coficab', 'irradiation', 'radiation', 'cable'], answer: projectAnswer(PROJECT.irradiation) },

  { id: 'skills', keys: ['competen', 'skill', 'stack', 'technolog', 'outil', 'tool', 'expertise', 'savoir faire', 'technique', 'technical'], answer: answers.skills },
  { id: 'mechanical', parent: 'skills', keys: ['mecani', 'mechanical', 'cao', 'cad', 'conception', 'simulation', 'fea', 'elements finis', 'finite element', 'structur', 'aerodynam'], answer: domainAnswer(EXPERTISE.mechanical, [STACK.mechanical]) },
  { id: 'electronics', parent: 'skills', keys: ['electroni', 'embarque', 'embedded', 'hardware', 'pcb', 'firmware', 'microcontr', 'carte', 'board', 'capteur', 'sensor', 'temps reel', 'real time'], answer: domainAnswer(EXPERTISE.electronics, [STACK.electronics]) },
  { id: 'programming', parent: 'skills', strong: ['langage', 'programming language'], keys: ['programm', 'coding', 'code', 'developp', 'develop', 'software', 'logiciel'], answer: domainAnswer(null, [STACK.programming]) },
  { id: 'protocols', parent: 'skills', keys: ['protocol', 'communication', 'bus'], answer: domainAnswer(null, [STACK.protocols]) },
  { id: 'ai', parent: 'skills', strong: ['intelligence artificielle', 'artificial intelligence', 'deep learning', 'machine learning', 'computer vision', 'vision par ordinateur'], keys: ['ia', 'ai', 'ml', 'vision', 'detection', 'neural', 'neurone'], answer: domainAnswer(EXPERTISE.ai, [STACK.ai]) },
  { id: 'automation', parent: 'skills', keys: ['automat', 'plc', 'industriel', 'industrial'], answer: domainAnswer(EXPERTISE.automation, [STACK.automation]) },
  { id: 'robotics', parent: 'skills', keys: ['robot', 'autonom', 'control', 'cinemat', 'kinemat', 'navigation', 'asserv'], answer: domainAnswer(EXPERTISE.robotics, [STACK.robotics]) },
  { id: 'drones', parent: 'skills', keys: ['drone', 'uav'], answer: domainAnswer(EXPERTISE.robotics, [], ['drone', 'drones', 'uav', 'vtol']) },
  { id: 'web', parent: 'skills', keys: ['web', 'backend', 'frontend', 'cloud', 'base de donnees', 'database', 'dashboard', 'serveur', 'server', 'full stack', 'api'], answer: domainAnswer(null, [STACK.web]) },
  { id: 'testing', parent: 'skills', keys: ['test', 'essai', 'validation', 'debug'], answer: domainAnswer(null, [STACK.testing]) },
]

function scoreTopic(topic: Topic, question: Question): number {
  const weak = (topic.keys ?? []).filter(key => mentions(question, key)).length
  const strong = (topic.strong ?? []).filter(key => mentions(question, key)).length
  return weak + 3 * strong
}

// ---------- Named tools: "Does he know KiCad?" ----------

// Short names people actually type, for tools whose official name is longer.
const EXTRA_ALIASES: Record<string, string[]> = {
  'Altium Designer': ['altium'],
  'Raspberry Pi': ['raspberry', 'rpi'],
  'Intel Quartus': ['quartus'],
  'Siemens TIA Portal': ['tia portal', 'tia', 'siemens'],
  'ROS 2 (Humble)': ['ros', 'ros2'],
  'CATIA V5': ['catia'],
  'ARM Cortex-M': ['cortex'],
  'PySide6 / Qt': ['pyside'],
  'C++': ['cpp'],
  HTML5: ['html'],
  CSS3: ['css'],
  STM32CubeIDE: ['cubeide'],
  'TCP/IP': ['tcp'],
  CAN: ['can bus', 'bus can', 'protocole can', 'can protocol'],
}
// Tool names that are also everyday words: only matched through the phrases above.
const AMBIGUOUS = new Set(['c', 'can'])
// "le C", "in C", "langage C"… but not "c'est".
const C_LANGUAGE = /(?:^| )(?:langage|language|le|en|in|du|knows?|maitrise|and|et|or) c(?: (?!est )|$)/

const aliasCache = new Map<string, string[]>()

// Every way a tool can be written, from its French and English names.
function toolAliases(groupIndex: number, toolIndex: number): string[] {
  const cacheKey = `${groupIndex}:${toolIndex}`
  const cached = aliasCache.get(cacheKey)
  if (cached) return cached

  const aliases = new Set<string>()
  for (const lang of LANGS) {
    const name = content[lang].stack.groups[groupIndex]?.tools[toolIndex]
    if (!name) continue
    const inBrackets = /\(([^)]+)\)/.exec(name)?.[1]
    const withoutBrackets = name.replace(/\([^)]*\)/g, ' ')
    const variants = [withoutBrackets, ...withoutBrackets.split(' / '), inBrackets ?? '', ...(EXTRA_ALIASES[name] ?? [])]
    for (const variant of variants) {
      const alias = normalize(variant)
      if (alias.length >= 2 && !AMBIGUOUS.has(alias)) aliases.add(alias)
    }
  }
  const result = [...aliases]
  aliasCache.set(cacheKey, result)
  return result
}

function projectsMentioning(aliases: string[], lang: Lang): string[] {
  return projectInfo.filter((_, index) => {
    const texts = LANGS.flatMap(l => {
      const project = content[l].projects.items[index]
      const layers = index === PROJECT.aquawing ? content[l].system.nodes.flatMap(n => n.metrics) : []
      return [projectInfo[index].title[l], project.subtitle, ...project.tags, project.description, ...layers]
    })
    const haystack = parseQuestion(texts.join(' | '))
    return aliases.some(alias => mentions(haystack, alias, true))
  }).map(info => info.title[lang])
}

function internshipsMentioning(aliases: string[], c: Content): string[] {
  return c.experience.items.filter((_, index) => {
    const haystack = parseQuestion(LANGS.map(l => content[l].experience.items[index]?.desc ?? '').join(' | '))
    return aliases.some(alias => mentions(haystack, alias, true))
  }).map(item => `${item.role} (${item.meta[0]})`)
}

const MAX_TOOLS = 4

function toolAnswer(question: Question, c: Content, lang: Lang): string | null {
  const lines: string[] = []
  c.stack.groups.forEach((group, groupIndex) => {
    group.tools.forEach((tool, toolIndex) => {
      const aliases = toolAliases(groupIndex, toolIndex)
      const isCLanguage = tool === 'C' && C_LANGUAGE.test(question.text)
      if (!isCLanguage && !aliases.some(alias => mentions(question, alias, true))) return

      const parts = [`${tool} — ${say(lang, 'catégorie', 'category')} ${quote(lang, group.name)}.`]
      const projects = projectsMentioning(aliases, lang)
      if (projects.length) parts.push(`${say(lang, 'Projets', 'Projects')}${colon(lang)} ${projects.join(', ')}.`)
      const internships = internshipsMentioning(aliases, c)
      if (internships.length) parts.push(`${say(lang, 'Stages', 'Internships')}${colon(lang)} ${internships.join(', ')}.`)
      lines.push(parts.join(' '))
    })
  })
  if (!lines.length) return null
  return [
    say(lang, 'Oui, cela fait partie de sa stack technique :', 'Yes, it is part of his tech stack:'),
    list(lines.slice(0, MAX_TOOLS)),
  ].join('\n')
}

// ---------- Entry point ----------

export function answerLocally(rawQuestion: string, siteLang: Lang): string {
  const question = parseQuestion(rawQuestion)
  const lang = detectLang(question, siteLang)
  const c = content[lang]

  const matched = topics
    .map(topic => ({ topic, score: scoreTopic(topic, question) }))
    .filter(match => match.score > 0)
  const tools = toolAnswer(question, c, lang)

  let candidates = matched
    .filter(match => !match.topic.lowPriority)
    .filter(match => !matched.some(other => other.topic.parent === match.topic.id))
  // A named tool already answers the question: no need for the whole skills list as well.
  if (tools) candidates = candidates.filter(match => match.topic.id !== 'skills' && match.topic.parent !== 'skills')
  // "His experience with drones?" is about drones, not a request for the full list of internships.
  const aboutOneSkill = Boolean(tools) || candidates.some(match => match.topic.parent === 'skills')
  if (aboutOneSkill) candidates = candidates.filter(match => match.topic.id !== 'experience' || match.score >= 3)
  candidates.sort((a, b) => b.score - a.score)

  const parts: string[] = []
  if (tools) parts.push(tools)
  const [first, second] = candidates
  if (first) {
    parts.push(first.topic.answer(c, lang))
    // A question can be about two things ("his skills and his availability?").
    if (second && (second.score === first.score || second.score >= 2)) parts.push(second.topic.answer(c, lang))
  }
  if (parts.length) return parts.join('\n\n')

  const smallTalk = matched.find(match => match.topic.lowPriority)
  return (smallTalk?.topic.answer ?? answers.fallback)(c, lang)
}
