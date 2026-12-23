import { expect, test, type Page } from "@playwright/test"

async function mockPublicGitHubApi(page: Page) {
  await page.route("https://api.github.com/users/adrian-1-cardona/repos**", (route) =>
    route.fulfill({
      status: 200,
      contentType: "application/json",
      headers: {
        etag: 'W/"playwright-fixture"',
        "x-ratelimit-remaining": "59",
      },
      body: JSON.stringify([
        {
          name: "overcooked-ai-research",
          html_url: "https://github.com/adrian-1-cardona/overcooked-ai-research",
          homepage: null,
          description: "Overcooked AI Research (Python)",
          language: "Python",
          stargazers_count: 0,
          forks_count: 0,
          pushed_at: "2026-12-14T08:35:20Z",
          fork: false,
        },
        {
          name: "Guppty",
          html_url: "https://github.com/adrian-1-cardona/Guppty",
          homepage: "https://adrian-1-cardona.github.io/Guppty/",
          description: "The Guppty Programming Language (Rust)",
          language: "Rust",
          stargazers_count: 0,
          forks_count: 0,
          pushed_at: "2026-12-03T23:13:54Z",
          fork: false,
        },
      ]),
    }),
  )
}

async function seedReturningVisitor(page: Page) {
  await page.addInitScript(() => {
    if (window.localStorage.getItem("portfolioOS.state.v1")) return
    window.localStorage.setItem(
      "portfolioOS.state.v1",
      JSON.stringify({
        version: 1,
        hasVisited: true,
        startupMode: "auto",
        wallpaperMode: "day",
        reducedMotionOverride: false,
        brightness: 100,
        sidebarCollapsed: false,
        windowLayoutRevision: 3,
      }),
    )
  })
}

test.describe("PortfolioOS Desktop End-to-End", () => {
  test.skip(({ isMobile }) => isMobile, "Desktop-only suite")

  test.beforeEach(async ({ page }) => {
    await mockPublicGitHubApi(page)
  })

  test("first visit opens on the desktop with zero 3D, and the optional intro skips on keypress", async ({
    page,
  }) => {
    const requestedUrls: string[] = []
    page.on("request", (req) => requestedUrls.push(req.url()))

    await page.goto("/")
    await expect(
      page.getByRole("heading", { name: "About Adrian" }),
    ).toBeVisible()
    await expect(page.getByTestId("macbook-entry-stage")).toHaveCount(0)
    expect(requestedUrls.some((u) => u.includes("MacBookCanvas"))).toBe(false)

    // Opt in to the intro, as Control Center "Always" does
    await page.evaluate(() => {
      const raw = JSON.parse(localStorage.getItem("portfolioOS.state.v1") ?? "{}")
      localStorage.setItem(
        "portfolioOS.state.v1",
        JSON.stringify({ ...raw, startupMode: "always" }),
      )
    })
    await page.reload()
    const entryStage = page.getByTestId("macbook-entry-stage")
    await expect(entryStage).toHaveClass(/stage-entering/)

    // Skip immediately via keyboard without a visible top pill
    await page.keyboard.press("Escape")
    await expect(entryStage).toHaveClass(/stage-inside/)
    await expect(
      page.getByRole("heading", { name: "About Adrian" }),
    ).toBeVisible()

  })

  test("respects reduced-motion preference on first visit", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" })
    await page.goto("/")
    await expect(
      page.getByRole("heading", { name: "About Adrian" }),
    ).toBeVisible()
    await expect(page.getByTestId("macbook-entry-stage")).toHaveCount(0)
    await expect(page.locator(".portfolio-os-root")).toHaveClass(/reduced-motion/)
  })

  test("window dragging, resizing, maximize, minimize/restore, focus, and persistence", async ({
    page,
  }) => {
    await seedReturningVisitor(page)
    await page.goto("/")

    const win = page.getByRole("region", { name: "About Adrian window" })
    await expect(win).toHaveClass(/focused/)

    const initialBox = (await win.boundingBox())!

    // Default window sits centered between the menu bar and the Dock
    const barBox = (await page.locator(".desktop-bar").boundingBox())!
    const dockBox = (await page
      .getByRole("navigation", { name: "Portfolio application dock" })
      .boundingBox())!
    const gapAbove = initialBox.y - (barBox.y + barBox.height)
    const gapBelow = dockBox.y - (initialBox.y + initialBox.height)
    expect(Math.abs(gapAbove - gapBelow)).toBeLessThan(6)

    // Click empty desktop wallpaper to blur/unfocus, then click window back to focus
    await page.locator(".mac-screen").click({ position: { x: 720, y: 58 } })
    await expect(win).toHaveClass(/unfocused/)
    await win.click()
    await expect(win).toHaveClass(/focused/)

    // Drag toolbar horizontally & vertically
    const toolbar = win.locator(".window-toolbar")
    const tbBox = (await toolbar.boundingBox())!
    await page.mouse.move(tbBox.x + tbBox.width * 0.45, tbBox.y + tbBox.height / 2)
    await page.mouse.down()
    await page.mouse.move(tbBox.x + tbBox.width * 0.45 + 60, tbBox.y + tbBox.height / 2 + 24, {
      steps: 6,
    })
    await page.mouse.up()

    const draggedBox = (await win.boundingBox())!
    expect(draggedBox.x).toBeGreaterThan(initialBox.x + 25)
    expect(draggedBox.y).toBeGreaterThan(initialBox.y + 8)

    // Drag SE resize handle
    const seHandle = win.locator(".window-resize-handle.resize-se")
    const seBox = (await seHandle.boundingBox())!
    await page.mouse.move(seBox.x + seBox.width / 2, seBox.y + seBox.height / 2)
    await page.mouse.down()
    await page.mouse.move(seBox.x + 70, seBox.y + 50, { steps: 6 })
    await page.mouse.up()

    const resizedBox = (await win.boundingBox())!
    expect(resizedBox.width).toBeGreaterThan(draggedBox.width + 30)
    expect(resizedBox.height).toBeGreaterThan(draggedBox.height + 20)

    // Dragging and resizing never scroll the desktop itself
    expect(
      await page
        .locator(".mac-screen")
        .evaluate((el) => [el.scrollLeft, el.scrollTop]),
    ).toEqual([0, 0])

    // Maximize & restore with the green traffic light, like macOS
    await win.getByRole("button", { name: "Enter full screen" }).filter({ visible: true }).click()
    await expect(win).toHaveClass(/maximized/)
    // The traffic lights move from the toolbar to the sidebar as the window widens; wait for the zoom to finish
    await expect.poll(async () => (await win.boundingBox())!.width).toBeGreaterThan(1300)
    await win.getByRole("button", { name: "Restore window size" }).filter({ visible: true }).click()
    await expect(win).not.toHaveClass(/maximized/)
    await expect
      .poll(async () => Math.abs((await win.boundingBox())!.width - resizedBox.width))
      .toBeLessThan(4)

    // Minimize shrinks the window into its own Dock icon, then Dock restore
    await win.getByRole("button", { name: "Minimize window" }).filter({ visible: true }).click()
    await expect(win).toHaveClass(/minimized/)
    const restoreBtn = page.getByRole("button", { name: "Restore About Adrian" })
    const iconBox = (await restoreBtn.boundingBox())!
    await expect
      .poll(async () => {
        const box = (await win.boundingBox())!
        return Math.max(
          Math.abs(box.x + box.width / 2 - (iconBox.x + iconBox.width / 2)),
          Math.abs(box.y + box.height / 2 - (iconBox.y + iconBox.height / 2)),
          Math.abs(box.width - iconBox.width),
        )
      })
      .toBeLessThan(4)
    await restoreBtn.click()
    await expect(win).not.toHaveClass(/minimized/)

    // Reload preserves resized/moved geometry safely within desktop bounds
    await page.reload()
    const persistedBox = (await page
      .getByRole("region", { name: "About Adrian window" })
      .boundingBox())!
    expect(persistedBox.x + persistedBox.width).toBeLessThanOrEqual(1440)
    expect(persistedBox.width).toBeGreaterThan(initialBox.width + 20)

    // Reset Window Position via Window menu
    await page.getByRole("button", { name: "Window", exact: true }).click()
    await page.getByRole("menuitem", { name: "Reset Window Position" }).click()
    // Wait for the resize animation to settle instead of assuming its speed (CI runners are slower)
    await expect
      .poll(async () =>
        Math.abs((await win.boundingBox())!.width - initialBox.width),
      )
      .toBeLessThan(6)
  })

  test("dock magnification, keyboard navigation, and context menu", async ({
    page,
  }) => {
    await seedReturningVisitor(page)
    await page.goto("/")

    const dock = page.getByRole("navigation", { name: "Portfolio application dock" })
    const initialDockBox = (await dock.boundingBox())!

    const projectsBtn = dock.getByRole("button", { name: "Show projects" })
    const btnBox = (await projectsBtn.boundingBox())!

    // Hover across Dock to trigger RAF magnification without shifting layout container
    await page.mouse.move(btnBox.x + btnBox.width / 2, btnBox.y + btnBox.height / 2)
    await page.waitForTimeout(120)
    const scale = await projectsBtn.evaluate((el) =>
      getComputedStyle(el).getPropertyValue("--dock-scale").trim(),
    )
    expect(Number(scale)).toBeGreaterThan(1.1)

    const hoveredDockBox = (await dock.boundingBox())!
    expect(Math.abs(hoveredDockBox.height - initialDockBox.height)).toBeLessThanOrEqual(1)

    // Keyboard arrow navigation in Dock (sidebar order: About, then Experience)
    await dock.getByRole("button", { name: "Show introduction" }).focus()
    await page.keyboard.press("ArrowRight")
    await expect(dock.getByRole("button", { name: "Show experience" })).toBeFocused()

    // Right-click context menu on Dock
    await projectsBtn.click({ button: "right" })
    await expect(page.getByRole("menuitem", { name: "Open" })).toBeVisible()
    await page.keyboard.press("Escape")
  })

  test("Spotlight search ranking, highlight marks, Enter navigation, and Escape focus restore", async ({
    page,
  }) => {
    await seedReturningVisitor(page)
    await page.goto("/")

    const spotlightBtn = page.getByRole("button", {
      name: "Spotlight Search (Command+K)",
    })
    await spotlightBtn.click()

    const combobox = page.getByRole("combobox", {
      name: /Search projects, skills/i,
    })
    await expect(combobox).toBeFocused()

    // Escape closes and returns focus to trigger
    await page.keyboard.press("Escape")
    await expect(combobox).toBeHidden()
    await expect(spotlightBtn).toBeFocused()

    // Reopen, search Python, verify highlighted <mark> and Enter jumps directly
    await spotlightBtn.click()
    await combobox.fill("Python")
    const firstOption = page.getByRole("option").first()
    await expect(firstOption).toContainText("Python")
    await expect(firstOption.locator("mark.spotlight-mark")).toHaveText(/Python/i)

    await page.keyboard.press("Enter")
    await expect(combobox).toBeHidden()
    await expect(
      page.getByRole("heading", { name: "Work Experience" }),
    ).toBeVisible()
    expect(page.url()).toContain("?app=experience")
  })

  test("URL deep-linking, browser Back/Forward, Control Center persistence, and Resume/SEO checks", async ({
    page,
    request,
  }) => {
    await seedReturningVisitor(page)
    await page.goto("/?app=projects&project=gitex")

    await expect(
      page.getByRole("heading", { name: "Selected Work" }),
    ).toBeVisible()
    await expect(
      page.getByRole("region", { name: "Gitex technical overview" }),
    ).toBeVisible()

    await page.getByRole("button", { name: "Show experience" }).click()
    await expect(
      page.getByRole("heading", { name: "Work Experience" }),
    ).toBeVisible()

    await page.goBack()
    await expect(
      page.getByRole("heading", { name: "Selected Work" }),
    ).toBeVisible()

    // Control Center preference persistence
    await page.getByRole("button", { name: "Control Center" }).click()
    await page.getByRole("button", { name: "Sunset" }).click()
    await expect(page.locator(".mac-screen")).toHaveAttribute(
      "data-atmosphere",
      "sunset",
    )
    await page.reload()
    await expect(page.locator(".mac-screen")).toHaveAttribute(
      "data-atmosphere",
      "sunset",
    )

    // Resume access & PDF verification
    await page.getByRole("button", { name: "Show resume" }).click()
    const downloadLink = page.getByRole("link", { name: /Download full PDF/i })
    await expect(downloadLink).toHaveAttribute(
      "href",
      "/adrian-cardona-resume.pdf",
    )

    const pdfResp = await request.get("/adrian-cardona-resume.pdf")
    expect(pdfResp.status()).toBe(200)
    expect(pdfResp.headers()["content-type"]).toContain("application/pdf")

    // SEO metadata & static files
    const robotsResp = await request.get("/robots.txt")
    expect(robotsResp.status()).toBe(200)
    expect(await robotsResp.text()).toContain("Sitemap:")

    const sitemapResp = await request.get("/sitemap.xml")
    expect(sitemapResp.status()).toBe(200)
    expect(await sitemapResp.text()).toContain("https://adriancardona.tech/")

    const ogResp = await request.get("/og.png")
    expect(ogResp.status()).toBe(200)
  })

  test("unoccupied desktop scroll drives environmental depth and real project screenshots load cleanly", async ({
    page,
  }) => {
    await seedReturningVisitor(page)
    await page.goto("/")
    const screen = page.locator(".mac-screen")

    await expect(
      page.getByText(
        "Available for full-time software engineering roles · May 2027",
      ),
    ).toBeVisible()
    await expect(
      page.getByRole("img", { name: "Portrait of Adrian Cardona" }),
    ).toHaveCount(0)

    // The oversized wallpaper covers the whole screen, right edge included
    const wallpaperBox = (await page.locator(".mac-wallpaper").boundingBox())!
    expect(wallpaperBox.x + wallpaperBox.width).toBeGreaterThanOrEqual(1440)

    // Wheel inside the active window should NOT modulate --desktop-depth
    const winBox = (await page
      .getByRole("region", { name: "About Adrian window" })
      .boundingBox())!
    await page.mouse.move(
      winBox.x + winBox.width / 2,
      winBox.y + winBox.height / 2,
    )
    await page.mouse.wheel(0, 200)
    await page.waitForTimeout(80)
    const depthInsideWin = await screen.evaluate((el) =>
      Number(getComputedStyle(el).getPropertyValue("--desktop-depth") || "0"),
    )
    expect(depthInsideWin).toBe(0)

    // Wheel over unoccupied wallpaper smoothly modulates --desktop-depth (> 0)
    await page.mouse.move(200, 802)
    await page.mouse.wheel(0, 320)
    await expect
      .poll(async () =>
        screen.evaluate((el) =>
          Number(
            getComputedStyle(el).getPropertyValue("--desktop-depth") || "0",
          ),
        ),
      )
      .toBeGreaterThan(0.05)

    // Navigate to Projects and inspect Guppty: confirm screenshot & verified benchmarks load
    await page.getByRole("button", { name: "Show projects" }).click()
    await page
      .getByRole("button", { name: "Inspect architecture" })
      .nth(1)
      .click()

    const gupptyImg = page.getByRole("img", {
      name: /Guppty 0\.2\.0 documentation covering setup/i,
    })
    await expect(gupptyImg).toBeVisible()
    const loaded = await gupptyImg.evaluate(
      (img: HTMLImageElement) => img.complete && img.naturalWidth > 0,
    )
    expect(loaded).toBe(true)
    await expect(page.getByText(/8\.57 ms VM vs 14\.28 ms/i)).toBeVisible()
    await expect(page.getByText(/fib\(n - 1\) \+ fib\(n - 2\)/i)).toBeVisible()
  })

  test("responsive viewports (1280x800, 768x1024, 1920x1080) & Mission Control resize guard without page errors", async ({
    page,
  }) => {
    const errors: string[] = []
    page.on("pageerror", (err) => errors.push(err.message))
    await seedReturningVisitor(page)
    await page.goto("/?app=projects&project=gitex")

    await expect(
      page.getByText(/Nearly 9× faster on a 240-file synthetic test fixture/i),
    ).toBeVisible()
    await expect(
      page.getByRole("link", {
        name: /GitHub profile \(Gitex source repository is private\)/i,
      }),
    ).toBeVisible()

    for (const vp of [
      { width: 1920, height: 1080 },
      { width: 1280, height: 800 },
      { width: 768, height: 1024 },
    ]) {
      await page.setViewportSize(vp)
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth,
      )
      expect(overflow).toBe(true)
      const winBox = (await page
        .getByRole("region", { name: "Selected Work window" })
        .boundingBox())!
      expect(winBox.x + winBox.width).toBeLessThanOrEqual(vp.width)
    }

    // Tablet portrait (768x1024) narrow window still exposes a working sidebar drawer toggle
    const tabletToggle = page
      .getByRole("region", { name: "Selected Work window" })
      .locator(".toolbar-collapsed-leading .sidebar-toggle-btn")
    await expect(tabletToggle).toBeVisible()
    await tabletToggle.click()
    await expect(
      page
        .getByRole("region", { name: "Selected Work window" })
        .getByRole("complementary", { name: "Portfolio sections" }),
    ).toBeInViewport()
    await page.keyboard.press("Escape")

    // /?app=skills route opens Engineering Toolkit directly (regression guard)
    await page.goto("/?app=skills")
    await expect(
      page.getByRole("heading", { name: "Engineering Toolkit" }),
    ).toBeVisible()

    // Mission Control exits gracefully when viewport narrows below mobile threshold
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.keyboard.press("Control+ArrowUp")
    await expect(page.locator(".mac-screen")).toHaveClass(/mission-control/)
    await page.setViewportSize({ width: 680, height: 844 })
    await expect(page.locator(".mac-screen")).not.toHaveClass(/mission-control/)
    expect(errors).toEqual([])
  })

  test("Mission Control: scroll up over wallpaper, click to focus, keyboard toggle, Escape, and persistence", async ({
    page,
  }) => {
    await seedReturningVisitor(page)
    await page.goto("/")
    const about = page.getByRole("region", { name: "About Adrian window" })
    await expect(page.getByRole("region", { name: "Work Experience window" })).toHaveCount(0)

    await page.getByRole("button", { name: "Show experience" }).click()
    await page.getByRole("button", { name: "Show projects" }).click()
    const windows = page.locator(".mac-window")
    await expect(windows).toHaveCount(3)

    // Scrolling up over open wallpaper arranges every window into the overview
    await page.mouse.move(1400, 120)
    await page.mouse.wheel(0, -200)
    await expect(page.locator(".mac-window.in-overview")).toHaveCount(3)
    await expect(page.locator(".mac-screen")).toHaveClass(/mission-control/)

    // Overview cells never overlap each other
    await page.waitForTimeout(600)
    const boxes = await Promise.all(
      (await windows.all()).map(async (w) => (await w.boundingBox())!),
    )
    for (let i = 0; i < boxes.length; i++) {
      for (let j = i + 1; j < boxes.length; j++) {
        const a = boxes[i]
        const b = boxes[j]
        const overlap =
          a.x < b.x + b.width && b.x < a.x + a.width &&
          a.y < b.y + b.height && b.y < a.y + a.height
        expect(overlap).toBe(false)
      }
    }

    // Clicking a window exits and brings it to the front
    await about.click()
    await expect(page.locator(".mac-window.in-overview")).toHaveCount(0)
    await expect(about).toHaveClass(/front/)
    await expect(page).not.toHaveURL(/app=projects/)

    // Control+Up toggles; Escape and scrolling down exit
    await page.keyboard.press("Control+ArrowUp")
    await expect(page.locator(".mac-window.in-overview")).toHaveCount(3)
    await page.keyboard.press("Escape")
    await expect(page.locator(".mac-window.in-overview")).toHaveCount(0)
    await page.keyboard.press("Control+ArrowUp")
    await page.mouse.move(1400, 120)
    await page.mouse.wheel(0, 200)
    await expect(page.locator(".mac-window.in-overview")).toHaveCount(0)

    // Mission Control still lays out non-overlapping windows when Reduce Motion is enabled
    await page.getByRole("button", { name: "Control Center" }).click()
    await page.getByRole("button", { name: /Reduce Motion/i }).click()
    await page.keyboard.press("Escape")
    await page.getByRole("button", { name: "Window", exact: true }).click()
    await page.getByRole("menuitem", { name: /Mission Control/i }).click()
    await expect(page.locator(".mac-window.in-overview")).toHaveCount(3)
    await expect
      .poll(async () => {
        const rmBoxes = await Promise.all(
          (await windows.all()).map(async (w) => (await w.boundingBox())!),
        )
        for (let i = 0; i < rmBoxes.length; i++) {
          for (let j = i + 1; j < rmBoxes.length; j++) {
            const a = rmBoxes[i]
            const b = rmBoxes[j]
            if (
              a.x < b.x + b.width &&
              b.x < a.x + a.width &&
              a.y < b.y + b.height &&
              b.y < a.y + a.height
            ) {
              return false
            }
          }
        }
        return true
      })
      .toBe(true)
    await page.keyboard.press("Escape")
    await expect(page.locator(".mac-window.in-overview")).toHaveCount(0)

    // Overview state is transient: a reload never restores into Mission Control
    await page.keyboard.press("Control+ArrowUp")
    await page.reload()
    await expect(page.getByRole("region", { name: "About Adrian window" })).toBeVisible()
    await expect(page.locator(".mac-window.in-overview")).toHaveCount(0)
  })
})

test.describe("PortfolioOS Mobile Adaptation & Navigation", () => {
  test.skip(({ isMobile }) => !isMobile, "Mobile-only suite")

  test.beforeEach(async ({ page }) => {
    await mockPublicGitHubApi(page)
    await seedReturningVisitor(page)
  })

  test("adapts cleanly on 390x844 with drawer nav, touch targets, and zero horizontal overflow", async ({
    page,
  }) => {
    await page.goto("/")

    // The whole Dock fits on a phone screen
    const dockBox = (await page
      .getByRole("navigation", { name: "Portfolio application dock" })
      .boundingBox())!
    expect(dockBox.x).toBeGreaterThanOrEqual(0)
    expect(dockBox.x + dockBox.width).toBeLessThanOrEqual(390)

    const sidebar = page
      .getByRole("region", { name: "About Adrian window" })
      .getByRole("complementary", { name: "Portfolio sections" })
    await expect(sidebar).not.toBeInViewport()

    // Open mobile drawer and verify >= 44px touch targets
    await page.getByRole("button", { name: "Open sections menu" }).click()
    await expect(sidebar).toBeInViewport()
    const projectsNavBox = (await sidebar
      .getByRole("button", { name: "Projects" })
      .boundingBox())!
    expect(projectsNavBox.height).toBeGreaterThanOrEqual(44)

    await sidebar.getByRole("button", { name: "Projects" }).click()
    await expect(
      page.getByRole("heading", { name: "Selected Work" }),
    ).toBeVisible()
    await expect(sidebar).not.toBeInViewport()

    await page
      .getByRole("button", { name: "Inspect architecture" })
      .nth(1)
      .click()
    const gupptyOverview = page.getByRole("region", {
      name: "Guppty technical overview",
    })
    await expect(gupptyOverview).toBeVisible()
    const gupptyLoaded = await gupptyOverview
      .locator(".project-preview-img")
      .evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0)
    expect(gupptyLoaded).toBe(true)

    // Verify zero horizontal overflow
    const overflowProjects = await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    )
    expect(overflowProjects).toBe(true)

    // Switch to Skills via bottom Dock and confirm menu bar tray icons are not crushed by "System Settings"
    await page.getByRole("button", { name: "Show skills" }).click()
    await expect(
      page.getByRole("heading", { name: "Engineering Toolkit" }),
    ).toBeVisible()
    for (const label of [/Network status/i, /Spotlight Search/i, /Control Center/i]) {
      const box = (await page.getByRole("button", { name: label }).boundingBox())!
      expect(box.width).toBeGreaterThanOrEqual(20)
    }
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth,
      ),
    ).toBe(true)

    // Switch to Resume via bottom Dock
    await page.getByRole("button", { name: "Show resume" }).click()
    await expect(
      page.getByRole("link", { name: /Download full PDF/i }),
    ).toBeVisible()
    const overflowResume = await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    )
    expect(overflowResume).toBe(true)
  })
})
