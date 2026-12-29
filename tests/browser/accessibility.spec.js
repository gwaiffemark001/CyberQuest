"use strict";
const {expect,test}=require("@playwright/test");
test.beforeEach(async({page})=>{await page.addInitScript(()=>localStorage.removeItem("cyberquest.professional-academy.progress.v1"));await page.goto("/");await expect(page.locator("#view-root h1")).toHaveText("Build real cybersecurity skills.");});
test("learner journey has one foundation and exactly two specialist careers",async({page})=>{
 await expect(page.locator("#academy-nav")).toContainText("Core Operator Skills");await expect(page.locator("#academy-nav")).toContainText("Penetration Tester");await expect(page.locator("#academy-nav")).toContainText("SOC Analyst");
 await expect(page.locator("#view-root")).toContainText("One foundation. Two careers.");await expect(page.locator("#view-root")).not.toContainText("Cloud Security");
 await page.locator('#academy-nav [data-view="career-choice"]').click();await expect(page.locator("#view-root")).toContainText("The replacement academy");await expect(page.locator("#view-root .career-choice-grid .path-card")).toHaveCount(2);
});
test("career paths remain locked until shared foundations pass",async({page})=>{
 await page.locator('#academy-nav [data-view="path:penetration-tester"]').click();await expect(page.locator("#view-root")).toContainText("Complete Core Operator Skills");await expect(page.locator("#view-root h1")).toContainText("Two job-role paths");
});
test("lessons unlock sequentially and the module needs practice, checkpoint and evidence",async({page})=>{
 await page.locator('#academy-nav [data-view="path:core-operator-skills"]').click();await page.locator('[data-module-open="security-foundations"]').click();
 await expect(page.locator(".lesson-heading h2")).toHaveText("Security objectives, threats, vulnerabilities and risk");
 await page.locator('[data-command="security-objectives"]').check();await page.locator('input[data-quiz="section:security-objectives"][value="0"]').check();await page.locator('[data-section-complete="security-objectives"]').click();
 await expect(page.locator(".lesson-heading h2")).toHaveText("Authorization, scope and rules of engagement");
 await page.locator('[data-command="scope-authorization"]').check();await page.locator('input[data-quiz="section:scope-authorization"][value="1"]').check();await page.locator('[data-section-complete="scope-authorization"]').click();
 await expect(page.locator(".module-checkpoint")).toBeVisible();await page.locator('input[data-quiz="module:security-foundations"][value="1"]').check();
 await page.locator('[data-evidence="security-foundations"]').fill("I recorded the lab scope and identified the required evidence boundary.");await page.locator('[data-evidence-save="security-foundations"]').click();await page.locator('[data-module-pass="security-foundations"]').click();
 await expect(page.locator(".next-module-banner h3")).toHaveText("Linux fundamentals and the Bash command line");await expect(page.locator('[data-module-open="linux-fundamentals"]')).toBeEnabled();
});
test("lesson completion persists after reload",async({page})=>{
 await page.locator('#academy-nav [data-view="path:core-operator-skills"]').click();await page.locator('[data-module-open="security-foundations"]').click();
 await page.locator('[data-command="security-objectives"]').check();await page.locator('input[data-quiz="section:security-objectives"][value="0"]').check();await page.locator('[data-section-complete="security-objectives"]').click();await page.reload();
 await page.locator('#academy-nav [data-view="path:core-operator-skills"]').click();await expect(page.locator(".module-row").first()).toContainText("1/2 lessons");
});
test("labs page labels native host, local app, containers and real Windows VMs",async({page})=>{
 await page.locator('#academy-nav [data-view="labs"]').click();await expect(page.locator("#view-root")).toContainText("Kali native terminal");
 await expect(page.locator("#view-root")).toContainText("REAL PYTHON / SQLITE APP");await expect(page.locator("#view-root")).toContainText("ISOLATED CONTAINERS");await expect(page.locator("#view-root")).toContainText("REAL WINDOWS VMS");
 await expect(page.locator("#view-root")).toContainText("Open a genuine Bash terminal");
 await expect(page.locator("#view-root input#sidecar-token")).toHaveAttribute("type","password");
 await expect(page.locator("#view-root #terminal-provider")).toBeDisabled();
});

test("Linux Command Gym exposes 122 progressive challenges and accepts a simulated command",async({page})=>{
 await page.locator('#academy-nav [data-view="command-gym"]').click();
 await expect(page.locator("#view-root h1")).toHaveText("Linux Command Gym");
 await expect(page.locator(".gym-task")).toHaveCount(122);
 await expect(page.locator("#view-root")).toContainText("safe in-memory simulator");
 await page.locator("#gym-command").fill("pwd");
 await page.locator("[data-gym-run]").click();
 await expect(page.locator(".gym-output-line").first()).toHaveText("/home/analyst");
 await expect(page.locator(".gym-attempt-note")).toContainText("Challenge completed");
 await expect(page.locator(".gym-progress")).toContainText("1 / 122");
});
