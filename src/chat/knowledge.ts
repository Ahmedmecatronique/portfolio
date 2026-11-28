// Reads the chatbot's database: src/chat/knowledge/knowledge.fr.md (source) and
// knowledge.en.md (its translation). The Markdown is parsed into sections and
// blocks that the answer engine (localAnswers.ts) and the AI prompt (api/chat.ts) use.
//
// What is never given to the chatbot:
//   - fields still marked [À COMPLÉTER] / [À VÉRIFIER] / [TO COMPLETE] / [TO VERIFY]
//   - the sections listed in HIDDEN_SECTIONS (notes for building the site)
//   - the notes written as "> …" quotes, except real quotations (« … », “…”, — author)
import type { Lang } from '../i18n'
import { knowledgeSource } from './knowledge.generated.js'

export type Block = {
  kind: 'text' | 'bullet' | 'row' | 'quote'
  /** Plain text of the block, without Markdown. */
  text: string
  /** "Période" in "**Période** : 2025 – 2026". */
  label?: string
  /** "2025 – 2026" in "**Période** : 2025 – 2026" (empty when the label only introduces a list). */
  value?: string
  /** Cells of a table row. */
  cells?: string[]
  /** The bold line standing alone above the block, e.g. "Chiffres clés". */
  group?: string
  /** 0 for a normal line, 1 for a bullet nested under another one. */
  depth: number
  /** Text that starts with bold words, e.g. "**Je recherche** un stage…". */
  lead?: boolean
}

export type Section = { id: string; title: string; blocks: Block[]; children: Section[] }
export type Knowledge = { meta: Record<string, string>; sections: Section[] }

// 12 = SEO metadata, 13 = to-do list before going live.
const HIDDEN_SECTIONS = new Set(['12', '13'])

const PLACEHOLDER = '`?\\[(?:À|A) (?:COMPL[ÉE]TER|V[ÉE]RIFIER)[^\\]]*\\]`?|`?\\[TO (?:COMPLETE|VERIFY)[^\\]]*\\]`?'
const hasPlaceholder = (text: string) => new RegExp(PLACEHOLDER, 'i').test(text)

/** Markdown → plain text, without the fields that are still to be completed. */
export function cleanText(markdown: string): string {
  let text = markdown.replace(new RegExp(PLACEHOLDER, 'gi'), '')
  // A removed placeholder can leave a dangling separator: "LinkedIn :", "une voiture —".
  if (text !== markdown) text = text.replace(/[\s:—·,-]+$/, '')
  return text
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_match, label: string, url: string) => (label === url ? url : `${label} (${url})`))
    .replace(/`\s+`/g, ', ') // `STM32` `C/C++` → STM32, C/C++
    .replace(/\*\*|`/g, '')
    .replace(/\s+/g, ' ')
    .trim()
}

function parseFrontMatter(lines: string[]): { meta: Record<string, string>; next: number } {
  const meta: Record<string, string> = {}
  if (lines[0]?.trim() !== '---') return { meta, next: 0 }
  let index = 1
  for (; index < lines.length && lines[index].trim() !== '---'; index++) {
    const field = /^([\w-]+):\s*(.*)$/.exec(lines[index])
    if (field) meta[field[1]] = cleanText(field[2].trim().replace(/^["'[]|["'\]]$/g, ''))
  }
  return { meta, next: index + 1 }
}

export function parseKnowledge(markdown: string): Knowledge {
  const lines = markdown.replace(/\r\n/g, '\n').split('\n')
  const { meta, next } = parseFrontMatter(lines)

  const sections: Section[] = []
  let top: Section | null = null
  let current: Section | null = null
  let group: string | undefined
  let groupHasBlocks = false
  let inTable = false

  const add = (block: Block) => {
    current?.blocks.push(block)
    groupHasBlocks = true
  }
  // A bold line with nothing under it is content itself, e.g. "**Baccalauréat technique**".
  const closeGroup = () => {
    if (group && !groupHasBlocks) current?.blocks.push({ kind: 'text', text: group, depth: 0, lead: true })
    group = undefined
    groupHasBlocks = false
  }

  for (const raw of lines.slice(next)) {
    const line = raw.trim()
    if (!line || line === '---') {
      inTable = false
      continue
    }

    const heading = /^(#{2,3})\s+(.*)$/.exec(line)
    if (heading) {
      closeGroup()
      const numbered = /^(\d+(?:\.\d+)*)\.?\s+(.*)$/.exec(heading[2])
      const title = cleanText(numbered?.[2] ?? heading[2])
      if (heading[1].length === 2) {
        top = { id: numbered?.[1] ?? String(sections.length + 1), title, blocks: [], children: [] }
        sections.push(top)
        current = top
      } else if (top) {
        current = { id: numbered?.[1] ?? `${top.id}.${top.children.length + 1}`, title, blocks: [], children: [] }
        top.children.push(current)
      }
      inTable = false
      continue
    }
    // The document title and the notes above the first section are not content.
    if (!current || line.startsWith('# ')) continue

    if (line.startsWith('|')) {
      const isHeader = !inTable
      inTable = true
      if (isHeader || /^[|\s:-]+$/.test(line)) continue
      const cells = line.split('|').slice(1, -1).map(cleanText).map(cell => (cell === '—' ? '' : cell))
      const text = cells.filter(Boolean).join(' — ')
      if (text) add({ kind: 'row', text, cells, group, depth: 0 })
      continue
    }
    inTable = false

    if (line.startsWith('>')) {
      const quoted = line.replace(/^>\s*/, '')
      if (/^[«“"—]/.test(quoted)) add({ kind: 'quote', text: cleanText(quoted), group, depth: 0 })
      continue
    }

    const bullet = /^(\s*)[-*]\s+(.*)$/.exec(raw)
    const body = bullet ? bullet[2] : line
    // A bold line on its own is a sub-heading for the blocks below it.
    if (!bullet && /^\*\*[^*]+\*\*$/.test(body)) {
      closeGroup()
      group = cleanText(body)
      continue
    }
    // Check-list items and "label → target" lines are notes for building the site:
    // they are skipped, and so is the bold line that introduces them.
    if (/^\[[ xX]\]/.test(body) || body.includes(' → ')) {
      groupHasBlocks = true
      continue
    }

    const depth = bullet && bullet[1].length >= 2 ? 1 : 0
    const kind = bullet ? 'bullet' : 'text'
    const labelled = /^\*\*(.+?)\*\*\s*:\s*(.*)$/.exec(body)
    if (labelled) {
      const value = cleanText(labelled[2])
      // "**Médias** : [À COMPLÉTER]" has nothing to say yet.
      if (!value && hasPlaceholder(labelled[2])) continue
      const label = cleanText(labelled[1])
      add({ kind, text: value || label, label, value, group, depth })
      continue
    }
    const text = cleanText(body)
    if (text) add({ kind, text, group, depth, lead: body.startsWith('**') })
  }
  closeGroup()

  return { meta, sections: sections.filter(section => !HIDDEN_SECTIONS.has(section.id)) }
}

export const knowledge: Record<Lang, Knowledge> = {
  fr: parseKnowledge(knowledgeSource.fr),
  en: parseKnowledge(knowledgeSource.en),
}

const separator = (lang: Lang) => (lang === 'fr' ? ' : ' : ': ')

function blockLine(block: Block, lang: Lang): string {
  const text = block.label ? `${block.label}${separator(lang)}${block.value ?? ''}`.trimEnd() : block.text
  if (block.kind === 'text' || block.kind === 'quote') return text
  return `${'  '.repeat(block.depth)}- ${text}`
}

function sectionText(section: Section, lang: Lang, level: string): string {
  const lines = [`${level} ${section.title}`]
  let group: string | undefined
  for (const block of section.blocks) {
    if (block.group && block.group !== group) lines.push(`[${block.group}]`)
    group = block.group
    lines.push(blockLine(block, lang))
  }
  return [lines.join('\n'), ...section.children.map(child => sectionText(child, lang, `${level}#`))].join('\n\n')
}

/** The whole database as plain text: the only knowledge given to the AI model. */
export function knowledgeText(lang: Lang): string {
  const { meta, sections } = knowledge[lang]
  const header = Object.entries(meta)
    .filter(([key, value]) => value && key !== 'mis_a_jour')
    .map(([key, value]) => `${key}: ${value}`)
    .join('\n')
  return [header, ...sections.map(section => sectionText(section, lang, '##'))].join('\n\n')
}
