import { useEffect, useRef, useState } from 'react'
import type { FormEvent, KeyboardEvent, ReactNode } from 'react'
import { MessageCircle, RotateCcw, Send, X } from 'lucide-react'
import { content, type Lang } from './i18n'

type ChatMessage = { role: 'user' | 'assistant'; content: string }

const MAX_QUESTION_CHARS = 500
const HISTORY_SENT = 10
const REQUEST_TIMEOUT_MS = 25_000
// Short pause before a built-in answer, so the typing indicator is visible.
const LOCAL_ANSWER_DELAY_MS = 450

// The AI endpoint (api/chat.ts) only answers when ANTHROPIC_API_KEY is set on Vercel.
// Once it reports that it is not available (204 = no key configured), built-in
// answers are used for the rest of the visit instead of calling it every time.
let aiEndpointAvailable = true
const UNAVAILABLE_STATUSES = [401, 403, 404, 405, 501, 503]

async function askAi(lang: Lang, messages: ChatMessage[]): Promise<string | null> {
  if (!aiEndpointAvailable) return null
  try {
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ lang, messages: messages.slice(-HISTORY_SENT) }),
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    })
    if (response.status === 204 || !response.ok) {
      if (response.status === 204 || UNAVAILABLE_STATUSES.includes(response.status)) aiEndpointAvailable = false
      return null
    }
    const data: { reply?: unknown } = await response.json()
    return typeof data.reply === 'string' && data.reply.trim() ? data.reply.trim() : null
  } catch {
    return null
  }
}

const LINK_PATTERN = /(https?:\/\/[^\s]+|[\w.+-]+@[\w-]+\.[\w.-]+)/g

// Makes the URLs and e-mail addresses of an answer clickable.
function withLinks(text: string): ReactNode[] {
  return text.split(LINK_PATTERN).map((part, index) => {
    if (index % 2 === 0) return part
    const trailing = /[.,;:!?)]+$/.exec(part)?.[0] ?? ''
    const target = trailing ? part.slice(0, -trailing.length) : part
    const href = target.includes('://') ? target : `mailto:${target}`
    return (
      <span key={index}>
        <a href={href} target="_blank" rel="noreferrer">{target}</a>
        {trailing}
      </span>
    )
  })
}

export default function ChatWidget({ lang }: { lang: Lang }) {
  const t = content[lang].chat
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [draft, setDraft] = useState('')
  const [waiting, setWaiting] = useState(false)
  // True after an answer that could not relate the question to the portfolio:
  // the suggested questions are then offered again.
  const [needsHelp, setNeedsHelp] = useState(false)
  const logRef = useRef<HTMLDivElement | null>(null)
  const inputRef = useRef<HTMLInputElement | null>(null)
  const launcherRef = useRef<HTMLButtonElement | null>(null)
  // Incremented by "new conversation", so a late answer to the old one is dropped.
  const conversationRef = useRef(0)

  useEffect(() => {
    if (open) inputRef.current?.focus()
  }, [open])

  useEffect(() => {
    const log = logRef.current
    if (log) log.scrollTop = log.scrollHeight
  }, [messages, waiting, open])

  const close = () => {
    setOpen(false)
    launcherRef.current?.focus()
  }

  const ask = async (question: string) => {
    const text = question.trim().slice(0, MAX_QUESTION_CHARS)
    if (!text || waiting) return
    const conversation = conversationRef.current
    const history: ChatMessage[] = [...messages, { role: 'user', content: text }]
    setMessages(history)
    setDraft('')
    setWaiting(true)
    setNeedsHelp(false)

    let reply = await askAi(lang, history)
    let understood = true
    if (reply === null) {
      await new Promise(resolve => window.setTimeout(resolve, LOCAL_ANSWER_DELAY_MS))
      // Loaded on the first question only: the answer engine and its database
      // stay out of the page's initial download.
      const { answerLocally } = await import('./chat/localAnswers')
      const local = answerLocally(text, lang)
      reply = local.text
      understood = local.understood
    }
    if (conversation !== conversationRef.current) return
    setMessages([...history, { role: 'assistant', content: reply }])
    setWaiting(false)
    setNeedsHelp(!understood)
  }

  const reset = () => {
    conversationRef.current += 1
    setMessages([])
    setWaiting(false)
    setNeedsHelp(false)
    inputRef.current?.focus()
  }

  const onSubmit = (event: FormEvent) => {
    event.preventDefault()
    void ask(draft)
  }

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'Escape') close()
  }

  return (
    <>
      {open && (
        <section className="chat-panel" role="dialog" aria-label={t.title} onKeyDown={onKeyDown}>
          <header className="chat-header">
            <div className="chat-heading">
              <strong>{t.title}</strong>
              <span>{t.subtitle}</span>
            </div>
            <button type="button" className="chat-icon-button" onClick={reset} disabled={messages.length === 0} aria-label={t.reset} title={t.reset}><RotateCcw size={16} /></button>
            <button type="button" className="chat-icon-button" onClick={close} aria-label={t.close} title={t.close}><X size={18} /></button>
          </header>

          <div className="chat-log" ref={logRef} role="log" aria-live="polite">
            <p className="chat-message chat-message-assistant">{t.welcome}</p>
            {messages.map((message, index) => (
              <p key={index} className={`chat-message chat-message-${message.role}`}>
                {message.role === 'assistant' ? withLinks(message.content) : message.content}
              </p>
            ))}
            {waiting && (
              <p className="chat-message chat-message-assistant chat-typing" aria-label={t.typing}>
                <span /><span /><span />
              </p>
            )}
            {(messages.length === 0 || needsHelp) && (
              <div className="chat-suggestions">
                {t.suggestions.map(suggestion => (
                  <button type="button" key={suggestion} onClick={() => void ask(suggestion)}>{suggestion}</button>
                ))}
              </div>
            )}
          </div>

          <form className="chat-form" onSubmit={onSubmit}>
            <input
              ref={inputRef}
              type="text"
              value={draft}
              onChange={event => setDraft(event.target.value)}
              placeholder={t.placeholder}
              aria-label={t.placeholder}
              maxLength={MAX_QUESTION_CHARS}
              autoComplete="off"
              enterKeyHint="send"
            />
            <button type="submit" disabled={waiting || !draft.trim()} aria-label={t.send} title={t.send}><Send size={18} /></button>
          </form>
          <p className="chat-disclaimer">{t.disclaimer}</p>
        </section>
      )}

      <button
        ref={launcherRef}
        type="button"
        className={`chat-launcher${open ? ' is-open' : ''}`}
        onClick={() => (open ? close() : setOpen(true))}
        aria-expanded={open}
        aria-label={open ? t.close : t.open}
        title={open ? t.close : t.open}
      >
        {open ? <X size={22} /> : <MessageCircle size={22} />}
        {!open && <span className="chat-launcher-label">{t.launcher}</span>}
      </button>
    </>
  )
}
