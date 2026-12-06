import { expect, test } from "@playwright/test";

test("supports keyboard entry, project navigation and contact", async ({ page, browserName }) => {
  await page.goto("/");
  await expect(page.getByText("Yazılım Mühendisi", { exact: true })).toBeVisible();
  await expect(page).toHaveTitle("Melih Küçük | Yazılım Mühendisi");
  await page.keyboard.press(browserName === "webkit" ? "Alt+Tab" : "Tab");
  await expect(page.getByRole("link", { name: "Ana içeriğe geç" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("main")).toBeFocused();
  await page.getByRole("link", { name: "Projeleri incele" }).click();
  await expect(page).toHaveURL(/#projeler$/);
  await page.getByRole("link", { name: /Otreka/ }).click();
  await expect(page).toHaveURL(/\/projeler\/otreka\/$/);
  await expect(page.getByRole("heading", { name: "Kişisel katkım" })).toBeVisible();
  await page.getByRole("link", { name: "İletişime geç" }).click();
  await expect(page.getByRole("link", { name: "kucuk.melih@outlook.com" })).toHaveAttribute("href", "mailto:kucuk.melih@outlook.com");
});

test("keeps the demo out of indexing and serves a real 404", async ({ page }) => {
  const home = await page.goto("/");
  expect(home?.headers()["x-robots-tag"]).toBe("noindex, nofollow");
  expect(home?.headers()["content-security-policy"]).toContain("form-action 'none'");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "noindex, nofollow");
  const missing = await page.goto("/bulunmayan-sayfa/");
  expect(missing?.status()).toBe(404);
  await page.getByRole("link", { name: "Ana sayfaya dön" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Melih Küçük.");
});

test("loads all case studies and keeps long titles inside the viewport", async ({ page }) => {
  await page.goto("/");
  for (const slug of ["otreka","anchovision","lgs-smart-learning-ai","fikra-uretici","mau-teknofest"]) {
    await page.locator(`main a[href="/projeler/${slug}/"]`).click();
    await expect(page.getByRole("heading", { name: "Teknik yaklaşım" })).toBeVisible();
    const fits = await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
    expect(fits).toBe(true);
    await page.getByRole("link", { name: "Tüm projeler" }).click();
  }
});

test("visual baseline for the landing composition", async ({ page, browserName }, info) => {
  test.skip(browserName !== "chromium" && info.project.name !== "mobile", "Desktop and mobile reference images");
  await page.goto("/");
  await expect(page).toHaveScreenshot("landing.png", { animations: "disabled", scale: "css" });
});

test("keeps legacy section links from the previous portfolio", async ({ page }) => {
  for (const fragment of ["Home", "About", "Projects", "Resume", "Contact"]) {
    await page.goto(`/#${fragment}`);
    await expect(page.locator(`#${fragment}`)).toBeInViewport();
  }
});

test("downloads the public CV from the experience section", async ({ page, request }) => {
  await page.goto("/#deneyim");
  const cv = page.getByRole("link", { name: "CV’yi indir (PDF)" });
  const response = await request.get("/CV_Melih_KUCUK.pdf");
  expect(response.ok()).toBe(true);
  expect(response.headers()["content-type"]).toContain("application/pdf");
  expect((await response.body()).subarray(0, 5).toString()).toBe("%PDF-");
  const [download] = await Promise.all([page.waitForEvent("download"), cv.click()]);
  expect(download.suggestedFilename()).toBe("CV_Melih_KUCUK.pdf");
});
