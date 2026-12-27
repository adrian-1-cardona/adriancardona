import { expect, test, type Page } from "@playwright/test"

async function mockPublicGitHubApi(page: Page) {
  await page.route(
    "https://api.github.com/users/adrian-1-cardona/repos**",
    (route) =>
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
            html_url:
              "https://github.com/adrian-1-cardona/overcooked-ai-research",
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
        sidebarCollapsed: true,
        windowLayoutRevision: 10,
      }),
    )
  })
}

async function assertNoOverlap(boxes: { x: number, y: number, width: number, height: number }[]) {
  for (let i = 0; i < boxes.length; i++) {
    for (let j = i + 1; j < boxes.length; j++) {
      const a = boxes[i]
      const b = boxes[j]
      const overlap =
        a.x < b.x + b.width &&
        b.x < a.x + a.width &&
        a.y < b.y + b.height &&
        b.y < a.y + a.height
      expect(overlap).toBe(false)
    }
  }
}

test.describe("PortfolioOS Desktop End-to-End", () => {
  test.skip(({ isMobile }) => isMobile, "Desktop-only suite")

  test.beforeEach(async ({ page }) => {
    await mockPublicGitHubApi(page)
  })

  test("first visit opens the non-overlapping full-screen three-window workspace with zero 3D and no LinkedIn banner or Guppty", async ({
    page,
  }) => {
    const requestedUrls: string[] = []
    page.on("request", (req) => requestedUrls.push(req.url()))

    await page.goto("/")
    const about = page.getByRole("region", { name: "About Adrian window" })
    const exp = page.getByRole("region", { name: "Work Experience window" })
    const resume = page.getByRole("region", { name: "Resume window" })

    for (const win of [about, exp, resume]) {
      await expect(win).toBeVisible()
    }
    await expect(
      page.getByRole("region", { name: "LinkedIn — Browser window" }),
    ).toHaveCount(0)
    await expect(about).toHaveClass(/front/)
    await expect(page.getByTestId("macbook-entry-stage")).toHaveCount(0)
    expect(requestedUrls.some((u) => u.includes("MacBookCanvas"))).toBe(false)

    // Wait for coordinated restore fade to finish, then confirm zero overlap
    await expect(about).not.toHaveClass(/workspace-enter/)
    const boxes = await Promise.all(
      [about, exp, resume].map(async (w) => (await w.boundingBox())!),
    )
    await assertNoOverlap(boxes)

    // No green status dot, no Guppty links, and zero CSS gradients on the desktop
    await expect(about.locator(".status-dot")).toHaveCount(0)
    await expect(page.locator(".mac-screen")).not.toContainText(/Guppty/i)
    const gradientCount = await page.evaluate(() => {
      let found = 0
      for (const el of document.querySelectorAll("*")) {
        const bg = getComputedStyle(el).backgroundImage
        if (bg && bg.includes("gradient(")) found++
      }
      return found
    })
    expect(gradientCount).toBe(0)

    // Zero upward or external arrows in the UI labels; LinkedIn opens directly
    await expect(
      page.getByRole("link", { name: "Open Adrian's LinkedIn in a new tab" }),
    ).toHaveAttribute("href", "https://www.linkedin.com/in/adrian-cardona/")
    await expect(
      page.locator(".mac-screen"),
    ).not.toContainText(/[↗↑]/)

    // Optional 3D intro still works when opted in and skips on keypress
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
    await page.keyboard.press("Escape")
    // Suspense fallback unmounts once stage transitions to "inside" before chunk loads
    await expect(
      page.locator("[data-testid='macbook-entry-stage'].stage-entering"),
    ).toHaveCount(0)
    await expect(
      page.getByRole("region", { name: "About Adrian window" }),
    ).toBeVisible()
  })

  test("respects reduced-motion preference on first visit", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" })
    await page.goto("/")
    await expect(
      page.getByRole("region", { name: "About Adrian window" }),
    ).toBeVisible()
    await expect(page.getByTestId("macbook-entry-stage")).toHaveCount(0)
    await expect(page.locator(".portfolio-os-root")).toHaveClass(/reduced-motion/)
  })

  test("integrated browser navigates history, rejects invalid URLs, and handles embed fallbacks when deep-linked", async ({
    page,
  }) => {
    await seedReturningVisitor(page)
    await page.goto("/?app=browser")

    const browser = page.getByRole("region", {
      name: "LinkedIn — Browser window",
    })
    const addressBar = browser.getByRole("textbox", {
      name: "Browser address bar",
    })

    // Reject javascript: scheme
    await addressBar.click()
    await addressBar.fill("javascript:alert(1)")
    await addressBar.press("Enter")
    await expect(browser.getByRole("alert")).toContainText(/Blocked/i)

    // Gitex shows verified local snapshot fallback (blocks framing)
    await browser.getByRole("button", { name: "Gitex" }).click()
    await expect(browser.getByText(/Preview snapshot/i)).toBeVisible()

    // GitHub shows external-only notice
    await browser.getByRole("button", { name: "GitHub" }).click()
    await expect(
      browser.getByText(/GitHub restricts iframe embedding/i),
    ).toBeVisible()

    // Back returns to Gitex, then LinkedIn preview
    await browser.getByRole("button", { name: "Browser back" }).click()
    await expect(browser.getByText(/Preview snapshot/i)).toBeVisible()
    await browser.getByRole("button", { name: "Browser back" }).click()
    await expect(browser.getByText(/Local profile preview/i)).toBeVisible()
  })

  test("window drag, resize, maximize, minimize/restore, persistence, and Reset Workspace", async ({
    page,
  }) => {
    await seedReturningVisitor(page)
    await page.goto("/")

    const win = page.getByRole("region", { name: "About Adrian window" })
    await expect(win).toHaveClass(/focused/)
    // Returning visitors regain instant access without startup stagger
    await expect(win).not.toHaveClass(/workspace-enter/)
    const initialBox = (await win.boundingBox())!

    // Click empty wallpaper strip (between top edge and windows) to unfocus, then focus again
    await page.locator(".mac-screen").click({ position: { x: 720, y: 44 } })
    await expect(win).toHaveClass(/unfocused/)
    await win.click()
    await expect(win).toHaveClass(/focused/)

    // Drag toolbar
    const toolbar = win.locator(".window-toolbar")
    const tbBox = (await toolbar.boundingBox())!
    await page.mouse.move(tbBox.x + tbBox.width * 0.55, tbBox.y + tbBox.height / 2)
    await page.mouse.down()
    await page.mouse.move(
      tbBox.x + tbBox.width * 0.55 + 40,
      tbBox.y + tbBox.height / 2 + 18,
      { steps: 6 },
    )
    await page.mouse.up()

    const draggedBox = (await win.boundingBox())!
    expect(draggedBox.x).toBeGreaterThan(initialBox.x + 15)

    // Drag SE resize handle
    const seHandle = win.locator(".window-resize-handle.resize-se")
    const seBox = (await seHandle.boundingBox())!
    await page.mouse.move(seBox.x + seBox.width / 2, seBox.y + seBox.height / 2)
    await page.mouse.down()
    await page.mouse.move(seBox.x + 48, seBox.y + 32, { steps: 6 })
    await page.mouse.up()

    const resizedBox = (await win.boundingBox())!
    expect(resizedBox.width).toBeGreaterThan(draggedBox.width + 20)

    // Maximize & restore with green traffic light
    await win
      .getByRole("button", { name: "Enter full screen" })
      .filter({ visible: true })
      .click()
    await expect(win).toHaveClass(/maximized/)
    await expect
      .poll(async () => (await win.boundingBox())!.width)
      .toBeGreaterThan(1300)
    await win
      .getByRole("button", { name: "Restore window size" })
      .filter({ visible: true })
      .click()
    await expect(win).not.toHaveClass(/maximized/)
    // Collapsed sidebar stays hidden by default on the full-screen three-window workspace
    await expect(win.locator(".window-sidebar")).toBeHidden()

    // Minimize into Dock and restore
    await win
      .getByRole("button", { name: "Minimize window" })
      .filter({ visible: true })
      .click()
    await expect(win).toHaveClass(/minimized/)
    await page.getByRole("button", { name: "Restore About Adrian" }).click()
    await expect(win).not.toHaveClass(/minimized/)

    // Reload persists resized width
    await page.reload()
    const reloadedWin = page.getByRole("region", { name: "About Adrian window" })
    await expect(reloadedWin).not.toHaveClass(/workspace-enter/)
    const persistedBox = (await reloadedWin.boundingBox())!
    expect(persistedBox.width).toBeGreaterThan(initialBox.width + 15)

    // Reset Workspace restores default four-window layout
    await page.getByRole("button", { name: "Window", exact: true }).click()
    await page.getByRole("menuitem", { name: "Reset Workspace" }).click()
    await expect(win).not.toHaveClass(/workspace-enter/)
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

    const dock = page.getByRole("navigation", {
      name: "Portfolio application dock",
    })
    const initialDockBox = (await dock.boundingBox())!
    const projectsBtn = dock.getByRole("button", { name: "Show projects" })
    const btnBox = (await projectsBtn.boundingBox())!

    await page.mouse.move(
      btnBox.x + btnBox.width / 2,
      btnBox.y + btnBox.height / 2,
    )
    await page.waitForTimeout(120)
    const scale = await projectsBtn.evaluate((el) =>
      getComputedStyle(el).getPropertyValue("--dock-scale").trim(),
    )
    expect(Number(scale)).toBeGreaterThan(1.1)

    const hoveredDockBox = (await dock.boundingBox())!
    expect(
      Math.abs(hoveredDockBox.height - initialDockBox.height),
    ).toBeLessThanOrEqual(1)

    await dock.getByRole("button", { name: "Show introduction" }).focus()
    await page.keyboard.press("ArrowRight")
    await expect(
      dock.getByRole("button", { name: "Show experience" }),
    ).toBeFocused()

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

    await page.keyboard.press("Escape")
    await expect(combobox).toBeHidden()
    await expect(spotlightBtn).toBeFocused()

    await spotlightBtn.click()
    await combobox.fill("Python")
    const firstOption = page.getByRole("option").first()
    await expect(firstOption).toContainText("Python")
    await expect(firstOption.locator("mark.spotlight-mark")).toHaveText(
      /Python/i,
    )

    await page.keyboard.press("Enter")
    await expect(combobox).toBeHidden()
    await expect(
      page.getByRole("region", { name: "Work Experience window" }),
    ).toHaveClass(/front/)
    expect(page.url()).toContain("?app=experience")
  })

  test("URL deep-linking, Back/Forward, Control Center persistence, and Resume/SEO checks", async ({
    page,
    request,
  }) => {
    await seedReturningVisitor(page)
    await page.goto("/?app=projects&project=gitex")

    await expect(
      page.getByRole("region", { name: "Selected Work window" }),
    ).toHaveClass(/front/)
    await expect(
      page.getByRole("region", { name: "Gitex technical overview" }),
    ).toBeVisible()

    await page.getByRole("button", { name: "Show experience" }).click()
    await expect(
      page.getByRole("region", { name: "Work Experience window" }),
    ).toHaveClass(/front/)

    await page.goBack()
    await expect(
      page.getByRole("region", { name: "Selected Work window" }),
    ).toHaveClass(/front/)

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

    const pdfResp = await request.get("/adrian-cardona-resume.pdf")
    expect(pdfResp.status()).toBe(200)
    expect(pdfResp.headers()["content-type"]).toContain("application/pdf")

    const robotsResp = await request.get("/robots.txt")
    expect(robotsResp.status()).toBe(200)
    const sitemapResp = await request.get("/sitemap.xml")
    expect(sitemapResp.status()).toBe(200)
    const ogResp = await request.get("/og.png")
    expect(ogResp.status()).toBe(200)
  })

  test("responsive viewports (1920x1080, 1280x800, 768x1024), /?app=skills, and Mission Control under reduced motion", async ({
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

    // Verify resizing from a compact pane (822x777) to desktop (1440x900) keeps three windows non-overlapping
    await page.setViewportSize({ width: 822, height: 777 })
    await page.goto("/")
    await expect(
      page.getByRole("region", { name: "About Adrian window" }),
    ).toBeVisible()
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.waitForTimeout(450)
    const boxesAfterResize = await Promise.all(
      [
        page.getByRole("region", { name: "About Adrian window" }),
        page.getByRole("region", { name: "Work Experience window" }),
        page.getByRole("region", { name: "Resume window" }),
      ].map(async (w) => (await w.boundingBox())!),
    )
    await assertNoOverlap(boxesAfterResize)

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
    }

    // /?app=skills route opens Engineering Toolkit directly
    await page.goto("/?app=skills")
    await expect(
      page.getByRole("region", { name: "Engineering Toolkit window" }),
    ).toHaveClass(/front/)

    // Mission Control lays out open windows non-overlapping even with Reduce Motion ON
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.getByRole("button", { name: "Control Center" }).click()
    await page.getByRole("button", { name: /Reduce Motion/i }).click()
    await page.keyboard.press("Escape")
    await page.getByRole("button", { name: "Window", exact: true }).click()
    await page.getByRole("menuitem", { name: /Mission Control/i }).click()

    await expect(page.locator(".mac-window.in-overview")).toHaveCount(4)
    await expect
      .poll(async () => {
        const boxes = await Promise.all(
          (await page.locator(".mac-window.in-overview").all()).map(
            async (w) => (await w.boundingBox())!,
          ),
        )
        for (let i = 0; i < boxes.length; i++) {
          for (let j = i + 1; j < boxes.length; j++) {
            const a = boxes[i]
            const b = boxes[j]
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

    await page.setViewportSize({ width: 680, height: 844 })
    await expect(page.locator(".mac-screen")).not.toHaveClass(/mission-control/)
    expect(errors).toEqual([])
  })

  test("Mission Control scroll/keyboard lifecycle and transient reload", async ({
    page,
  }) => {
    await seedReturningVisitor(page)
    await page.goto("/")

    const windows = page.locator(".mac-window")
    await expect(windows).toHaveCount(3)

    await page.keyboard.press("Control+ArrowUp")
    await expect(page.locator(".mac-window.in-overview")).toHaveCount(3)
    await page.waitForTimeout(550)
    const boxes = await Promise.all(
      (await windows.all()).map(async (w) => (await w.boundingBox())!),
    )
    await assertNoOverlap(boxes)

    await page.getByRole("region", { name: "Work Experience window" }).click()
    await expect(page.locator(".mac-window.in-overview")).toHaveCount(0)
    await expect(
      page.getByRole("region", { name: "Work Experience window" }),
    ).toHaveClass(/front/)

    await page.keyboard.press("Control+ArrowUp")
    await page.reload()
    await expect(page.locator(".mac-window.in-overview")).toHaveCount(0)
  })
})

test.describe("PortfolioOS Mobile Adaptation & Navigation", () => {
  test.skip(({ isMobile }) => !isMobile, "Mobile-only suite")

  test.beforeEach(async ({ page }) => {
    await mockPublicGitHubApi(page)
  })

  test("opens single About window on 390x844 with drawer nav, LinkedIn browser, and crisp menu bar", async ({
    page,
  }) => {
    await page.goto("/")

    const dockBox = (await page
      .getByRole("navigation", { name: "Portfolio application dock" })
      .boundingBox())!
    expect(dockBox.x).toBeGreaterThanOrEqual(0)
    expect(dockBox.x + dockBox.width).toBeLessThanOrEqual(390)

    await expect(
      page.getByRole("region", { name: "About Adrian window" }),
    ).toBeVisible()
    await expect(
      page.getByRole("region", { name: "Work Experience window" }),
    ).toHaveCount(0)

    // LinkedIn Dock icon links directly to LinkedIn profile
    await expect(
      page.getByRole("link", { name: "Open Adrian's LinkedIn in a new tab" }),
    ).toHaveAttribute("href", "https://www.linkedin.com/in/adrian-cardona/")

    // Switch to Skills via Dock and verify menu bar icons are not squished
    await page.getByRole("button", { name: "Show skills" }).click()
    for (const label of [
      /Network status/i,
      /Spotlight Search/i,
      /Control Center/i,
    ]) {
      const box = (await page.getByRole("button", { name: label }).boundingBox())!
      expect(box.width).toBeGreaterThanOrEqual(20)
    }

    // Drawer opens cleanly with >= 44px touch targets
    await page.getByRole("button", { name: "Open sections menu" }).click()
    const sidebar = page
      .getByRole("region", { name: "Engineering Toolkit window" })
      .getByRole("complementary", { name: "Portfolio sections" })
    await expect(sidebar).toBeInViewport()
    const projectsNavBox = (await sidebar
      .getByRole("button", { name: "Projects" })
      .boundingBox())!
    expect(projectsNavBox.height).toBeGreaterThanOrEqual(44)
  })
})
