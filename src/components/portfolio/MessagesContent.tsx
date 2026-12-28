import { useCallback, useEffect, useRef, useState, type FormEvent } from "react"
import { createLocalMessages, type ChatMessage } from "@/lib/messagesModel"

export default function MessagesContent() {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [draft, setDraft] = useState("")
  const [sending, setSending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [failed, setFailed] = useState<ChatMessage[] | null>(null)
  const [modelState, setModelState] = useState<"idle" | "loading" | "ready">(
    "idle",
  )
  const [progress, setProgress] = useState(0)
  const [partial, setPartial] = useState("")
  const local = useRef<ReturnType<typeof createLocalMessages> | null>(null)
  const pending = useRef<ChatMessage[]>([])
  const end = useRef<HTMLDivElement>(null)
  const input = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    end.current?.scrollIntoView({ block: "end" })
  }, [messages, sending, partial, error])

  const enableAI = useCallback(() => {
    if (!("gpu" in navigator)) {
      setError(
        "On-device AI needs a browser with WebGPU support. Please try a supported browser, or email Adrian directly.",
      )
      return
    }
    setError(null)
    setModelState("loading")
    setProgress(0)
    local.current?.dispose()
    local.current = createLocalMessages((event) => {
      if (event.type === "progress") {
        setProgress(event.progress)
      }
      if (event.type === "ready") {
        setModelState("ready")
        input.current?.focus()
      }
      if (event.type === "token") setPartial(event.text)
      if (event.type === "done") {
        setMessages([
          ...pending.current,
          { role: "assistant", content: event.text },
        ])
        setPartial("")
        setSending(false)
        input.current?.focus()
      }
      if (event.type === "error") {
        setError(event.error)
        setPartial("")
        setSending(false)
        setModelState((state) => (state === "loading" ? "idle" : state))
        setFailed(pending.current.length ? pending.current : null)
      }
    })
    local.current.load()
  }, [])

  useEffect(() => {
    const start = window.setTimeout(enableAI, 0)
    return () => {
      window.clearTimeout(start)
      local.current?.dispose()
    }
  }, [enableAI])

  function deliver(conversation: ChatMessage[]) {
    if (!local.current || modelState !== "ready") return
    pending.current = conversation
    setSending(true)
    setError(null)
    setFailed(null)
    setPartial("")
    local.current.reply(conversation)
  }

  function send(event?: FormEvent) {
    event?.preventDefault()
    if (sending || !draft.trim() || modelState !== "ready") return
    const next: ChatMessage[] = [
      ...messages,
      { role: "user", content: draft.trim() },
    ]
    setMessages(next)
    setDraft("")
    deliver(next)
  }

  function clearConversation() {
    if (sending || modelState === "loading") {
      local.current?.dispose()
      local.current = null
      setModelState("idle")
    }
    pending.current = []
    setMessages([])
    setDraft("")
    setError(null)
    setFailed(null)
    setSending(false)
    setPartial("")
    if (sending || modelState === "loading") enableAI()
    input.current?.focus()
  }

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
            <small>Portfolio assistant · AI</small>
          </div>
          <button
            type="button"
            onClick={clearConversation}
            disabled={!messages.length && !draft && modelState !== "loading"}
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
          aria-busy={sending}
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
                Answers are generated on your device from my portfolio.
                <br />
                For a personal reply,{" "}
                <a href="mailto:cardonaadrian101@gmail.com">email me</a>.
              </small>
            </div>
          )}
          {modelState === "loading" && (
            <div className="messages-preparing" role="status">
              <div className="messages-typing" aria-hidden="true">
                <i />
                <i />
                <i />
              </div>
              <span>
                Getting ready
                {progress > 0 ? ` · ${Math.round(progress * 100)}%` : "…"}
              </span>
            </div>
          )}
          {messages.map((message, index) => (
            <div key={index} className={`messages-row ${message.role}`}>
              <p className="messages-bubble">{message.content}</p>
              {message.role === "user" &&
                index === messages.length - 1 &&
                !error && <small>{sending ? "Sent" : "Delivered"}</small>}
            </div>
          ))}
          {partial && (
            <div className="messages-row assistant">
              <p className="messages-bubble">{partial}</p>
            </div>
          )}
          {sending && !partial && (
            <div className="messages-row assistant">
              <div
                className="messages-typing"
                role="status"
                aria-label="Adrian's assistant is typing"
              >
                <i />
                <i />
                <i />
              </div>
            </div>
          )}
          {error && (
            <div className="messages-error" role="alert">
              <p>{error}</p>
              <button
                type="button"
                onClick={() =>
                  modelState !== "ready"
                    ? enableAI()
                    : failed && deliver(failed)
                }
              >
                Try again
              </button>
              <a href="mailto:cardonaadrian101@gmail.com">Email Adrian</a>
            </div>
          )}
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
              disabled={sending || !draft.trim() || modelState !== "ready"}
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
            AI replies stay on this device. For a personal response, email
            Adrian.
          </p>
        </form>
      </div>
    </section>
  )
}
