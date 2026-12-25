"use strict";

const { expect, test } = require("@playwright/test");

const axeSource = require.resolve("axe-core/axe.min.js");
const primaryViews = [
  "home", "sequence", "foundations", "careerhub", "expert", "career",
  "setup", "resources", "labs", "documents", "notebook", "progress"
];

async function expectAccessible(page, label) {
  if (!(await page.evaluate(() => Boolean(window.axe)))) {
    await page.addScriptTag({ path: axeSource });
  }
  const results = await page.evaluate(async () => window.axe.run(document, {
    runOnly: {
      type: "tag",
      values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"]
    }
  }));
  expect(results.violations, `${label}: ${JSON.stringify(results.violations.map(({ id, impact, description, nodes }) => ({
    id, impact, description, nodes: nodes.map(({ target, failureSummary }) => ({ target, failureSummary }))
  })), null, 2)}`).toEqual([]);
}

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("cyberquest.setup-wizard-dismissed.v1", "true"));
  await page.goto("/");
  await expect(page.locator("#view-root")).toBeVisible();
});

for (const view of primaryViews) {
  test(`accessible ${view} view`, async ({ page }) => {
    test.setTimeout(60000);
    await page.locator(`.main-nav [data-nav="${view}"]`).click();
    await expect(page.locator("#view-root h1").first()).toBeVisible();
    await expectAccessible(page, view);
  });
}

test("all first-run wizard steps are keyboard operable and accessible", async ({ page }) => {
  test.setTimeout(60000);
  await page.locator('[data-nav="setup"]').click();
  for (let step = 1; step <= 5; step += 1) {
    await expect(page.locator("#setup-wizard-progress")).toHaveAttribute("value", String(step));
    await expectAccessible(page, `setup step ${step}`);
    if (step < 5) {
      const next = page.locator("[data-setup-next]");
      await next.focus();
      await page.keyboard.press("Enter");
    }
  }
});

test("skip link and navigation work with keyboard only", async ({ page }) => {
  await page.keyboard.press("Tab");
  await expect(page.locator(":focus")).toHaveText("Skip to main content");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/#main-content$/);
  await expect.poll(() => page.evaluate(() => document.activeElement?.id)).toBe("main-content");

  for (let count = 0; count < 40; count += 1) {
    const found = await page.evaluate(() => document.activeElement?.matches(".main-nav [data-nav='sequence']"));
    if (found) break;
    await page.keyboard.press("Shift+Tab");
  }
  await expect(page.locator(":focus")).toHaveAttribute("data-nav", "sequence");
  await page.keyboard.press("Enter");
  await expect(page.locator("#view-root h1")).toContainText("Study one step at a time.");
});

test("analyst terminal selection survives connection validation", async ({ page }) => {
  await page.locator(".main-nav [data-nav='labs']").click();
  await page.getByRole("button", { name: /Open terminal/ }).click();
  const provider = page.locator("#terminal-provider");
  await provider.selectOption("office-network");

  await page.locator('[data-shell-action="connect"]').click();

  await expect(provider).toHaveValue("office-network");
  await expect(page.locator("#isolated-terminal-status")).toContainText("private launch token");
});

test("primary views render without uncaught browser errors", async ({ page }) => {
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  for (const view of primaryViews) {
    await page.locator(`.main-nav [data-nav="${view}"]`).click();
    await expect(page.locator("#view-root h1").first()).toBeVisible();
  }
  expect(errors).toEqual([]);
});

test("laptop viewport keeps navigation reachable and avoids horizontal overflow", async ({ page }) => {
  await page.setViewportSize({ width: 960, height: 620 });
  const navigation = page.locator(".main-nav");
  await expect(navigation).toHaveCSS("overflow-y", "auto");
  const dimensions = await navigation.evaluate((element) => ({
    clientHeight: element.clientHeight,
    scrollHeight: element.scrollHeight
  }));
  expect(dimensions.scrollHeight).toBeGreaterThan(dimensions.clientHeight);
  for (const view of primaryViews) {
    await navigation.locator(`[data-nav="${view}"]`).click();
    await expect(page.locator("#view-root h1").first()).toBeVisible();
    const { scrollWidth, viewportWidth } = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      viewportWidth: window.innerWidth
    }));
    expect(scrollWidth, `${view} view should fit the 960px laptop viewport`).toBeLessThanOrEqual(viewportWidth);
  }
});

test("stale-cache refresh preserves learner progress and unrelated caches", async ({ page }) => {
  const progressKey = "fieldnotes.cyber-range.progress.v1";
  await page.evaluate(async () => {
    if ("serviceWorker" in navigator) await navigator.serviceWorker.ready;
  });
  await page.evaluate(async (key) => {
    const savedProgress = JSON.parse(localStorage.getItem(key));
    savedProgress.notes = "Keep this learner progress.";
    localStorage.setItem(key, JSON.stringify(savedProgress));

    const staleCache = await caches.open("cyberquest-offline-academy-v5");
    await staleCache.put(
      new Request(new URL("./", location.href)),
      new Response("<h1>CyberQuest v5.0</h1>", { headers: { "Content-Type": "text/html" } })
    );
    const unrelatedCache = await caches.open("unrelated-application-cache");
    await unrelatedCache.put(
      new Request(new URL("./unrelated.txt", location.href)),
      new Response("leave this cache alone")
    );
  }, progressKey);

  await page.goto("/refresh-cache.html");
  await page.getByRole("button", { name: "Refresh application files" }).click();
  await expect(page.locator(".sidebar-foot")).toContainText("v6.0");
  await expect.poll(() => page.evaluate((key) => JSON.parse(localStorage.getItem(key)).notes, progressKey))
    .toBe("Keep this learner progress.");
  await expect.poll(() => page.evaluate(async () => {
    const names = await caches.keys();
    return {
      stale: names.some((name) =>
        name.startsWith("cyberquest-offline-academy-v5") ||
        name.startsWith("fieldnotes-cyber-range-")
      ),
      unrelated: names.includes("unrelated-application-cache")
    };
  })).toEqual({ stale: false, unrelated: true });
});

test("desktop origin reaches the authenticated packaged-sidecar API", async ({ page }) => {
  const sidecarBrowserErrors = [];
  page.on("requestfailed", (request) => {
    if (request.url().includes(":8876/")) {
      sidecarBrowserErrors.push(`${request.url()}: ${request.failure()?.errorText}`);
    }
  });
  page.on("console", (message) => {
    if (message.type() === "error") sidecarBrowserErrors.push(message.text());
  });
  await page.addInitScript(() => {
    window.__TAURI__ = {
      core: {
        invoke: async (command) => {
          if (command !== "desktop_sidecar_info") throw new Error("Unexpected native command.");
          return {
            address: "http://127.0.0.1:8876",
            token: "playwright-only-test-token"
          };
        }
      }
    };
  });
  await page.goto("http://tauri.localhost:8880/");
  await expect.poll(() => page.evaluate(() => window.CYBERQUEST_DESKTOP_RUNTIME?.ready)).toBe(true);
  await page.locator(".main-nav [data-nav='setup']").click();
  for (let step = 0; step < 2; step += 1) {
    await page.locator("[data-setup-next]").click();
  }
  await expect(page.locator("#setup-step-heading")).toContainText("Check Linux sidecar");
  await page.locator("[data-diagnostics-check]").click();
  await expect(page.locator("#view-root"), JSON.stringify(sidecarBrowserErrors))
    .toContainText("Local capability snapshot only", { timeout: 15000 });
});
