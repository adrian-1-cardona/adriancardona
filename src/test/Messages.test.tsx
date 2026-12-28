import App from "@/App"
import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react"
import { afterEach, describe, expect, it, vi } from "vitest"
import MessagesContent from "@/components/portfolio/MessagesContent"
import { messagesContext } from "@/lib/messagesContext"
import type { ModelEvent } from "@/lib/messagesModel"

const model = vi.hoisted(() => ({
  callback: null as ((event: ModelEvent) => void) | null,
  load: vi.fn(),
  reply: vi.fn(),
  dispose: vi.fn(),
}))
vi.mock("@/lib/messagesModel", () => ({
  prewarmLocalMessages: vi.fn(),
  createLocalMessages: (callback: (event: ModelEvent) => void) => {
    model.callback = callback
    return model
  },
}))

afterEach(() => {
  vi.clearAllMocks()
  model.callback = null
  Reflect.deleteProperty(navigator, "gpu")
})
async function renderReadyModel() {
  Object.defineProperty(navigator, "gpu", { configurable: true, value: {} })
  render(<MessagesContent />)
  await waitFor(() => expect(model.load).toHaveBeenCalled())
  act(() => model.callback?.({ type: "ready" }))
}

describe("Messages on-device AI", () => {
  it("explains unsupported browsers without an activation screen", async () => {
    render(<MessagesContent />)
    expect(screen.getByRole("button", { name: "Send message" })).toBeDisabled()
    expect(await screen.findByRole("alert")).toHaveTextContent("WebGPU")
    expect(screen.queryByText("Enable on-device AI")).not.toBeInTheDocument()
    expect(model.load).not.toHaveBeenCalled()
  })
  it("automatically starts the model when Messages opens and reports progress", async () => {
    Object.defineProperty(navigator, "gpu", { configurable: true, value: {} })
    render(<MessagesContent />)
    await waitFor(() => expect(model.load).toHaveBeenCalledOnce())
    act(() =>
      model.callback?.({
        type: "progress",
        progress: 0.4,
        text: "Loading model",
      }),
    )
    expect(screen.getByRole("status")).toHaveTextContent("40%")
    expect(screen.queryByText("Enable on-device AI")).not.toBeInTheDocument()
  })
  it("shows typing, streams model output, and carries follow-up history", async () => {
    await renderReadyModel()
    const input = screen.getByRole("textbox", {
      name: "Message Adrian's assistant",
    })
    fireEvent.change(input, { target: { value: "What has Adrian built?" } })
    fireEvent.click(screen.getByRole("button", { name: "Send message" }))
    expect(
      screen.getByRole("status", { name: "Adrian's assistant is typing" }),
    ).toBeInTheDocument()
    act(() => model.callback?.({ type: "token", text: "Generated output" }))
    expect(screen.getByText("Generated output")).toBeInTheDocument()
    act(() =>
      model.callback?.({
        type: "done",
        text: "Generated output from the test model",
      }),
    )
    expect(screen.queryByRole("status")).not.toBeInTheDocument()
    fireEvent.change(input, { target: { value: "Which uses Rust?" } })
    fireEvent.keyDown(input, { key: "Enter" })
    expect(model.reply.mock.calls[1][0]).toHaveLength(3)
  })
  it("can retry a failed generation without adding a duplicate user question", async () => {
    await renderReadyModel()
    fireEvent.change(screen.getByRole("textbox"), {
      target: { value: "What does Adrian research?" },
    })
    fireEvent.click(screen.getByRole("button", { name: "Send message" }))
    act(() => model.callback?.({ type: "error", error: "GPU unavailable" }))
    fireEvent.click(screen.getByRole("button", { name: "Try again" }))
    expect(model.reply.mock.calls[1][0]).toHaveLength(1)
    fireEvent.click(
      screen.getByRole("button", { name: "Start a new conversation" }),
    )
    expect(model.dispose).toHaveBeenCalled()
    expect(
      screen.queryByText("What does Adrian research?"),
    ).not.toBeInTheDocument()
  })
  it("retrieves relevant source facts while retaining core professional context", () => {
    const facts = messagesContext("Gitex TypeScript repository indexing")
    expect(facts).toContain("Gitex")
    expect(facts).toContain("Cal Poly")
    expect(facts).toContain("cardonaadrian101@gmail.com")
    expect(facts.length).toBeLessThanOrEqual(7800)
  })
})


describe("Messages desktop integration", () => {
  it("opens from the Dock and shares minimize, restore, maximize and close behavior", async () => {
    window.localStorage.setItem("portfolioOS.state.v1", JSON.stringify({ version: 1, hasVisited: true, startupMode: "skip" }))
    render(<App />)
    fireEvent.click(screen.getByRole("button", { name: "Open Messages" }))
    const popup = await screen.findByRole("region", { name: "Adrian Cardona window" })
    fireEvent.click(within(popup).getByRole("button", { name: "Enter full screen" }))
    expect(popup).toHaveClass("maximized")
    fireEvent.click(within(popup).getByRole("button", { name: "Restore window size" }))
    expect(popup).not.toHaveClass("maximized")
    fireEvent.click(within(popup).getByRole("button", { name: "Minimize window" }))
    fireEvent.click(screen.getByRole("button", { name: "Restore Messages" }))
    expect(screen.getByRole("heading", { name: "Messages" })).toBeInTheDocument()
    fireEvent.click(within(popup).getByRole("button", { name: "Close window" }))
    await waitFor(() => expect(screen.queryByRole("region", { name: "Adrian Cardona window" })).not.toBeInTheDocument())
    fireEvent.click(screen.getByRole("button", { name: "Open Messages" }))
    expect(await screen.findByRole("heading", { name: "Messages" })).toBeInTheDocument()
  })
})
