// Offline answer engine of the chatbot: no server and no API key needed.
// Everything it says comes from the database src/chat/knowledge/knowledge.fr.md
// (knowledge.en.md for questions in English), read through knowledge.ts.
// 1. It recognises the subject of a question from keywords (French and English,
//    one typo tolerated) and answers with the matching part of the database.
// 2. A tool or technology named in the question is looked up in the skills table.
// 3. When nothing is recognised, it searches every line of the database for the
//    words of the question and shows the closest ones.
// Used whenever the AI endpoint (api/chat.ts) is not available.
import type { Lang } from '../i18n'
import { knowledge } from './knowledge'
import type { Block, Knowledge, Section } from './knowledge'
import { contactInfo } from './profile'

// Section numbers of the database ("## 3. Projets" → '3'). Keep in sync with the Markdown files.
const SECTION = { hero: '1', about: '2', projects: '3', experience: '4', education: '5', skills: '6', certifications: '7', recommendation: '8', engagement: '9', languages: '10', contact: '11' }
// Positions of the entries inside sections 3 (projects) and 4 (experience), and of the rows of the skills table.
const PROJECT = { aquawing: 0, arm: 1, fixedPoint: 2, irradiation: 3, technozor: 4 }
const COMPANY = { technozor: 0, steg: 1, coficab: 2, liege: 3, mecaniqueGenerale: 4 }
const SKILL_ROW = { embedded: 0, boards: 1, peripherals: 2, communication: 3, pcb: 4, digital: 5, robotics: 6, ai: 7, automation: 8, cad: 9, simulation: 10, software: 11, testing: 12 }
// The first two rows of the "key figures" table of section 2 are the class rankings.
const RANKING_ROWS = 2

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
// Short keywords (< 4 letters) and `exact` ones must match a whole word, and a
// keyword written with a final "$" must be that very word, without any typo.
function mentions(question: Question, keyword: string, exact = false): boolean {
  if (keyword.endsWith('$')) return question.tokens.includes(keyword.slice(0, -1))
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

// ---------- Reading the database ----------

const list = (lines: string[]) => lines.map(line => `• ${line}`).join('\n')
const say = (lang: Lang, fr: string, en: string) => (lang === 'fr' ? fr : en)
const colon = (lang: Lang) => (lang === 'fr' ? ' :' : ':')
const quote = (lang: Lang, text: string) => (lang === 'fr' ? `« ${text} »` : `“${text}”`)

const sectionOf = (kb: Knowledge, id: string) => kb.sections.find(section => section.id === id)
const entriesOf = (kb: Knowledge, id: string) => sectionOf(kb, id)?.children ?? []
const blocksOf = (kb: Knowledge, id: string) => sectionOf(kb, id)?.blocks ?? []
const headline = (kb: Knowledge) => `${kb.meta.nom} — ${kb.meta.titre}`

// Labels of the project sheets, in French and in English.
const LABEL = { summary: ['resume', 'summary'] }
const labelled = (entry: Section, names: string[]) =>
  entry.blocks.find(block => block.label && names.some(name => normalize(block.label ?? '').startsWith(name)))?.value ?? ''

// "Résumé (carte)" → "Résumé", "Expérience professionnelle (timeline)" → "Expérience professionnelle".
const withoutNote = (text: string) => text.replace(/\s*\([^)]*\)$/, '')

// "See the details in the Experience section" makes no sense inside a chat answer.
const isCrossReference = (block: Block) => /^(voir le d[ée]tail|see the details)/i.test(block.text)

function blockLine(block: Block, lang: Lang): string {
  const text = block.label ? `${withoutNote(block.label)}${colon(lang)} ${block.value ?? ''}`.trimEnd() : block.text
  if (block.kind === 'text' || block.kind === 'quote') return text
  return block.depth ? `   – ${text}` : `• ${text}`
}

const renderBlocks = (blocks: Block[], lang: Lang) =>
  blocks.filter(block => !isCrossReference(block)).map(block => blockLine(block, lang)).join('\n')

// A whole sheet: a project, an internship or a school.
const renderEntry = (entry: Section, lang: Lang) => `${entry.title}\n${renderBlocks(entry.blocks, lang)}`

// One line per sheet, for overviews.
function projectLine(entry: Section, lang: Lang): string {
  const summary = labelled(entry, LABEL.summary)
  return summary ? `${entry.title}${colon(lang)} ${summary}` : entry.title
}
const roleLine = (entry: Section) => entry.blocks.find(block => block.kind === 'text')?.text ?? ''
const internshipLine = (entry: Section) => `${entry.title} — ${roleLine(entry)}`

// Section 2 "About": introduction paragraphs, what he is looking for, qualities, key figures.
function about(kb: Knowledge) {
  const blocks = blocksOf(kb, SECTION.about)
  return {
    intro: blocks.filter(block => block.kind === 'text' && !block.lead && !block.label).map(block => block.text),
    seeking: blocks.find(block => block.kind === 'text' && block.lead)?.text ?? '',
    qualities: blocks.find(block => block.kind === 'text' && block.label),
    figures: blocks.filter(block => block.kind === 'row'),
  }
}

// ---------- Answers ----------

type Answer = (kb: Knowledge, lang: Lang) => string

const entryAnswer = (sectionId: string, index: number): Answer => (kb, lang) => {
  const entry = entriesOf(kb, sectionId)[index]
  return entry ? renderEntry(entry, lang) : ''
}

// A project carried out during an internship: the project sheet, then the internship itself.
const projectWithInternship = (project: number, company: number): Answer => (kb, lang) =>
  [entryAnswer(SECTION.projects, project)(kb, lang), entryAnswer(SECTION.experience, company)(kb, lang)].filter(Boolean).join('\n\n')

// Rows of the skills table, then the projects and internships where they were used.
const skillRowsAnswer = (...rows: number[]): Answer => (kb, lang) => {
  const table = skillRows(kb)
  const picked = rows.map(index => table[index]).filter(Boolean)
  if (!picked.length) return ''
  const lines = picked.map(row => `${row.category}${colon(lang)} ${row.items.map(item => item.name).join(', ')}.`)
  const aliases = picked.flatMap(row => row.items.flatMap(item => item.aliases))
  return [...lines, ...usageLines(kb, lang, aliases, 'related')].join('\n')
}

// Everything that mentions a subject: projects, internships and involvement.
function subjectAnswer(aliases: string[]): Answer {
  return (kb, lang) => {
    const projects = entriesMentioning(entriesOf(kb, SECTION.projects), aliases).map(entry => projectLine(entry, lang))
    const internships = entriesMentioning(entriesOf(kb, SECTION.experience), aliases).map(internshipLine)
    const involvement = blocksOf(kb, SECTION.engagement)
      .filter(block => aliases.some(alias => mentions(parseQuestion(block.text), alias, true)))
      .map(block => block.text)
    return [
      projects.length ? `${say(lang, 'Projets', 'Projects')}${colon(lang)}\n${list(projects)}` : '',
      internships.length ? `${say(lang, 'Stages', 'Internships')}${colon(lang)}\n${list(internships)}` : '',
      involvement.length ? `${say(lang, 'Engagement', 'Involvement')}${colon(lang)}\n${list(involvement)}` : '',
    ].filter(Boolean).join('\n')
  }
}

const answers = {
  greeting: (_kb: Knowledge, lang: Lang) => say(lang,
    'Bonjour ! Je peux vous renseigner sur le profil d’Ahmed Ghfiri : parcours, projets, compétences, disponibilité et contact. Que souhaitez-vous savoir ?',
    'Hello! I can tell you about Ahmed Ghfiri’s profile: background, projects, skills, availability and contact details. What would you like to know?'),

  thanks: (_kb: Knowledge, lang: Lang) => say(lang,
    `Avec plaisir ! Pour aller plus loin, vous pouvez écrire directement à Ahmed : ${contactInfo.email}`,
    `You are welcome! To go further, you can write to Ahmed directly: ${contactInfo.email}`),

  identity: (_kb: Knowledge, lang: Lang) => say(lang,
    'Je suis un assistant automatique intégré à ce portfolio, pas Ahmed lui-même. Je réponds uniquement à partir des informations de son portfolio.',
    'I am an automated assistant built into this portfolio, not Ahmed himself. I only answer from the information of his portfolio.'),

  profile: (kb: Knowledge, lang: Lang) => [
    headline(kb),
    say(lang, 'Il se présente ainsi :', 'He introduces himself as follows:'),
    quote(lang, about(kb).intro.join('\n')),
    `${say(lang, 'Disponibilité', 'Availability')}${colon(lang)} ${kb.meta.disponibilite}.`,
  ].join('\n'),

  // "What is his field?", "Il fait quoi ?"
  domain: (kb: Knowledge, lang: Lang) => [
    headline(kb),
    say(lang, 'Ses domaines de compétence :', 'His areas of expertise:'),
    list(skillRows(kb).map(row => row.category)),
    `${say(lang, 'Disponibilité', 'Availability')}${colon(lang)} ${kb.meta.disponibilite}.`,
  ].join('\n'),

  strengths: (kb: Knowledge, lang: Lang) => {
    const { figures, qualities } = about(kb)
    const recommendation = blocksOf(kb, SECTION.recommendation).filter(block => block.kind === 'quote').map(block => block.text)
    return [
      say(lang, 'Ce que montre son portfolio :', 'What his portfolio shows:'),
      list(figures.map(row => row.cells?.join(' ') ?? row.text)),
      qualities ? blockLine(qualities, lang) : '',
      recommendation.length ? `${say(lang, 'Recommandation', 'Recommendation')}${colon(lang)} ${recommendation.join(' ')}` : '',
    ].filter(Boolean).join('\n')
  },

  ranking: (kb: Knowledge, lang: Lang) => {
    const rows = about(kb).figures.slice(0, RANKING_ROWS)
    if (!rows.length) return ''
    return [
      say(lang, 'Ses résultats, d’après son portfolio :', 'His results, according to his portfolio:'),
      list(rows.map(row => row.cells?.join(' ') ?? row.text)),
      say(lang,
        'Le portfolio ne donne pas ses notes ni sa moyenne.',
        'The portfolio does not give his grades or his average.'),
    ].join('\n')
  },

  qualities: (kb: Knowledge, lang: Lang) => {
    const { qualities } = about(kb)
    const recommendation = renderBlocks(blocksOf(kb, SECTION.recommendation), lang)
    return [qualities ? blockLine(qualities, lang) : '', recommendation].filter(Boolean).join('\n\n')
  },

  recommendation: (kb: Knowledge, lang: Lang) => renderBlocks(blocksOf(kb, SECTION.recommendation), lang),

  // Long-term plans: a PhD, research.
  goal: (kb: Knowledge, lang: Lang) => {
    const { seeking } = about(kb)
    return seeking ? `${say(lang, 'Son objectif, avec ses mots', 'His goal, in his words')}${colon(lang)} ${quote(lang, seeking)}` : ''
  },

  availability: (kb: Knowledge, lang: Lang) => {
    const { seeking } = about(kb)
    return [
      `${say(lang, 'Disponibilité', 'Availability')}${colon(lang)} ${kb.meta.disponibilite}.`,
      seeking ? `${say(lang, 'Sa recherche, avec ses mots', 'What he is looking for, in his words')}${colon(lang)} ${quote(lang, seeking)}` : '',
      `${say(lang, 'Localisation', 'Location')}${colon(lang)} ${kb.meta.localisation}. ${say(lang, 'Langues', 'Languages')}${colon(lang)} ${kb.meta.langues}.`,
    ].filter(Boolean).join('\n')
  },

  contact: (kb: Knowledge, lang: Lang) => [
    say(lang, 'Vous pouvez contacter Ahmed directement :', 'You can contact Ahmed directly:'),
    list([
      `E-mail${colon(lang)} ${contactInfo.email}`,
      `${say(lang, 'Téléphone / WhatsApp', 'Phone / WhatsApp')}${colon(lang)} ${contactInfo.whatsapp} (${contactInfo.whatsappUrl})`,
      `LinkedIn${colon(lang)} ${contactInfo.linkedin}`,
      `GitHub${colon(lang)} ${contactInfo.github}`,
    ]),
    `${say(lang, 'Disponibilité', 'Availability')}${colon(lang)} ${kb.meta.disponibilite}.`,
  ].join('\n'),

  cv: (_kb: Knowledge, lang: Lang) => say(lang,
    `Le CV d’Ahmed est téléchargeable en PDF, dans la section Contact du site. Un CV ciblé par domaine est aussi proposé dans la section Expertise.\nCV général : ${contactInfo.site}/cv/Ahmed_Ghfiri_CV_FR.pdf`,
    `Ahmed’s résumé can be downloaded as a PDF from the Contact section of the site. A résumé tailored to each field is also available in the Expertise section.\nGeneral résumé: ${contactInfo.site}/cv/Ahmed_Ghfiri_CV_EN.pdf`),

  location: (kb: Knowledge, lang: Lang) => [
    `${say(lang, 'Localisation', 'Location')}${colon(lang)} ${kb.meta.localisation}.`,
    `${say(lang, 'Disponibilité', 'Availability')}${colon(lang)} ${kb.meta.disponibilite}.`,
  ].join('\n'),

  languages: (kb: Knowledge, lang: Lang) => {
    const rows = blocksOf(kb, SECTION.languages).filter(block => block.kind === 'row')
    if (!rows.length) return `${say(lang, 'Langues', 'Languages')}${colon(lang)} ${kb.meta.langues}.`
    return `${say(lang, 'Langues', 'Languages')}${colon(lang)}\n${list(rows.map(row => (row.cells ?? [row.text]).join(`${colon(lang)} `)))}`
  },

  education: (kb: Knowledge, lang: Lang) =>
    entriesOf(kb, SECTION.education).map(entry => renderEntry(entry, lang)).join('\n\n'),

  certifications: (kb: Knowledge, lang: Lang) => {
    const blocks = blocksOf(kb, SECTION.certifications)
    const rows = blocks.filter(block => block.kind === 'row').map(row => {
      const [name, issuer, date, reference] = row.cells ?? []
      const id = reference ? (reference.startsWith('http') ? ` · ${reference}` : ` · ID ${reference}`) : ''
      return `${name} — ${issuer} (${date})${id}`
    })
    const others = blocks.filter(block => block.kind !== 'row').map(block => blockLine(block, lang))
    return [`${rows.length} certifications${colon(lang)}`, list(rows), ...others].join('\n')
  },

  experience: (kb: Knowledge, lang: Lang) => {
    const entries = entriesOf(kb, SECTION.experience)
    if (!entries.length) return ''
    return [
      say(lang, `Ahmed a effectué ${entries.length} stages :`, `Ahmed has completed ${entries.length} internships:`),
      list(entries.map(internshipLine)),
      say(lang,
        `Demandez-moi le détail d’un stage, par exemple « ${entries[0].title} ».`,
        `Ask me for the details of an internship, for example “${entries[0].title}”.`),
    ].join('\n')
  },

  engagement: (kb: Knowledge, lang: Lang) => {
    const section = sectionOf(kb, SECTION.engagement)
    return section ? `${withoutNote(section.title)}${colon(lang)}\n${renderBlocks(section.blocks, lang)}` : ''
  },

  projects: (kb: Knowledge, lang: Lang) => {
    const entries = entriesOf(kb, SECTION.projects)
    if (!entries.length) return ''
    return [
      say(lang, `Ahmed présente ${entries.length} projets :`, `Ahmed presents ${entries.length} projects:`),
      list(entries.map(entry => projectLine(entry, lang))),
      say(lang,
        'Demandez-moi le détail d’un projet, par exemple « AquaWing ».',
        'Ask me for the details of a project, for example “AquaWing”.'),
    ].join('\n')
  },

  skills: (kb: Knowledge, lang: Lang) => {
    const top = blocksOf(kb, SECTION.skills).find(block => block.kind === 'text' && block.group && normalize(block.group).includes('top'))
    return [
      top ? `${say(lang, 'Ses compétences principales', 'His main skills')}${colon(lang)} ${top.text}` : '',
      say(lang, 'Toutes ses compétences, par catégorie :', 'All his skills, by category:'),
      list(skillRows(kb).map(row => `${row.category}${colon(lang)} ${row.items.map(item => item.name).join(', ')}`)),
    ].filter(Boolean).join('\n')
  },

  // "Does he know X?" where X is not in the database: say so, then show what is covered.
  unknownSkill: (kb: Knowledge, lang: Lang) => [
    say(lang,
      'Je ne trouve pas cet élément dans son portfolio. Voici les domaines qu’il couvre :',
      'I cannot find this in his portfolio. Here are the areas it covers:'),
    list(skillRows(kb).map(row => row.category)),
    `${say(lang, 'Pour en avoir le cœur net, écrivez à Ahmed', 'To be sure, write to Ahmed')}${colon(lang)} ${contactInfo.email}`,
  ].join('\n'),

  notListed: (_kb: Knowledge, lang: Lang) => say(lang,
    `Cette information ne figure pas dans le portfolio, et je préfère ne pas l’inventer. Le plus simple est de poser la question directement à Ahmed : ${contactInfo.email}`,
    `This information is not in the portfolio, and I would rather not make it up. The easiest way is to ask Ahmed directly: ${contactInfo.email}`),

  // Nothing recognised: still say who Ahmed is; the widget then shows the suggested questions.
  fallback: (kb: Knowledge, lang: Lang) => [
    say(lang, 'Je ne suis pas sûr d’avoir bien compris la question. En bref :', 'I am not sure I understood the question. In short:'),
    headline(kb),
    `${say(lang, 'Disponibilité', 'Availability')}${colon(lang)} ${kb.meta.disponibilite}.`,
    say(lang,
      `Essayez une des questions ci-dessous, ou écrivez directement à Ahmed : ${contactInfo.email}`,
      `Try one of the questions below, or write to Ahmed directly: ${contactInfo.email}`),
  ].join('\n'),
}

// ---------- Topics: which keywords lead to which answer ----------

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
  { id: 'notListed', strong: ['salaire', 'salary', 'remuner', 'gratification', 'pretention', 'compensation', 'visa', 'sponsor', 'titre de sejour', 'work permit', 'permis de travail', 'quel age', 'how old', 'age', 'birth', 'born', 'naissance', 'teletravail', 'remote', 'nationalit', 'married', 'religion'], answer: answers.notListed },

  { id: 'domain', strong: ['domain', 'field', 'specialit', 'speciali', 'specializ', 'secteur', 'sector', 'metier', 'filiere', 'branche', 'major', 'mecatron', 'mechatron', 'what does he do', 'what he do', 'what is he doing', 'il fait quoi', 'fait il dans la vie', 'fait quoi dans la vie'], answer: answers.domain },
  { id: 'availability', strong: ['dispo', 'avail', 'avala', 'pfe', 'libre', 'he free', 'free now', 'free to'], keys: ['stage', 'stagiaire', 'internship', 'intern', 'fin d etudes', 'final year', 'end of studies', 'quand', 'when', 'start', 'begin', 'debut', 'commenc', 'join', 'rejoindre', 'integrer', 'duree', 'duration', 'how long', 'combien de temps', 'period', 'mois', 'month', 'recherche', 'cherche', 'looking for', 'seeking', 'mobilit', 'mobile en', 'relocat', 'france', 'alternance', 'apprenti', 'opportunit', 'open to', 'ouvert', 'emploi', 'cdi', 'job', 'full time', 'temps plein'], answer: answers.availability },
  { id: 'goal', strong: ['doctorat', 'phd', 'these', 'thesis', 'long terme', 'long term', 'projet professionnel', 'career plan', 'career goal'], keys: ['objectif', 'goal', 'ambition', 'futur', 'future', 'avenir', 'plus tard', 'laboratoire', 'laboratory', 'research lab'], answer: answers.goal },
  { id: 'contact', strong: ['contact', 'joindre', 'email', 'mail', 'gmail', 'telephone', 'phone', 'whatsapp', 'linkedin', 'coordonnees', 'reach', 'get in touch'], keys: ['numero', 'number', 'tel', 'appeler', 'call him', 'github', 'rendez vous', 'entretien', 'interview', 'meeting', 'talk to', 'speak to', 'parler avec', 'lui parler', 'lui ecrire', 'ecrire'], answer: answers.contact },
  { id: 'cv', strong: ['cv', 'c v', 'resume', 'curriculum', 'telecharger', 'download'], answer: answers.cv },
  { id: 'location', strong: ['habite', 'localis', 'located', 'based', 'ville', 'city', 'pays', 'country', 'tunis', 'he from', 'from where', 'd ou', 'vient il', 'il vient', 'origine', 'live in', 'lives'], keys: ['where is', 'where does', 'ou est', 'ou il', 'ou vit', 'location', 'live', 'vit', 'adresse', 'address'], answer: answers.location },
  { id: 'languages', strong: ['langue$', 'langues$', 'anglais', 'english', 'francais', 'french', 'arabe', 'arabic', 'allemand', 'german', 'espagnol', 'spanish', 'bilingu', 'toeic', 'toefl', 'ielts'], keys: ['parle', 'speak', 'language'], answer: answers.languages },
  { id: 'education', strong: ['esprit', 'iset', 'diplom', 'degree'], keys: ['formation', 'etud', 'study', 'studi', 'student', 'ecole', 'school', 'universit', 'licence', 'bachelor', 'education', 'cursus', 'academi', 'graduat', 'lycee', 'baccalaureat', 'bac', 'niveau', 'level', 'annee', 'year', 'ingenieur', 'engineer', 'matiere', 'subject', 'cours', 'course', 'mention'], answer: answers.education },
  { id: 'ranking', strong: ['classement', 'ranking', 'rang', 'rank', 'moyenne', 'gpa', 'notes', 'grades', 'major de promo', 'premier de', 'top of', 'resultats scolaires', 'academic results'], answer: answers.ranking },
  { id: 'certifications', strong: ['certif', 'cswa', 'cswp', 'nvidia', 'onramp'], keys: ['attestation', 'badge', 'mooc'], answer: answers.certifications },
  { id: 'recommendation', strong: ['recommand', 'recommend', 'referenc', 'temoignage', 'testimonial', 'lettre', 'letter'], keys: ['avis', 'professeur', 'teacher', 'enseignant', 'opinion'], answer: answers.recommendation },
  { id: 'qualities', strong: ['qualit', 'soft skill', 'personnalit', 'personality', 'caractere', 'savoir etre'], keys: ['serieux', 'rigueur', 'curieux', 'motiv'], answer: answers.qualities },
  { id: 'engagement', strong: ['club', 'ieee', 'associat', 'benevol', 'volunteer', 'extracurricular', 'parascolaire', 'leadership', 'f1'], keys: ['engagement', 'involve', 'activit', 'communaut', 'community', 'equipe', 'team', 'competition', 'concours'], answer: answers.engagement },
  { id: 'strengths', keys: ['pourquoi', 'why', 'atout', 'strength', 'point fort', 'points forts', 'recrut', 'hire', 'embauch', 'valeur ajoutee', 'stand out', 'differenc', 'meilleur', 'best', 'avantage', 'unique', 'chiffres', 'figures'], answer: answers.strengths },
  { id: 'profile', keys: ['profil', 'present', 'qui est', 'c est qui', 'who is', 'about him', 'about ahmed', 'parle moi', 'parle de lui', 'tell me more', 'decri', 'describ', 'introduc', 'en bref', 'summar', 'overview', 'apercu', 'bio', 'info', 'savoir plus'], answer: answers.profile },

  { id: 'experience', strong: ['stages', 'internships', 'experiences', 'work experience', 'experience professionnelle'], keys: ['experienc', 'stage', 'stagiaire', 'internship', 'a fait', 'il fait', 'effectue', 'deja', 'did', 'done', 'has he', 'previous', 'past', 'precedent', 'parcours', 'entreprise', 'compan', 'worked', 'travaill', 'professionnel', 'professional', 'background', 'career', 'carriere'], answer: answers.experience },
  { id: 'technozor', parent: 'experience', strong: ['technozor'], answer: entryAnswer(SECTION.experience, COMPANY.technozor) },
  { id: 'steg', parent: 'experience', strong: ['steg', 'reseau electrique', 'electricity network', 'power grid'], answer: entryAnswer(SECTION.experience, COMPANY.steg) },
  { id: 'coficab', parent: 'experience', strong: ['coficab'], answer: entryAnswer(SECTION.experience, COMPANY.coficab) },
  { id: 'liege', parent: 'experience', strong: ['liege', 'societe nouvelle'], answer: entryAnswer(SECTION.experience, COMPANY.liege) },
  { id: 'mecaniqueGenerale', parent: 'experience', strong: ['mecanique generale', 'usinage', 'machining'], answer: entryAnswer(SECTION.experience, COMPANY.mecaniqueGenerale) },

  { id: 'projects', strong: ['projets', 'projects'], keys: ['projet', 'project', 'realis', 'portfolio', 'travaux', 'built', 'construit', 'achievement', 'open source'], answer: answers.projects },
  { id: 'aquawing', parent: 'projects', strong: ['aquawing', 'aqua wing', 'vtol', 'sauvetage', 'rescue', 'bouee', 'buoy', 'cdio', 'station sol', 'ground station'], answer: entryAnswer(SECTION.projects, PROJECT.aquawing) },
  { id: 'arm', parent: 'projects', strong: ['bras', '6 axes', '6 axis', 'six axes', 'six axis', 'manipulat', 'robotic arm', 'robot arm', 'jumeau numerique', 'digital twin'], answer: entryAnswer(SECTION.projects, PROJECT.arm) },
  { id: 'fixedPoint', parent: 'projects', strong: ['virgule fixe', 'fixed point', 'quadri', 'quadcopter', 'f103', 'nrf24', 'sans fpu', 'without fpu'], answer: entryAnswer(SECTION.projects, PROJECT.fixedPoint) },
  { id: 'irradiation', parent: 'projects', strong: ['irradiation', 'radiation', 'cable'], answer: projectWithInternship(PROJECT.irradiation, COMPANY.coficab) },
  { id: 'customBoard', parent: 'projects', strong: ['sous marin', 'underwater', 'auv', 'carte custom', 'custom board'], answer: projectWithInternship(PROJECT.technozor, COMPANY.technozor) },
  // Two projects and one internship are about flight controllers: list them all.
  { id: 'flightController', parent: 'projects', keys: ['controleur de vol', 'flight controller', 'carte de controle', 'carte de vol'], answer: subjectAnswer(['controleur de vol', 'flight controller', 'controle de vol']) },

  { id: 'skills', keys: ['competen', 'skil', 'stack', 'technolog', 'outil', 'tool', 'expertise', 'savoir faire', 'sait faire', 'peut faire', 'can do', 'able to', 'capable', 'abilit', 'capacit', 'technique', 'technical'], answer: answers.skills },
  { id: 'mechanical', parent: 'skills', keys: ['mecani', 'mechanic', 'cao', 'cad', 'conception', 'simulation', 'fea', 'cfd', 'elements finis', 'finite element', 'structur', 'aerodynam', 'calcul'], answer: skillRowsAnswer(SKILL_ROW.cad, SKILL_ROW.simulation) },
  { id: 'embedded', parent: 'skills', keys: ['embarque', 'embedded', 'firmware', 'microcontr', 'temps reel', 'real time', 'bare metal', 'rtos', 'bas niveau', 'low level'], answer: skillRowsAnswer(SKILL_ROW.embedded, SKILL_ROW.boards, SKILL_ROW.peripherals) },
  { id: 'electronics', parent: 'skills', keys: ['electroni', 'hardware', 'pcb', 'circuit', 'carte', 'board', 'routage', 'routing', 'schema', 'schematic'], answer: skillRowsAnswer(SKILL_ROW.pcb, SKILL_ROW.boards, SKILL_ROW.digital) },
  { id: 'programming', parent: 'skills', strong: ['langage$', 'langages$', 'programming language'], keys: ['programm', 'coding', 'code', 'coder', 'developp', 'develop', 'software', 'logiciel', 'informatique'], answer: skillRowsAnswer(SKILL_ROW.embedded, SKILL_ROW.software) },
  { id: 'protocols', parent: 'skills', keys: ['protocol', 'communication', 'bus', 'reseau', 'network'], answer: skillRowsAnswer(SKILL_ROW.communication) },
  { id: 'ai', parent: 'skills', strong: ['intelligence artificielle', 'artificial intelligence', 'deep learning', 'machine learning', 'computer vision', 'vision par ordinateur'], keys: ['ia', 'ai', 'ml', 'vision', 'detection', 'neural', 'neurone'], answer: skillRowsAnswer(SKILL_ROW.ai) },
  { id: 'automation', parent: 'skills', keys: ['automat', 'plc', 'scada', 'industriel', 'industrial'], answer: skillRowsAnswer(SKILL_ROW.automation) },
  { id: 'robotics', parent: 'skills', keys: ['robot', 'control$', 'controle$', 'commande$', 'cinemat', 'kinemat', 'navigation', 'asserv'], answer: skillRowsAnswer(SKILL_ROW.robotics) },
  { id: 'drones', parent: 'skills', keys: ['drone', 'uav', 'aeronauti', 'aerospace', 'aerospatial'], answer: subjectAnswer(['drone', 'drones', 'uav', 'vtol', 'quadricoptere', 'quadcopter', 'auv']) },
  { id: 'web', parent: 'skills', keys: ['web', 'backend', 'frontend', 'cloud', 'base de donnees', 'database', 'dashboard', 'serveur', 'server', 'full stack', 'api'], answer: skillRowsAnswer(SKILL_ROW.software) },
  { id: 'testing', parent: 'skills', keys: ['test', 'essai', 'validation', 'debug', 'methode', 'method'], answer: skillRowsAnswer(SKILL_ROW.testing) },
]

function scoreTopic(topic: Topic, question: Question): number {
  const weak = (topic.keys ?? []).filter(key => mentions(question, key)).length
  const strong = (topic.strong ?? []).filter(key => mentions(question, key)).length
  return weak + 3 * strong
}

// ---------- Skills table and named tools: "Does he know KiCad?" ----------

type SkillItem = { name: string; aliases: string[] }
type SkillRow = { category: string; items: SkillItem[] }

// Short names people actually type, for skills whose name in the table is longer.
const EXTRA_ALIASES: [contains: string, aliases: string[]][] = [
  ['raspberry', ['raspberry pi', 'raspberry', 'rpi']],
  ['altium', ['altium']],
  ['ros 2', ['ros 2', 'ros2']],
  ['tia portal', ['tia portal', 'tia', 'siemens']],
  ['catia', ['catia']],
  ['cortex', ['cortex']],
  ['quartus', ['quartus']],
  ['c++', ['cpp']],
  ['esc brushless', ['esc', 'brushless']],
  ['brushless esc', ['esc', 'brushless']],
]
// Skill names that are also everyday words: only matched through the phrases below.
const AMBIGUOUS = new Set(['c', 'can', 'ip', 'it', 'github'])
const PHRASES: Record<string, string[]> = { can: ['can bus', 'bus can', 'protocole can', 'can protocol'] }
// "le C", "in C", "langage C"… but not "c'est".
const C_LANGUAGE = /(?:^| )(?:langage|language|le|en|in|du|knows?|maitrise|and|et|or) c(?: (?!est )|$)/

// "STM32 (F446, F103), Raspberry Pi 3/4/5" → the commas inside brackets do not separate skills.
const splitItems = (cell: string) => cell.split(/,\s*(?![^(]*\))/).map(item => item.trim()).filter(Boolean)

// Every way a skill can be written in a question.
function aliasesOf(name: string): string[] {
  const withoutBrackets = name.replace(/\([^)]*\)/g, ' ')
  // Identifiers given in brackets: "(F446, F103)", "(FEA)", "(CSWA & CSWP)".
  const inBrackets = [...name.matchAll(/\(([^)]*)\)/g)]
    .flatMap(match => match[1].split(/[,&—/]/))
    .map(part => part.trim())
    .filter(part => part.length >= 3 && /[A-Z0-9]/.test(part) && !part.includes(' '))
  const base = normalize(withoutBrackets)
  const extras = EXTRA_ALIASES.filter(([contains]) => base.includes(contains)).flatMap(([, aliases]) => aliases)
  const variants = [withoutBrackets, ...withoutBrackets.split('/'), ...inBrackets, ...extras, ...(PHRASES[base] ?? [])]
  const aliases = variants
    .map(normalize)
    .filter(alias => alias.length >= 2 && !/^\d+$/.test(alias) && !AMBIGUOUS.has(alias))
  return [...new Set(aliases)]
}

const skillCache = new Map<Knowledge, SkillRow[]>()

function skillRows(kb: Knowledge): SkillRow[] {
  const cached = skillCache.get(kb)
  if (cached) return cached
  const rows = blocksOf(kb, SECTION.skills)
    .filter(block => block.kind === 'row' && (block.cells?.length ?? 0) >= 2)
    .map(block => ({
      category: block.cells?.[0] ?? '',
      items: splitItems(block.cells?.[1] ?? '').map(name => ({ name, aliases: aliasesOf(name) })),
    }))
  skillCache.set(kb, rows)
  return rows
}

// The technologies explicitly listed as not practised.
function notPractised(kb: Knowledge): SkillItem[] {
  const block = blocksOf(kb, SECTION.skills).find(candidate => /non pratique|not practi/.test(normalize(candidate.label ?? '')))
  if (!block?.value) return []
  return splitItems(block.value.replace(/\.$/, '')).map(name => {
    const acronyms = name.split(' ').filter(word => word.length >= 3 && word === word.toUpperCase()).map(normalize)
    return { name, aliases: [...new Set([normalize(name), ...acronyms])] }
  })
}

const entryWords = (entry: Section) => parseQuestion([entry.title, ...entry.blocks.map(block => block.text)].join(' | '))
const entriesMentioning = (entries: Section[], aliases: string[]) =>
  entries.filter(entry => {
    const haystack = entryWords(entry)
    return aliases.some(alias => mentions(haystack, alias, true))
  })

// "Projets : AquaWing, …" and "Stages : TECHNOZOR, …" for a set of skills.
function usageLines(kb: Knowledge, lang: Lang, aliases: string[], wording: 'plain' | 'related'): string[] {
  const projects = entriesMentioning(entriesOf(kb, SECTION.projects), aliases).map(entry => entry.title.split(' — ')[0])
  const internships = entriesMentioning(entriesOf(kb, SECTION.experience), aliases).map(entry => entry.title.split(' — ')[0])
  const projectLabel = wording === 'related' ? say(lang, 'Projets liés', 'Related projects') : say(lang, 'Projets', 'Projects')
  const internshipLabel = wording === 'related' ? say(lang, 'Stages liés', 'Related internships') : say(lang, 'Stages', 'Internships')
  return [
    projects.length ? `${projectLabel}${colon(lang)} ${projects.join(', ')}.` : '',
    internships.length ? `${internshipLabel}${colon(lang)} ${internships.join(', ')}.` : '',
  ].filter(Boolean)
}

const MAX_TOOLS = 4

function toolAnswer(question: Question, kb: Knowledge, lang: Lang): string | null {
  const known: string[] = []
  for (const row of skillRows(kb)) {
    for (const item of row.items) {
      const isCLanguage = normalize(item.name) === 'c' && C_LANGUAGE.test(question.text)
      if (!isCLanguage && !item.aliases.some(alias => mentions(question, alias, true))) continue
      const usage = usageLines(kb, lang, item.aliases, 'plain')
      known.push([`${item.name} — ${say(lang, 'catégorie', 'category')} ${quote(lang, row.category)}.`, ...usage].join(' '))
    }
  }
  const absent = notPractised(kb)
    .filter(item => item.aliases.some(alias => mentions(question, alias, true)))
    .map(item => item.name)

  const parts: string[] = []
  if (known.length) {
    parts.push(`${say(lang, 'Oui, cela fait partie de ses compétences :', 'Yes, it is one of his skills:')}\n${list(known.slice(0, MAX_TOOLS))}`)
  }
  if (absent.length) {
    parts.push(say(lang,
      `Non : ${absent.join(', ')} — son portfolio indique qu’il ne l’a pas pratiqué.`,
      `No: ${absent.join(', ')} — his portfolio states that he has not practised it.`))
  }
  return parts.length ? parts.join('\n\n') : null
}

// ---------- Search in the whole database ----------
// Safety net for questions no topic recognises: every line of the database is a
// passage, and the passages sharing the most (and the rarest) words with the
// question are shown.

type Passage = { context: string; block: Block; words: string[] }

// Words that say nothing about the subject of a question.
const STOP_WORDS = new Set([
  ...FRENCH_WORDS, ...ENGLISH_WORDS,
  'au', 'aux', 'ce', 'cet', 'cette', 'ces', 'ca', 'cela', 'on', 'ils', 'elles', 'nous', 'tu', 'moi', 'toi', 'leur', 'ne', 'pas', 'plus', 'tres', 'bien', 'aussi', 'mais', 'donc', 'alors', 'si', 'oui', 'non', 'ont', 'sont', 'etre', 'avoir', 'faire', 'veux', 'veut', 'dire', 'comme', 'par', 'sans', 'chez', 'entre', 'quelque', 'chose', 'savoir',
  'it', 'was', 'were', 'be', 'been', 'had', 'they', 'your', 'my', 'we', 'whom', 'could', 'would', 'should', 'will', 'some', 'this', 'that', 'these', 'those', 'there', 'more', 'much', 'many', 'not', 'no', 'yes', 'please', 'like', 'get', 'give', 'want', 'need', 'also', 'just', 'as', 'from', 'by', 'to', 'on', 'at', 'or', 'but', 'so', 'if', 'something', 'anything',
  'ahmed', 'ghfiri',
])

const wordsOf = (text: string) => [...new Set(normalize(text).split(' ').filter(word => word.length >= 2 && !STOP_WORDS.has(word)))]

// Same word, same word family ("automation" / "automatisation", "robot" / "robotique"), or one typo.
function sameWord(a: string, b: string): boolean {
  if (a === b) return true
  const shorter = Math.min(a.length, b.length)
  const sharedStart = Math.max(5, shorter - 3)
  const sameFamily = shorter >= 5 && Math.abs(a.length - b.length) <= 4 && a.slice(0, sharedStart) === b.slice(0, sharedStart)
  if (sameFamily) return true
  return isTypoOf(a, b)
}

const passageCache = new Map<Knowledge, Passage[]>()

function passagesOf(kb: Knowledge): Passage[] {
  const cached = passageCache.get(kb)
  if (cached) return cached
  const all: Passage[] = []
  const add = (section: Section, context: string) => {
    for (const block of section.blocks) {
      if (isCrossReference(block)) continue
      const words = wordsOf(`${block.label ?? ''} ${block.text}`)
      if (words.length) all.push({ context, block, words })
    }
  }
  for (const section of kb.sections) {
    // The contact details are given by their own topic, with the links of the site.
    if (section.id === SECTION.contact) continue
    add(section, withoutNote(section.title))
    for (const entry of section.children) {
      const titleLine = [entry.title, roleLine(entry)].filter(Boolean).join(' — ')
      all.push({ context: withoutNote(section.title), block: { kind: 'text', text: titleLine, depth: 0 }, words: wordsOf(entry.title) })
      add(entry, entry.title.split(' — ')[0])
    }
  }
  passageCache.set(kb, all)
  return all
}

const MAX_PASSAGES = 4

function searchDatabase(question: Question, kb: Knowledge, lang: Lang): string | null {
  const all = passagesOf(kb)
  // A word found in few passages says more about the subject than a common one.
  const queryWords = wordsOf(question.tokens.join(' '))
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
  const lines = best.map(({ passage }) => {
    const text = blockLine(passage.block, lang).replace(/^\s*[•–]\s*/, '')
    return `${passage.context} — ${text}`
  })
  const lead = say(lang, 'Voici ce que j’ai trouvé de plus proche dans son portfolio :', 'Here is the closest match I found in his portfolio:')
  return `${lead}\n${list(lines)}`
}

// ---------- Entry point ----------

/** `understood` is false when the question could not be related to the portfolio at all. */
export type LocalAnswer = { text: string; understood: boolean }

export function answerLocally(rawQuestion: string, siteLang: Lang): LocalAnswer {
  const question = parseQuestion(rawQuestion)
  const lang = detectLang(question, siteLang)
  const kb = knowledge[lang]

  const matched = topics
    .map(topic => ({ topic, score: scoreTopic(topic, question) }))
    .filter(match => match.score > 0)
  const tools = toolAnswer(question, kb, lang)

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
    parts.push(first.topic.answer(kb, lang))
    // A question can be about two things ("his skills and his availability?").
    if (second && (second.score === first.score || second.score >= 2)) parts.push(second.topic.answer(kb, lang))
  }
  const text = parts.filter(Boolean).join('\n\n')
  if (text) return { text, understood: true }

  // "Hello", "merci beaucoup": a short message that is only small talk.
  const politeness = matched.find(match => match.topic.id === 'greeting' || match.topic.id === 'thanks')
  if (politeness && question.tokens.length <= 4) return { text: politeness.topic.answer(kb, lang), understood: true }

  // No topic recognised: look for the words of the question anywhere in the database.
  const found = searchDatabase(question, kb, lang)
  if (found) return { text: found, understood: true }

  const smallTalk = matched.find(match => match.topic.lowPriority)
  if (smallTalk) return { text: smallTalk.topic.answer(kb, lang), understood: true }
  return { text: answers.fallback(kb, lang), understood: false }
}
