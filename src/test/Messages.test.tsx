import App from "@/App"
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react"
import { describe, expect, it } from "vitest"
import MessagesContent from "@/components/portfolio/MessagesContent"
import { lookupPortfolio } from "@/lib/messagesLookup"

describe("Instant portfolio lookup", () => {
  it("is ready immediately without models or setup and answers from portfolio facts", () => {
    render(<MessagesContent />)
    expect(screen.getByRole("log")).toHaveTextContent("Any questions about Adrian? I can help.")
    const input = screen.getByRole("textbox", { name: "Message Adrian's assistant" })
    fireEvent.change(input, { target: { value: "When is Adrian graduating and what is he studying?" } })
    expect(screen.getByRole("button", { name: "Send message" })).toBeEnabled()
    fireEvent.click(screen.getByRole("button", { name: "Send message" }))
    expect(screen.getByText(/Adrian is a Computer Science/)).toHaveTextContent("May 2027")
    expect(screen.getByRole("link", { name: "View Education" })).toHaveAttribute("href", "/?app=about&view=education")
    expect(screen.queryByRole("status")).not.toBeInTheDocument()
  })
  it("retrieves role-specific tools and handles context from follow-up questions", () => {
    expect(lookupPortfolio("What tools does Adrian use for research?").text).toContain("Ray RLlib")
    expect(lookupPortfolio("What tools does he use for that?", "Tell me about Adrian's research").text).toContain("Ray RLlib")
    expect(lookupPortfolio("What is Gitex?").text).toContain("Gitex")
    expect(lookupPortfolio("What is his GitHub?").text).toBe("https://github.com/adrian-1-cardona")
  })
  it("does not invent facts absent from the portfolio", () => {
    expect(lookupPortfolio("What is Adrian's favorite pizza?").text).toContain("couldn’t find")
    expect(lookupPortfolio("What salary does he expect?").text).toContain("couldn’t find")
    expect(lookupPortfolio("What salary does he expect?", "Tell me about research").text).toContain("couldn’t find")
  })
  it("clears a conversation and supports Enter to send", () => {
    render(<MessagesContent />)
    fireEvent.change(screen.getByRole("textbox"), { target: { value: "When does Adrian graduate?" } })
    fireEvent.keyDown(screen.getByRole("textbox"), { key: "Enter" })
    expect(screen.getByRole("link", { name: "View Education" })).toBeInTheDocument()
    fireEvent.click(screen.getByRole("button", { name: "Start a new conversation" }))
    expect(screen.queryByRole("link", { name: "View Education" })).not.toBeInTheDocument()
    expect(screen.getByText(/Any questions about Adrian\? I can help/)).toBeInTheDocument()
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
  })
})
