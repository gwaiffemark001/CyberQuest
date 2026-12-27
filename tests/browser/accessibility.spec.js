"use strict";

const { expect, test } = require("@playwright/test");

const axeSource = require.resolve("axe-core/axe.min.js");
const primaryViews = [
  "home", "sequence", "foundations", "careerhub", "expert", "career",
  "setup", "resources", "commandlab", "labs", "documents", "notebook", "progress"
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

test.beforeEach(async ({ page }, testInfo) => {
  if (!testInfo.title.includes("fresh learner")) {
    await page.addInitScript(() => localStorage.setItem("cyberquest.setup-wizard-dismissed.v1", "true"));
  }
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

test("a fresh learner lands on the study sequence and can enter the first lesson", async ({ page }) => {
  await expect(page.locator("#view-root h1")).toContainText("Study one step at a time.");
  await page.getByRole("button", { name: "Continue foundations →" }).click();
  await expect(page.locator(".lesson-number")).toHaveText("01");
  await expect(page.locator(".checkpoint")).toHaveCount(0);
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

test("worked code examples show their input file, script, command and expected result", async ({ page }) => {
  const progressKey = "fieldnotes.cyber-range.progress.v1";
  await page.evaluate((key) => {
    const progress = JSON.parse(localStorage.getItem(key));
    progress.courseUnits = window.COURSE_MODULES.map((module) => module.id);
    localStorage.setItem(key, JSON.stringify(progress));
  }, progressKey);
  await page.reload();
  await page.locator(".main-nav [data-nav='progress']").click();
  await page.locator('[data-view="learn"]').click();
  const expectWorkedExample = async (moduleId, filename, command, expectedOutput, inputFile, outputFile) => {
    await page.locator(`[data-course-module="${moduleId}"].course-unit-card`).click();
    const example = page.locator(".lesson-example-worked").filter({ hasText: filename }).first();
    await expect(example).toBeVisible();
    await expect(example).toContainText(command);
    await expect(example).toContainText(expectedOutput);
    if (inputFile) await expect(example).toContainText(inputFile);
    if (outputFile) await expect(example).toContainText(outputFile);
  };
  await expectWorkedExample("python-files", "summarize_events.py", "python3 summarize_events.py", '"REVIEW": 2', "training_events.csv", "lab_output/event_summary.json");
  await expectWorkedExample("linux-basics", "explore_folder.sh", "bash explore_folder.sh", "A fictional practice note.", null, "practice/notes.txt");
  await expectWorkedExample("path-linux", "set_demo_permissions.sh", "bash set_demo_permissions.sh", "-rw-r----- 640 report.txt");
  await expectWorkedExample("path-windows", "summarize_events.ps1", "powershell.exe -NoProfile -ExecutionPolicy RemoteSigned -File summarize_events.ps1", "Failed sign-ins: 3", "events.json");
});

test("lessons are presented one at a time with clear previous/next and a final checkpoint", async ({ page }) => {
  await page.locator('.main-nav [data-nav="foundations"]').click();
  const lessonCount = await page.locator(".lesson-outline-item").count();
  expect(lessonCount).toBeGreaterThan(1);
  await expect(page.locator(".course-lesson h3")).toBeVisible();
  await expect(page.locator(".checkpoint")).toHaveCount(0);

  await page.locator(".lesson-outline-item").last().click();
  await expect(page.locator(".lesson-outline-item[aria-current='step']")).toHaveCount(1);
  await expect(page.locator(".checkpoint")).toBeVisible();
});

test("Linux command practice opens the ordered beginner challenges and explains flags", async ({ page }) => {
  await page.locator('.main-nav [data-nav="commandlab"]').click();
  const simulator = page.locator(".cl-simulator-panel");
  await expect(simulator).toHaveAttribute("open", "");
  await expect(page.locator("[data-cl-select]")).toHaveCount(122);
  await page.locator('[data-cl-select="cl-05"]').click();
  await expect(page.locator(".cl-flag-notes")).toContainText("-n 3");
  await expect(page.locator(".cl-flag-notes")).toContainText("number of lines");
});


test("each lesson unlocks in order and the module checkpoint waits for practice", async ({ page }) => {
  await page.locator('.main-nav [data-nav="foundations"]').click();
  const lessonCount = await page.locator(".lesson-outline-item").count();
  expect(lessonCount).toBeGreaterThan(1);
  await expect(page.locator('.lesson-outline-item[data-course-lesson="1"]')).toBeDisabled();

  for (let index = 0; index < lessonCount; index += 1) {
    await expect(page.locator(".lesson-ready-check")).toBeVisible();
    await page.locator(".lesson-ready-check [data-lesson-mark]").click();
    if (index < lessonCount - 1) {
      const next = page.locator(`.lesson-outline-item[data-course-lesson="${index + 1}"]`);
      await expect(next).toBeEnabled();
      await next.click();
    }
  }

  await expect(page.locator(".course-practice-flow")).toBeVisible();
  const checkpoint = page.locator('[data-course-answer="computer-basics:1"]');
  await expect(checkpoint).toBeDisabled();
  await page.locator('[data-course-practice="computer-basics"]').click();
  await expect(checkpoint).toBeEnabled();
  await checkpoint.click();
  await expect(page.locator('[data-course-module="path-computer-systems"].course-unit-card')).toBeEnabled();
});

test("a related lab stays locked until the learner completes practice and passes its checkpoint", async ({ page }) => {
  const progressKey = "fieldnotes.cyber-range.progress.v1";
  await page.evaluate((key) => {
    const progress = JSON.parse(localStorage.getItem(key));
    progress.courseUnits = window.CYBERQUEST_FOUNDATIONS.slice(0, 5).map((item) => item.id);
    localStorage.setItem(key, JSON.stringify(progress));
  }, progressKey);
  await page.reload();
  await page.locator('.main-nav [data-nav="foundations"]').click();
  await page.locator('[data-course-module="networking"].course-unit-card').click();

  const lessonCount = await page.locator(".lesson-outline-item").count();
  for (let index = 0; index < lessonCount; index += 1) {
    await page.locator(".lesson-ready-check [data-lesson-mark]").click();
    if (index < lessonCount - 1) {
      await page.locator(`.lesson-outline-item[data-course-lesson="${index + 1}"]`).click();
    }
  }

  await expect(page.locator(".course-practice-flow")).toBeVisible();
  await page.locator('[data-course-practice="networking"]').click();
  await expect(page.locator(".module-lab-readiness.locked")).toBeVisible();
  await expect(page.locator(".module-lab-readiness button")).toBeDisabled();

  await page.locator('[data-course-answer="networking:1"]').click();
  const lab = page.locator(".module-lab-readiness.ready");
  await expect(lab).toContainText("Offline network fundamentals lab");
  await expect(lab.locator("button")).toBeEnabled();
  await expect(lab.locator("button")).toHaveAttribute("data-view", "range");
});

test("Linux Command Gym appears alongside the foundations, not after the Expert Track", async ({ page }) => {
  await page.locator('.main-nav [data-nav="sequence"]').click();
  const companion = page.locator(".study-sequence-companion");
  await expect(companion).toBeVisible();
  await expect(companion).toContainText("Linux Command Gym");
  await expect(companion).toContainText("122 short drills");
  await expect(companion.locator("button")).toHaveAttribute("data-view", "commandlab");
  const finalStage = page.locator(".study-sequence-step").last();
  await expect(finalStage).toContainText("Apply your skills in practical labs");
  await expect(finalStage.locator("button")).toHaveAttribute("data-view", "labs");
  await companion.locator("button").click();
  await expect(page.locator("#view-root h1")).toHaveText("Linux Command Gym");
  await expect(page.locator(".cl-simulator-panel")).toHaveAttribute("open", "");
});

test("Linux lesson examples explain command flags beside the script", async ({ page }) => {
  const progressKey = "fieldnotes.cyber-range.progress.v1";
  await page.evaluate((key) => {
    const progress = JSON.parse(localStorage.getItem(key));
    progress.courseUnits = window.COURSE_MODULES.map((module) => module.id);
    localStorage.setItem(key, JSON.stringify(progress));
  }, progressKey);
  await page.reload();
  await page.locator('.main-nav [data-nav="foundations"]').click();
  await page.locator('[data-course-module="linux-basics"]').click();
  await page.locator('[data-course-lesson="1"]').click();
  const explanations = page.locator(".lesson-example-worked .cl-flag-notes").first();
  await expect(explanations).toBeVisible();
  await expect(explanations).toContainText("-n 2");
  await expect(explanations).toContainText("number of lines");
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

test("inline Markdown links open the indexed destination inside the reader", async ({ page }) => {
  await page.locator(".main-nav [data-nav='documents']").click();
  await page.locator("[data-document-path='./REAL_WORLD_LABS.md']").click();
  const destination = page.locator(
    ".document-markdown [data-document-path='./labs/real-world/workflows/auth-incident.md']"
  );
  await expect(destination).toBeVisible();
  await destination.click();
  await expect(page.locator(".document-reader-head h2"))
    .toHaveText("labs/real-world/workflows/auth-incident.md");
  await expect(page.locator(".document-markdown")).toContainText("CQ-IR-004");
});

test("local script links navigate to their packaged resource", async ({ page }) => {
  await page.locator(".main-nav [data-nav='documents']").click();
  await page.locator(".document-list [data-document-path='./DOCUMENTATION_INDEX.md']").click();
  const script = page.locator(".document-markdown a[href$='/scripts/verify-recipient-machine.sh']");
  await expect(script).toBeVisible();
  await script.click();
  await expect(page).toHaveURL(/\/scripts\/verify-recipient-machine\.sh$/);
  await expect(page.locator("body")).toContainText("set -Eeuo pipefail");
});

test("every indexed guide opens in the in-app reader", async ({ page }) => {
  test.setTimeout(120_000);
  await page.locator(".main-nav [data-nav='documents']").click();
  const documentButtons = page.locator(".document-list button");
  await expect.poll(() => documentButtons.count()).toBeGreaterThanOrEqual(60);
  const documentCount = await documentButtons.count();
  expect(documentCount).toBeGreaterThanOrEqual(60);
  for (let index = 0; index < documentCount; index += 1) {
    const button = documentButtons.nth(index);
    await button.click();
    await expect(button).toHaveAttribute("aria-current", "page");
    await expect(page.locator(".document-markdown")).toBeVisible();
  }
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
