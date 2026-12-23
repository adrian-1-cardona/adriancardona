import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react"
import { beforeEach, describe, expect, it, vi } from "vitest"
import App from "@/App"
import { STORAGE_KEY, WINDOW_LAYOUT_REVISION } from "@/lib/persistence"

function mockReposFetch() {
  vi.stubGlobal(
    "fetch",
    vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => [
        {
          name: "Guppty",
          html_url: "https://github.com/adrian-1-cardona/Guppty",
          homepage: "https://adrian-1-cardona.github.io/Guppty/",
          description: "The Guppty Programming Language (Rust)",
          language: "Rust",
          stargazers_count: 1,
          forks_count: 0,
          pushed_at: "2026-12-03T23:13:54Z",
          fork: false,
        },
      ],
    }),
  )
}

function setDesktopViewport(width = 1440, height = 900) {
  Object.defineProperty(window, "innerWidth", {
    writable: true,
    configurable: true,
    value: width,
  })
  Object.defineProperty(window, "innerHeight", {
    writable: true,
    configurable: true,
    value: height,
  })
}

describe("PortfolioOS interactive application", () => {
  beforeEach(() => {
    setDesktopViewport(1440, 900)
    mockReposFetch()
  })

  it("opens all four workspace windows on first desktop visit with About focused", async () => {
    render(<App />)

    expect(
      screen.queryByTestId("macbook-entry-stage"),
    ).not.toBeInTheDocument()
    const about = screen.getByRole("region", { name: "About Adrian window" })
    expect(about).toHaveClass("front")
    expect(about).toHaveClass("workspace-enter")
    expect(about.querySelector(".status-dot")).toBeNull()
    expect(about.querySelector(".window-load-bar")).not.toBeNull()
    expect(
      screen.getByRole("region", { name: "Work Experience window" }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole("region", { name: "Adrian Cardona — Resume window" }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole("region", { name: "LinkedIn — Browser window" }),
    ).toBeInTheDocument()

    // Lazy browser body renders honest local profile preview with no upward/link arrows
    const openLi = await screen.findByRole("link", { name: "Open LinkedIn" })
    expect(openLi).toHaveAttribute(
      "href",
      "https://www.linkedin.com/in/adrian-cardona/",
    )
    expect(screen.getByText(/Local profile preview/i)).toBeInTheDocument()
    expect(screen.getByText(/Not a live LinkedIn session/i)).toBeInTheDocument()

    await act(async () => {})
  })

  it("skips startup stagger under prefers-reduced-motion: reduce", async () => {
    window.matchMedia = vi.fn().mockImplementation((query: string) => ({
      matches: query === "(prefers-reduced-motion: reduce)",
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }))

    render(<App />)
    const about = screen.getByRole("region", { name: "About Adrian window" })
    expect(about).not.toHaveClass("workspace-enter")
    await act(async () => {})
  })

  it("restores a returning visitor's saved open window set without stagger", async () => {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        version: 1,
        hasVisited: true,
        startupMode: "auto",
        windowLayoutRevision: WINDOW_LAYOUT_REVISION,
        openWindows: ["about", "projects"],
        minimizedWindows: [],
        zOrder: ["about", "projects"],
      }),
    )
    render(<App />)

    expect(
      screen.getByRole("region", { name: "Selected Work window" }),
    ).toHaveClass("front")
    expect(
      screen.getByRole("region", { name: "About Adrian window" }),
    ).not.toHaveClass("workspace-enter")
    expect(
      screen.queryByRole("region", { name: "LinkedIn — Browser window" }),
    ).not.toBeInTheDocument()

    // Window -> Reset Workspace restores the default four-window arrangement
    fireEvent.click(screen.getByRole("button", { name: "Window" }))
    fireEvent.click(screen.getByRole("menuitem", { name: "Reset Workspace" }))
    expect(
      screen.getByRole("region", { name: "LinkedIn — Browser window" }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole("region", { name: "Work Experience window" }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole("region", { name: "Adrian Cardona — Resume window" }),
    ).toBeInTheDocument()

    await act(async () => {})
  })

  it("supports browser address bar navigation, history, rejection of unsafe schemes, and embed classification", async () => {
    render(<App />)

    const browser = within(
      screen.getByRole("region", { name: "LinkedIn — Browser window" }),
    )
    await browser.findByText(/Local profile preview/i)

    const addressBar = browser.getByRole("textbox", {
      name: "Browser address bar",
    })

    // Reject javascript: scheme safely
    fireEvent.focus(addressBar)
    fireEvent.change(addressBar, { target: { value: "javascript:alert(1)" } })
    fireEvent.submit(addressBar.closest("form")!)
    expect(await browser.findByRole("alert")).toHaveTextContent(/Blocked/i)

    // Navigate to Guppty Docs (embeddable)
    fireEvent.click(browser.getByRole("button", { name: "Guppty Docs" }))
    expect(
      await browser.findByTitle(/Embedded view of adrian-1-cardona\.github\.io/i),
    ).toBeInTheDocument()

    // Navigate to Gitex (snapshot fallback)
    fireEvent.click(browser.getByRole("button", { name: "Gitex" }))
    expect(await browser.findByText(/Preview snapshot/i)).toBeInTheDocument()

    // Browser back returns to Guppty Docs, back again returns to LinkedIn preview
    fireEvent.click(browser.getByRole("button", { name: "Browser back" }))
    expect(
      await browser.findByTitle(/Embedded view of adrian-1-cardona\.github\.io/i),
    ).toBeInTheDocument()
    fireEvent.click(browser.getByRole("button", { name: "Browser back" }))
    expect(await browser.findByText(/Local profile preview/i)).toBeInTheDocument()

    // Browser forward returns to Guppty Docs
    fireEvent.click(browser.getByRole("button", { name: "Browser forward" }))
    expect(
      await browser.findByTitle(/Embedded view of adrian-1-cardona\.github\.io/i),
    ).toBeInTheDocument()

    // External-only fallback for GitHub
    fireEvent.click(browser.getByRole("button", { name: "GitHub" }))
    expect(
      await browser.findByText(/GitHub restricts iframe embedding/i),
    ).toBeInTheDocument()

    await act(async () => {})
  })

  it("opens only About on mobile viewports (<= 720px)", async () => {
    setDesktopViewport(390, 844)
    render(<App />)

    expect(
      screen.getByRole("region", { name: "About Adrian window" }),
    ).toHaveClass("front")
    expect(
      screen.queryByRole("region", { name: "Work Experience window" }),
    ).not.toBeInTheDocument()
    expect(
      screen.queryByRole("region", { name: "LinkedIn — Browser window" }),
    ).not.toBeInTheDocument()

    await act(async () => {})
  })

  it("lets the optional 3D intro be skipped immediately with a keypress", async () => {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ version: 1, startupMode: "always" }),
    )
    render(<App />)
    expect(screen.getByTestId("macbook-entry-stage")).toBeInTheDocument()

    fireEvent.keyDown(window, { key: "Escape" })
    expect(
      screen.queryByTestId("macbook-entry-stage"),
    ).not.toBeInTheDocument()
    expect(
      screen.getByRole("heading", { name: "About Adrian" }),
    ).toBeInTheDocument()

    await act(async () => {})
  })

  it("opens shared URL routes directly to specific projects and handles popstate history", async () => {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ version: 1, hasVisited: true }),
    )
    window.history.replaceState(null, "", "/?app=projects&project=gitex")

    render(<App />)

    expect(
      screen.getByRole("heading", { name: "Selected Work" }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole("region", { name: "Gitex technical overview" }),
    ).toBeInTheDocument()

    const expDockBtn = screen.getByRole("button", { name: "Show experience" })
    fireEvent.click(expDockBtn)

    await waitFor(() => {
      expect(
        screen.getByRole("heading", { name: "Work Experience" }),
      ).toBeInTheDocument()
    })
    expect(window.location.search).toContain("app=experience")
    expect(screen.getAllByText(/58,000/i).length).toBeGreaterThanOrEqual(1)
    expect(
      screen.getAllByText(/54 JavaScript, 129 Python/i).length,
    ).toBeGreaterThanOrEqual(1)

    window.history.replaceState(null, "", "/?app=projects&project=gitex")
    fireEvent(window, new PopStateEvent("popstate"))
    await waitFor(() => {
      expect(
        screen.getByRole("heading", { name: "Selected Work" }),
      ).toBeInTheDocument()
    })
  })

  it("opens Skills directly via /?app=skills without a group parameter", async () => {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ version: 1, hasVisited: true }),
    )
    window.history.replaceState(null, "", "/?app=skills")
    render(<App />)

    expect(
      screen.getByRole("heading", { name: "Engineering Toolkit" }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole("region", { name: "Engineering Toolkit window" }),
    ).toHaveClass("front")

    window.history.replaceState(null, "", "/")
    await act(async () => {})
  })

  it("enters Mission Control with Control+Up and focuses the clicked or keyboard-selected window", async () => {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ version: 1, hasVisited: true }),
    )
    render(<App />)
    const about = screen.getByRole("region", { name: "About Adrian window" })
    const experience = screen.getByRole("region", {
      name: "Work Experience window",
    })
    const browser = screen.getByRole("region", {
      name: "LinkedIn — Browser window",
    })

    fireEvent.keyDown(window, { key: "ArrowUp", ctrlKey: true })
    expect(about).toHaveClass("in-overview")
    expect(experience).toHaveClass("in-overview")
    expect(browser).toHaveClass("in-overview")

    fireEvent.pointerDown(about)
    expect(about).not.toHaveClass("in-overview")
    expect(about).toHaveClass("front")

    fireEvent.keyDown(window, { key: "ArrowUp", ctrlKey: true })
    fireEvent.keyDown(about, { key: "ArrowRight" })
    fireEvent.keyDown(experience, { key: "Enter" })
    expect(experience).not.toHaveClass("in-overview")
    expect(experience).toHaveClass("front")

    fireEvent.keyDown(window, { key: "ArrowUp", ctrlKey: true })
    fireEvent.keyDown(window, { key: "Escape" })
    expect(about).not.toHaveClass("in-overview")
    await act(async () => {})
  })

  it("supports window close, minimize, dock restore, and Control Center persisted settings", async () => {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ version: 1, hasVisited: true }),
    )
    render(<App />)
    const about = () =>
      within(screen.getByRole("region", { name: "About Adrian window" }))

    fireEvent.click(
      about().getAllByRole("button", { name: "Minimize window" })[0],
    )
    const aboutDock = screen.getByRole("button", {
      name: "Restore About Adrian",
    })
    fireEvent.click(aboutDock)
    expect(
      screen.getByRole("button", { name: "Show introduction" }),
    ).toBeInTheDocument()

    fireEvent.click(screen.getByRole("button", { name: "Control Center" }))
    fireEvent.click(screen.getByRole("button", { name: "Sunset" }))
    fireEvent.click(screen.getByRole("button", { name: /Reduce Motion/i }))

    const savedRaw = window.localStorage.getItem(STORAGE_KEY)
    expect(savedRaw).toContain('"wallpaperMode":"sunset"')
    expect(savedRaw).toContain('"reducedMotionOverride":true')

    fireEvent.click(about().getAllByRole("button", { name: "Close window" })[0])
    await waitFor(() => {
      expect(
        screen.queryByRole("region", { name: "About Adrian window" }),
      ).not.toBeInTheDocument()
    })
    expect(
      screen.getByRole("region", { name: "Work Experience window" }),
    ).toBeInTheDocument()

    fireEvent.click(screen.getByRole("button", { name: "Show projects" }))
    expect(
      screen.getByRole("heading", { name: "Selected Work" }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole("region", { name: "Selected Work window" }),
    ).toHaveClass("opening", "front")

    await act(async () => {})
  })

  it("gives every Dock icon a real action including the integrated LinkedIn browser", async () => {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ version: 1, hasVisited: true }),
    )
    render(<App />)
    const dock = within(
      screen.getByRole("navigation", { name: "Portfolio application dock" }),
    )

    expect(dock.getByRole("link", { name: /GitHub/ })).toHaveAttribute(
      "href",
      "https://github.com/adrian-1-cardona",
    )
    expect(dock.getByRole("link", { name: "Email Adrian" })).toHaveAttribute(
      "href",
      "mailto:cardonaadrian101@gmail.com",
    )
    for (const link of dock.getAllByRole("link")) {
      if (link.getAttribute("target") === "_blank") {
        expect(link).toHaveAttribute("rel", "noreferrer")
      }
    }

    const apps: [string, string][] = [
      ["Show projects", "Selected Work window"],
      ["Show experience", "Work Experience window"],
      ["Show resume", "Adrian Cardona — Resume window"],
      ["Show skills", "Engineering Toolkit window"],
      ["Show LinkedIn browser", "LinkedIn — Browser window"],
      ["Show introduction", "About Adrian window"],
    ]
    for (const [button, region] of apps) {
      fireEvent.click(dock.getByRole("button", { name: button }))
      expect(screen.getByRole("region", { name: region })).toHaveClass("front")
    }

    fireEvent.contextMenu(dock.getByRole("button", { name: "Show resume" }))
    fireEvent.click(screen.getByRole("menuitem", { name: "Minimize" }))
    expect(
      screen.getByRole("region", { name: "Adrian Cardona — Resume window" }),
    ).toHaveClass("minimized")
    fireEvent.contextMenu(dock.getByRole("button", { name: "Restore Resume" }))
    fireEvent.click(screen.getByRole("menuitem", { name: "Quit" }))
    await waitFor(() => {
      expect(
        screen.queryByRole("region", {
          name: "Adrian Cardona — Resume window",
        }),
      ).not.toBeInTheDocument()
    })

    await act(async () => {})
  })

  it("supports Dock keyboard arrow navigation and Mobile section sheet toggle", async () => {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ version: 1, hasVisited: true }),
    )
    render(<App />)

    const aboutDock = screen.getByRole("button", { name: "Show introduction" })
    aboutDock.focus()
    fireEvent.keyDown(aboutDock, { key: "ArrowRight" })
    expect(screen.getByRole("button", { name: "Show experience" })).toHaveFocus()

    const aboutWindow = within(
      screen.getByRole("region", { name: "About Adrian window" }),
    )
    const navToggle = aboutWindow.getByRole("button", {
      name: "Open sections menu",
    })
    fireEvent.click(navToggle)
    expect(
      aboutWindow.getByRole("button", { name: "Close sections menu" }),
    ).toHaveAttribute("aria-expanded", "true")

    await act(async () => {})
  })

  it("searches across projects, LinkedIn browser, and skills via Spotlight (Cmd+K)", async () => {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ version: 1, hasVisited: true }),
    )
    render(<App />)

    fireEvent.keyDown(window, { key: "k", metaKey: true })
    const input = await screen.findByRole("combobox", {
      name: /Search projects, skills/i,
    })

    fireEvent.change(input, { target: { value: "Guppty" } })
    const options = screen.getAllByRole("option")
    const gupptyProjectOption = options.find(
      (opt) => opt.id === "spotlight-option-project-guppty",
    )
    expect(gupptyProjectOption).toBeDefined()
    fireEvent.click(gupptyProjectOption!)

    expect(
      screen.getByRole("region", { name: "Guppty technical overview" }),
    ).toBeInTheDocument()

    const spotlightBtn = screen.getByRole("button", {
      name: /Spotlight Search \(Command\+K\)/i,
    })
    fireEvent.click(spotlightBtn)
    const input2 = await screen.findByRole("combobox", {
      name: /Search projects, skills/i,
    })
    fireEvent.change(input2, { target: { value: "Python" } })
    fireEvent.keyDown(input2, { key: "Enter" })

    await waitFor(() => {
      expect(
        screen.queryByRole("combobox", { name: /Search projects, skills/i }),
      ).not.toBeInTheDocument()
    })
    expect(
      screen.getByRole("region", { name: "Work Experience window" }),
    ).toHaveClass("front")

    await act(async () => {})
  })

  it("drives spatial depth only when scrolling unoccupied desktop and renders real project previews + benchmarks", async () => {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ version: 1, hasVisited: true }),
    )
    window.history.replaceState({}, "", "/?app=projects&project=guppty")
    const { container } = render(<App />)

    const gupptyPreview = screen.getByAltText(
      /Guppty 0\.2\.0 documentation covering setup/i,
    )
    expect(gupptyPreview).toHaveAttribute("src", "/assets/guppty-preview.webp")
    expect(screen.getByText("Measured benchmarks")).toBeInTheDocument()
    expect(screen.getByText(/8\.57 ms VM vs 14\.28 ms/i)).toBeInTheDocument()

    const screenEl = container.querySelector(".mac-screen") as HTMLElement
    const windowBody = container.querySelector(".work-panel") as HTMLElement
    expect(screenEl).toBeTruthy()
    expect(windowBody).toBeTruthy()

    fireEvent.wheel(windowBody, { deltaY: 220 })
    fireEvent.wheel(screenEl, { deltaY: 220, ctrlKey: true })
    await act(async () => {
      await new Promise((r) => window.setTimeout(r, 40))
    })
    expect(
      Number(screenEl.style.getPropertyValue("--desktop-depth") || "0"),
    ).toBe(0)

    fireEvent.wheel(screenEl, { deltaY: 280 })
    await waitFor(() => {
      expect(
        Number(screenEl.style.getPropertyValue("--desktop-depth") || "0"),
      ).toBeGreaterThan(0)
    })

    fireEvent.wheel(screenEl, { deltaY: -400 })
    fireEvent.wheel(screenEl, { deltaY: -400 })
    await waitFor(() => {
      expect(
        Number(screenEl.style.getPropertyValue("--desktop-depth") || "0"),
      ).toBe(0)
    })

    fireEvent.keyDown(window, { key: "2", metaKey: true })
    expect(
      screen.getByRole("region", { name: "Selected Work window" }),
    ).toHaveClass("front")

    fireEvent.keyDown(window, { key: "2" })
    expect(
      screen.getByRole("region", { name: "Work Experience window" }),
    ).toHaveClass("front")

    window.history.replaceState({}, "", "/")
    await act(async () => {})
  })
})
