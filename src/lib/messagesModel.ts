export type ChatMessage = {
  role: "user" | "assistant"
  content: string
}
export type ModelEvent =
  | { type: "progress", text: string, progress: number }
  | { type: "ready" }
  | { type: "token", text: string }
  | { type: "done", text: string }
  | { type: "error", error: string }

let worker: Worker | null = null
let state: "idle" | "loading" | "ready" = "idle"
let busy = false
let progress: ModelEvent = { type: "progress", text: "Getting ready…", progress: 0 }
const listeners = new Set<(event: ModelEvent) => void>()

function resetWorker() {
  worker?.terminate()
  worker = null
  state = "idle"
  busy = false
}

function broadcast(event: ModelEvent) {
  if (event.type === "ready") state = "ready"
  if (event.type === "progress") progress = event
  if (event.type === "done") busy = false
  if (event.type === "error") { busy = false; if (state === "loading") state = "idle" }
  listeners.forEach((listener) => listener(event))
}

/** One engine per page: opening or closing Messages never reloads an idle model. */
export function prewarmLocalMessages() {
  if (!("gpu" in navigator) || state !== "idle") return
  if (!worker) {
    worker = new Worker(new URL("../workers/messages.worker.ts", import.meta.url), { type: "module" })
    worker.onmessage = (event: MessageEvent<ModelEvent>) => broadcast(event.data)
    worker.onerror = () => {
      resetWorker()
      broadcast({ type: "error", error: "The local AI couldn't start. Please try again in a browser with WebGPU support." })
    }
  }
  state = "loading"
  worker.postMessage({ type: "load" })
}

export function createLocalMessages(onEvent: (event: ModelEvent) => void) {
  listeners.add(onEvent)
  return {
    load: () => {
      if (state === "ready") { onEvent({ type: "ready" }); return }
      if (state === "loading") onEvent(progress)
      else prewarmLocalMessages()
    },
    reply: (messages: ChatMessage[]) => {
      if (state !== "ready" || busy) return
      busy = true
      worker?.postMessage({ type: "reply", messages })
    },
    dispose: () => {
      listeners.delete(onEvent)
      // Interrupting an active answer releases its GPU work; cached weights remain.
      if (busy && listeners.size === 0) resetWorker()
    },
  }
}

if (import.meta.hot) import.meta.hot.dispose(resetWorker)
