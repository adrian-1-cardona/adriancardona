import { useEffect, useRef, useState, type FormEvent } from "react"
import { lookupPortfolio, type PortfolioReply } from "@/lib/messagesLookup"

type Message = { role: "user" | "assistant"; content: string; source?: PortfolioReply["source"] }

export default function MessagesContent() {
  const [messages, setMessages] = useState<Message[]>([])
  const [draft, setDraft] = useState("")
  const end = useRef<HTMLDivElement>(null)
  const input = useRef<HTMLTextAreaElement>(null)
  useEffect(() => { end.current?.scrollIntoView({ block: "end" }) }, [messages])

  function send(event?: FormEvent) {
    event?.preventDefault()
    const question = draft.trim()
    if (!question) return
    const previous = [...messages].reverse().find((message) => message.role === "user")?.content || ""
    const reply = lookupPortfolio(question, previous)
    setMessages([...messages, { role: "user", content: question }, { role: "assistant", content: reply.text, source: reply.source }])
    setDraft("")
    input.current?.focus()
  }
  function clearConversation() { setMessages([]); setDraft(""); input.current?.focus() }

  return (
    <section
      className="messages-app"
      aria-label="Conversation with Adrian's portfolio assistant"
    >
      <aside className="messages-conversations" aria-label="Conversations">
        <p>Messages</p>
        <button
          className="messages-contact selected"
          type="button"
          aria-current="true"
          onClick={() => input.current?.focus()}
        >
          <span className="messages-monogram" aria-hidden="true">
            AC
          </span>
          <span>
            <strong>Adrian Cardona</strong>
            <small>Ask about Adrian</small>
          </span>
        </button>
        <div className="messages-sidebar-note">
          A little more about the person behind the portfolio.
        </div>
      </aside>
      <div className="messages-conversation">
        <header className="messages-recipient">
          <div>
            <span>To:</span> <strong>Adrian Cardona</strong>
            <small>Portfolio lookup</small>
          </div>
          <button
            type="button"
            onClick={clearConversation}
            disabled={!messages.length && !draft}
            aria-label="Start a new conversation"
          >
            New conversation
          </button>
        </header>
        <div
          className="messages-transcript"
          role="log"
          aria-label="Messages"
          aria-live="polite"
          aria-relevant="additions text"

        >
          <p className="messages-date">Your conversation</p>
          {!messages.length && (
            <div className="messages-welcome">
              <span className="messages-monogram" aria-hidden="true">
                AC
              </span>
              <h2>Any questions about Adrian?</h2>
              <p>
                I can help. Ask about his work, projects, or what he’s studying.
              </p>
              <small>
                Replies show matching details from Adrian’s portfolio.
                <br />
                For a personal reply,{" "}
                <a href="mailto:cardonaadrian101@gmail.com">email me</a>.
              </small>
            </div>
          )}
          {messages.map((message, index) => (
            <div key={index} className={`messages-row ${message.role}`}>
              <p className="messages-bubble">{message.content}</p>
              {message.source && <a className="messages-source" href={message.source.href}>View {message.source.label}</a>}
            </div>
          ))}
          <div ref={end} />
        </div>
        <form className="messages-compose" onSubmit={send}>
          <div className="messages-input-wrap">
            <textarea
              ref={input}
              aria-label="Message Adrian's assistant"
              placeholder="Ask about Adrian"
              value={draft}
              maxLength={1400}
              rows={1}
              onChange={(event) => setDraft(event.target.value)}
              onKeyDown={(event) => {
                if (
                  event.key === "Enter" &&
                  !event.shiftKey &&
                  !event.nativeEvent.isComposing
                ) {
                  event.preventDefault()
                  send()
                }
              }}
            />
            <button
              type="submit"
              aria-label="Send message"
              disabled={!draft.trim()}
            >
              <svg
                viewBox="0 0 20 20"
                width="18"
                height="18"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M10 15V5m-4 4 4-4 4 4"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          </div>
          <p>
            Instant replies from portfolio content. For a personal response, email Adrian.
          </p>
        </form>
      </div>
    </section>
  )
}
