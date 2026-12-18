import { expect, test, type Page } from "@playwright/test"

async function prepareDeterministicSnapshotState(page: Page) {
  await page.route("https://static.figma.com/**", (route) => route.abort())
  await page.route("https://api.github.com/users/adrian-1-cardona/repos**", (route) =>
    route.fulfill({
      status: 200,
      contentType: "application/json",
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

  await page.addInitScript(() => {
    window.localStorage.setItem(
      "portfolioOS.state.v1",
      JSON.stringify({
        version: 1,
        hasVisited: true,
        startupMode: "skip",
        wallpaperMode: "day",
        reducedMotionOverride: true,
        brightness: 100,
        openToOpportunities: true,
        sidebarCollapsed: false,
        windowGeometry: {
          left: 14,
          top: 10,
          width: 72,
          height: 68,
          maximized: false,
        },
      }),
    )
  })
}

test.describe("Visual Regression — Desktop", () => {
  test.skip(({ isMobile }) => isMobile, "Desktop visual suite")

  test.beforeEach(async ({ page }) => {
    await prepareDeterministicSnapshotState(page)
  })

  test("desktop About Adrian matches visual baseline", async ({ page }) => {
    await page.goto("/")
    await expect(
      page.getByRole("heading", { name: "About Adrian" }),
    ).toBeVisible()
    await expect(page).toHaveScreenshot("about-desktop.png", {
      animations: "disabled",
      mask: [page.locator(".menu-datetime")],
      maxDiffPixelRatio: 0.005,
    })
  })

  test("desktop Projects with Guppty inspector matches visual baseline", async ({
    page,
  }) => {
    await page.goto("/?app=projects&project=guppty")
    await expect(
      page.getByRole("region", { name: "Guppty technical overview" }),
    ).toBeVisible()
    await expect(page).toHaveScreenshot("projects-guppty-desktop.png", {
      animations: "disabled",
      mask: [page.locator(".menu-datetime")],
      maxDiffPixelRatio: 0.005,
    })
  })

  test("desktop Experience Calendar matches visual baseline", async ({
    page,
  }) => {
    await page.goto("/?app=experience")
    await expect(
      page.getByRole("heading", { name: "Work Experience" }),
    ).toBeVisible()
    await expect(page).toHaveScreenshot("experience-desktop.png", {
      animations: "disabled",
      mask: [page.locator(".menu-datetime"), page.locator(".calendar-app-icon")],
      maxDiffPixelRatio: 0.005,
    })
  })
})

test.describe("Visual Regression — Mobile", () => {
  test.skip(({ isMobile }) => !isMobile, "Mobile visual suite")

  test.beforeEach(async ({ page }) => {
    await prepareDeterministicSnapshotState(page)
  })

  test("mobile About Adrian matches visual baseline", async ({ page }) => {
    await page.goto("/")
    await expect(
      page.getByRole("heading", { name: "About Adrian" }),
    ).toBeVisible()
    await expect(page).toHaveScreenshot("about-mobile.png", {
      animations: "disabled",
      mask: [page.locator(".menu-datetime")],
      maxDiffPixelRatio: 0.005,
    })
  })

  test("mobile Projects matches visual baseline", async ({ page }) => {
    await page.goto("/?app=projects&project=guppty")
    await expect(
      page.getByRole("region", { name: "Guppty technical overview" }),
    ).toBeVisible()
    await expect(page).toHaveScreenshot("projects-mobile.png", {
      animations: "disabled",
      mask: [page.locator(".menu-datetime")],
      maxDiffPixelRatio: 0.005,
    })
  })
})
