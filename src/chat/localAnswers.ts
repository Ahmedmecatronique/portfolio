// Offline answer engine of the chatbot: no server and no API key needed.
// 1. It recognises the subject of a question from keywords (French and English,
//    one typo tolerated) and builds the answer from the texts of src/i18n.ts.
// 2. When no subject is recognised, it searches every text of the portfolio for
//    the words of the question and shows the closest passages.
// It can therefore only say what the portfolio says. Used whenever the AI
// endpoint (api/chat.ts) is not available.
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

// Number of typing mistakes between two words: a letter added, missing, replaced,
// or two neighbouring letters swapped.
function editDistance(a: string, b: string): number {
  let twoRowsUp: number[] = []
  let previous = Array.from({ length: b.length + 1 }, (_, j) => j)
  for (let i = 1; i <= a.length; i++) {
    const current = [i]
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1
      current[j] = Math.min(previous[j] + 1, current[j - 1] + 1, previous[j - 1] + cost)
      const swapped = i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]
      if (swapped) current[j] = Math.min(current[j], twoRowsUp[j - 2] + 1)
    }
    twoRowsUp = previous
    previous = current
  }
  return previous[b.length]
}

// One typo is forgiven in words of 6 letters or more ("experiance", "solidwork").
// Shorter words are too close to each other for that ("done" is not "drone").
const MIN_TYPO_LENGTH = 6

function isTypoOf(word: string, target: string): boolean {
  if (target.length < MIN_TYPO_LENGTH || word[0] !== target[0]) return false
  if (Math.abs(word.length - target.length) > 1) return false
  return editDistance(word, target) <= 1
}

// Same idea for a keyword that is only the start of a word ("competen" in "competances").
function startsWithTypoOf(token: string, stem: string): boolean {
  // A shorter form of the keyword is another word, not a typo ("stage" is not "stages").
  if (stem.length < MIN_TYPO_LENGTH || stem.startsWith(token)) return false
  return [stem.length - 1, stem.length, stem.length + 1]
    .some(length => length <= token.length && isTypoOf(token.slice(0, length), stem))
}

// A keyword matches at the start of a word ("stag" finds "stage" and "stagiaire").
// Short keywords (< 4 letters) and `exact` ones must match a whole word.
function mentions(question: Question, keyword: string, exact = false): boolean {
  if (keyword.includes(' ')) return question.text.includes(` ${keyword}${exact ? ' ' : ''}`)
  if (exact) return question.tokens.some(token => token === keyword || isTypoOf(token, keyword))
  if (keyword.length < 4) return question.tokens.includes(keyword)
  return question.tokens.some(token => token.startsWith(keyword) || startsWithTypoOf(token, keyword))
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
const firstSentence = (text: string) => text.split(/(?<=\.)\s/)[0]
// One line that sums Ahmed up, taken from the About section.
const headline = (c: Content) => `Ahmed Ghfiri — ${firstSentence(c.about.p1)}`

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

  // "What is his field?", "Il fait quoi ?"
  domain: (c: Content, lang: Lang) => [
    headline(c),
    say(lang, 'Ses domaines :', 'His fields:'),
    list(c.expertise.items.map(([title]) => title)),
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

  // Nothing recognised: still say who Ahmed is; the widget then shows the suggested questions.
  fallback: (c: Content, lang: Lang) => [
    say(lang, 'Je ne suis pas sûr d’avoir bien compris la question. En bref :', 'I am not sure I understood the question. In short:'),
    `${headline(c)} ${c.contact.availability}.`,
    say(lang,
      `Essayez une des questions ci-dessous, ou écrivez directement à Ahmed : ${contactInfo.email}`,
      `Try one of the questions below, or write to Ahmed directly: ${contactInfo.email}`),
  ].join('\n'),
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
  { id: 'unknownSkill', lowPriority: true, keys: ['know', 'connait', 'connaissance', 'maitris', 'sait', 'familiar', 'utilise', 'use', 'used', 'using', 'work with', 'travaille avec', 'experience with', 'good at', 'good in', 'bon en', 'fort en'], answer: answers.unknownSkill },
  { id: 'greeting', lowPriority: true, keys: ['bonjour', 'bonsoir', 'salut', 'coucou', 'hello', 'hi', 'hey', 'slt', 'bjr', 'good morning', 'good afternoon', 'good evening'], answer: answers.greeting },
  { id: 'thanks', lowPriority: true, keys: ['merci', 'thank', 'thx', 'parfait', 'super', 'great', 'perfect'], answer: answers.thanks },
  { id: 'identity', strong: ['qui es tu', 'tu es qui', 'who are you', 'es tu', 'tu es', 'etes vous', 'vous etes', 'are you', 'chatbot', 'un robot', 'a robot', 'un bot', 'a bot', 'un humain', 'a human'], answer: answers.identity },
  { id: 'notListed', strong: ['salaire', 'salary', 'remuner', 'gratification', 'pretention', 'compensation', 'visa', 'sponsor', 'titre de sejour', 'work permit', 'permis de travail', 'quel age', 'how old', 'age', 'birth', 'born', 'naissance', 'teletravail', 'remote', 'nationalit', 'married', 'moyenne', 'gpa', 'notes', 'grades', 'classement', 'ranking', 'religion'], answer: answers.notListed },

  { id: 'domain', strong: ['domain', 'field', 'specialit', 'speciali', 'specializ', 'secteur', 'sector', 'metier', 'filiere', 'branche', 'major', 'mecatron', 'mechatron', 'what does he do', 'what he do', 'what is he doing', 'il fait quoi', 'fait il dans la vie', 'fait quoi dans la vie'], answer: answers.domain },
  { id: 'availability', strong: ['dispo', 'avail', 'avala', 'pfe', 'libre', 'he free', 'free now', 'free to'], keys: ['stage', 'stagiaire', 'internship', 'intern', 'fin d etudes', 'final year', 'end of studies', 'quand', 'when', 'start', 'begin', 'debut', 'commenc', 'join', 'rejoindre', 'integrer', 'duree', 'duration', 'how long', 'combien de temps', 'period', 'mois', 'month', 'recherche', 'cherche', 'looking for', 'seeking', 'mobilit', 'mobile en', 'relocat', 'france', 'alternance', 'apprenti', 'opportunit', 'open to', 'ouvert', 'emploi', 'cdi', 'job', 'full time', 'temps plein'], answer: answers.availability },
  { id: 'contact', strong: ['contact', 'joindre', 'email', 'mail', 'gmail', 'telephone', 'phone', 'whatsapp', 'linkedin', 'coordonnees', 'reach', 'get in touch'], keys: ['numero', 'number', 'tel', 'appeler', 'call him', 'github', 'rendez vous', 'entretien', 'interview', 'meeting', 'talk to', 'speak to', 'parler avec', 'lui parler', 'lui ecrire', 'ecrire'], answer: answers.contact },
  { id: 'cv', strong: ['cv', 'c v', 'resume', 'curriculum', 'telecharger', 'download'], answer: answers.cv },
  { id: 'location', strong: ['habite', 'localis', 'located', 'based', 'ville', 'city', 'pays', 'country', 'tunis', 'he from', 'from where', 'd ou', 'vient il', 'il vient', 'origine', 'live in', 'lives'], keys: ['where is', 'where does', 'ou est', 'ou il', 'ou vit', 'location', 'live', 'vit', 'adresse', 'address'], answer: answers.location },
  { id: 'languages', strong: ['langue', 'anglais', 'english', 'francais', 'french', 'arabe', 'arabic', 'allemand', 'german', 'espagnol', 'spanish', 'bilingu', 'toeic', 'toefl', 'ielts'], keys: ['parle', 'speak', 'language'], answer: answers.languages },
  { id: 'education', strong: ['esprit', 'iset', 'diplom', 'degree'], keys: ['formation', 'etud', 'study', 'studi', 'student', 'ecole', 'school', 'universit', 'licence', 'bachelor', 'education', 'cursus', 'academi', 'graduat', 'lycee', 'baccalaureat', 'bac', 'niveau', 'level', 'annee', 'year', 'ingenieur', 'engineer'], answer: answers.education },
  { id: 'certifications', strong: ['certif', 'cswa', 'nvidia', 'onramp'], keys: ['attestation', 'badge', 'mooc'], answer: answers.certifications },
  { id: 'engagement', strong: ['club', 'ieee', 'associat', 'benevol', 'volunteer', 'extracurricular', 'parascolaire', 'leadership'], keys: ['engagement', 'involve', 'activit', 'communaut', 'community', 'equipe', 'team'], answer: answers.engagement },
  { id: 'strengths', keys: ['pourquoi', 'why', 'atout', 'strength', 'point fort', 'points forts', 'qualit', 'recrut', 'hire', 'embauch', 'valeur ajoutee', 'stand out', 'differenc', 'meilleur', 'best', 'avantage', 'unique'], answer: answers.strengths },
  { id: 'profile', keys: ['profil', 'present', 'qui est', 'c est qui', 'who is', 'about him', 'about ahmed', 'parle moi', 'parle de lui', 'tell me more', 'decri', 'describ', 'introduc', 'en bref', 'summar', 'overview', 'apercu', 'bio', 'info', 'savoir plus'], answer: answers.profile },

  { id: 'experience', strong: ['stages', 'internships', 'experiences', 'work experience', 'experience professionnelle'], keys: ['experienc', 'stage', 'stagiaire', 'internship', 'a fait', 'il fait', 'effectue', 'deja', 'did', 'done', 'has he', 'previous', 'past', 'precedent', 'parcours', 'entreprise', 'compan', 'worked', 'travaill', 'professionnel', 'professional', 'background', 'career', 'carriere'], answer: answers.experience },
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

  { id: 'skills', keys: ['competen', 'skil', 'stack', 'technolog', 'outil', 'tool', 'expertise', 'savoir faire', 'sait faire', 'peut faire', 'can do', 'able to', 'capable', 'abilit', 'capacit', 'technique', 'technical'], answer: answers.skills },
  { id: 'mechanical', parent: 'skills', keys: ['mecani', 'mechanic', 'cao', 'cad', 'conception', 'simulation', 'fea', 'elements finis', 'finite element', 'structur', 'aerodynam', 'usinage', 'machining'], answer: domainAnswer(EXPERTISE.mechanical, [STACK.mechanical]) },
  { id: 'electronics', parent: 'skills', keys: ['electroni', 'embarque', 'embedded', 'hardware', 'pcb', 'firmware', 'microcontr', 'circuit', 'carte', 'board', 'capteur', 'sensor', 'temps reel', 'real time'], answer: domainAnswer(EXPERTISE.electronics, [STACK.electronics]) },
  { id: 'programming', parent: 'skills', strong: ['langage', 'programming language'], keys: ['programm', 'coding', 'code', 'coder', 'developp', 'develop', 'software', 'logiciel', 'informatique'], answer: domainAnswer(null, [STACK.programming]) },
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

// ---------- Search in the whole portfolio ----------
// Safety net for questions no topic recognises: every entry of the portfolio is a
// passage, and the passages sharing the most (and the rarest) words with the
// question are shown.

type Passage = { words: string[]; line: Answer; full?: Answer }

// Words that say nothing about the subject of a question.
const STOP_WORDS = new Set([
  ...FRENCH_WORDS, ...ENGLISH_WORDS,
  'au', 'aux', 'ce', 'cet', 'cette', 'ces', 'ca', 'cela', 'on', 'ils', 'elles', 'nous', 'tu', 'moi', 'toi', 'leur', 'ne', 'pas', 'plus', 'tres', 'bien', 'aussi', 'mais', 'donc', 'alors', 'si', 'oui', 'non', 'ont', 'sont', 'etre', 'avoir', 'faire', 'veux', 'veut', 'dire', 'comme', 'par', 'sans', 'chez', 'entre', 'quelque', 'chose', 'savoir',
  'it', 'was', 'were', 'be', 'been', 'had', 'they', 'your', 'my', 'we', 'whom', 'could', 'would', 'should', 'will', 'some', 'this', 'that', 'these', 'those', 'there', 'more', 'much', 'many', 'not', 'no', 'yes', 'please', 'like', 'get', 'give', 'want', 'need', 'also', 'just', 'as', 'from', 'by', 'to', 'on', 'at', 'or', 'but', 'so', 'if', 'something', 'anything',
  'ahmed', 'ghfiri',
])

const wordsOf = (texts: string[]) => [...new Set(normalize(texts.join(' ')).split(' ').filter(word => word.length >= 2 && !STOP_WORDS.has(word)))]

// Same word, same word family ("automation" / "automatisation", "robot" / "robotique"), or one typo.
function sameWord(a: string, b: string): boolean {
  if (a === b) return true
  const shorter = Math.min(a.length, b.length)
  const sharedStart = Math.max(5, shorter - 3)
  const sameFamily = shorter >= 5 && Math.abs(a.length - b.length) <= 4 && a.slice(0, sharedStart) === b.slice(0, sharedStart)
  if (sameFamily) return true
  return isTypoOf(a, b)
}

let passageCache: Passage[] | null = null

function passages(): Passage[] {
  if (passageCache) return passageCache
  // Passages are searched in both languages, whatever the language of the question.
  const inBothLanguages = (pick: (c: Content, lang: Lang) => string[]) => wordsOf(LANGS.flatMap(lang => pick(content[lang], lang)))

  passageCache = [
    ...content.fr.projects.items.map((_, i): Passage => ({
      words: inBothLanguages((c, lang) => [projectInfo[i].title[lang], c.projects.items[i].subtitle, c.projects.items[i].meta, c.projects.items[i].description, ...c.projects.items[i].tags]),
      line: (c, lang) => `${say(lang, 'Projet', 'Project')} ${projectInfo[i].title[lang]} — ${c.projects.items[i].subtitle}. ${c.projects.items[i].description}`,
      full: projectAnswer(i),
    })),
    ...content.fr.experience.items.map((_, i): Passage => ({
      words: inBothLanguages(c => [c.experience.items[i].role, ...c.experience.items[i].meta, c.experience.items[i].desc]),
      line: (c, lang) => `${say(lang, 'Stage', 'Internship')}${colon(lang)} ${experienceLine(c.experience.items[i])}`,
    })),
    ...content.fr.expertise.items.map((_, i): Passage => ({
      words: inBothLanguages(c => c.expertise.items[i]),
      line: (c, lang) => `${c.expertise.items[i][0]}${colon(lang)} ${c.expertise.items[i][1]}.`,
    })),
    ...content.fr.system.nodes.map((_, i): Passage => ({
      words: inBothLanguages(c => [c.system.nodes[i].title, c.system.nodes[i].detail, ...c.system.nodes[i].metrics]),
      line: (c, lang) => `AquaWing, ${say(lang, 'couche', 'layer')} ${quote(lang, c.system.nodes[i].title)}${colon(lang)} ${c.system.nodes[i].detail} (${c.system.nodes[i].metrics.join(', ')})`,
    })),
    ...content.fr.education.formationItems.map((_, i): Passage => ({
      words: inBothLanguages(c => c.education.formationItems[i]),
      line: (c, lang) => `${c.education.formation}${colon(lang)} ${c.education.formationItems[i][0]} — ${c.education.formationItems[i][1]}. ${c.education.formationItems[i][2]}`,
    })),
    ...content.fr.certifications.items.map((_, i): Passage => ({
      words: inBothLanguages(c => c.certifications.items[i]),
      line: (c, lang) => {
        const [date, name, issuer] = c.certifications.items[i]
        return `Certification${colon(lang)} ${name} — ${issuer} (${date})`
      },
    })),
    ...content.fr.education.engagementItems.map((_, i): Passage => ({
      words: inBothLanguages(c => c.education.engagementItems[i]),
      line: (c, lang) => {
        const [name, period, role] = c.education.engagementItems[i]
        return `${c.education.engagement}${colon(lang)} ${role} — ${name}${period ? ` (${period})` : ''}`
      },
    })),
    ...content.fr.stack.groups.map((_, i): Passage => ({
      words: inBothLanguages(c => [c.stack.groups[i].name, ...c.stack.groups[i].tools]),
      line: (c, lang) => `${c.stack.groups[i].name}${colon(lang)} ${c.stack.groups[i].tools.join(', ')}.`,
    })),
    {
      words: inBothLanguages(c => [c.contact.lead, c.contact.availability, c.contact.location, c.contact.languages]),
      line: c => `${c.contact.availability}. ${c.contact.location}. ${c.contact.languages}.`,
      full: answers.availability,
    },
  ]
  return passageCache
}

const MAX_PASSAGES = 3

function searchPortfolio(question: Question, c: Content, lang: Lang): string | null {
  const all = passages()
  // A word found in few passages says more about the subject than a common one.
  const queryWords = wordsOf([question.tokens.join(' ')])
    .filter(word => word.length >= 3)
    .map(word => {
      const found = all.map(passage => passage.words.some(other => sameWord(word, other)))
      const count = found.filter(Boolean).length
      return { found, weight: count ? Math.log(1 + all.length / count) : 0 }
    })

  const scored = all
    .map((passage, index) => ({ passage, score: queryWords.reduce((sum, word) => sum + (word.found[index] ? word.weight : 0), 0) }))
    .filter(match => match.score > 0)
    .sort((a, b) => b.score - a.score)
  if (!scored.length) return null

  const best = scored.filter(match => match.score >= scored[0].score * 0.75).slice(0, MAX_PASSAGES)
  const lead = say(lang, 'Voici ce que j’ai trouvé de plus proche dans le portfolio :', 'Here is the closest match I found in the portfolio:')
  if (best.length === 1) {
    const { full, line } = best[0].passage
    return `${lead}\n${(full ?? line)(c, lang)}`
  }
  return `${lead}\n${list(best.map(match => match.passage.line(c, lang)))}`
}

// ---------- Entry point ----------

/** `understood` is false when the question could not be related to the portfolio at all. */
export type LocalAnswer = { text: string; understood: boolean }

export function answerLocally(rawQuestion: string, siteLang: Lang): LocalAnswer {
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
  if (parts.length) return { text: parts.join('\n\n'), understood: true }

  // "Hello", "merci beaucoup": a short message that is only small talk.
  const politeness = matched.find(match => match.topic.id === 'greeting' || match.topic.id === 'thanks')
  if (politeness && question.tokens.length <= 4) return { text: politeness.topic.answer(c, lang), understood: true }

  // No topic recognised: look for the words of the question anywhere in the portfolio.
  const found = searchPortfolio(question, c, lang)
  if (found) return { text: found, understood: true }

  const smallTalk = matched.find(match => match.topic.lowPriority)
  if (smallTalk) return { text: smallTalk.topic.answer(c, lang), understood: true }
  return { text: answers.fallback(c, lang), understood: false }
}
