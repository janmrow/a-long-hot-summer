import { expect, test } from "@playwright/test";

test("album page displays backend data and navigates to the track", async ({ page }) => {
  await page.goto("/");

  await expect(page.getByRole("heading", { level: 1, name: "A Long Hot Summer" })).toBeVisible();
  await expect(page.getByText("Masta Ace · 2004", { exact: true })).toBeVisible();
  await expect(page.getByText(/follows an underground rapper/)).toBeVisible();

  const trackLink = page.getByRole("link", { name: /Beautiful/ });
  await expect(trackLink).toBeVisible();
  await trackLink.click();

  await expect(page).toHaveURL(/\/tracks\/beautiful$/);
  await expect(page.getByRole("heading", { level: 1, name: "Beautiful" })).toBeVisible();
  await expect(page.getByText("Track 08")).toBeVisible();
  await expect(page.getByText("Original album position")).toBeVisible();
  await expect(page.getByText("4:24")).toBeVisible();

  await page.getByRole("link", { name: /Back to album/ }).click();

  await expect(page).toHaveURL("/");
  await expect(page.getByRole("heading", { level: 1, name: "A Long Hot Summer" })).toBeVisible();
});

test("track page supports direct navigation and refresh", async ({ page }) => {
  await page.goto("/tracks/beautiful");

  await expect(page.getByRole("heading", { level: 1, name: "Beautiful" })).toBeVisible();
  await expect(page.getByText("4:24")).toBeVisible();

  await page.reload();

  await expect(page.getByRole("heading", { level: 1, name: "Beautiful" })).toBeVisible();
  await expect(page.getByText("Track 08")).toBeVisible();
  await expect(page.getByRole("link", { name: /Back to album/ })).toBeVisible();
});

test("unknown track returns an API 404 and a friendly page", async ({ page }) => {
  const apiResponsePromise = page.waitForResponse((response) =>
    response.url().endsWith("/api/v1/tracks/not-a-real-track"),
  );

  await page.goto("/tracks/not-a-real-track");

  const apiResponse = await apiResponsePromise;
  expect(apiResponse.status()).toBe(404);
  await expect(page.getByRole("heading", { level: 1, name: "Track not found" })).toBeVisible();
  await expect(page.getByRole("link", { name: /Back to album/ })).toBeVisible();
});

test("album and track pages are usable on a mobile viewport", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");

  await expect(page.getByRole("heading", { level: 1, name: "A Long Hot Summer" })).toBeVisible();
  const trackLink = page.getByRole("link", { name: /Beautiful/ });
  await expect(trackLink).toBeVisible();
  await trackLink.click();

  await expect(page.getByRole("heading", { level: 1, name: "Beautiful" })).toBeVisible();
  await expect(page.getByText("4:24")).toBeVisible();

  const pageWidth = await page.evaluate(() => ({
    scroll: document.documentElement.scrollWidth,
    client: document.documentElement.clientWidth,
  }));
  expect(pageWidth.scroll).toBeLessThanOrEqual(pageWidth.client);
});

test("album page shows a recoverable error when the API request fails", async ({ page }) => {
  await page.route("**/api/v1/album", (route) => route.abort("failed"));

  await page.goto("/");

  await expect(
    page.getByRole("heading", { level: 1, name: /Couldn.t load the album/ }),
  ).toBeVisible();
  await expect(page.getByRole("button", { name: "Try again" })).toBeVisible();
});
