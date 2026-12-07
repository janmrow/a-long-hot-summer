import { expect, test } from "@playwright/test";

test("album page shows a loading state until the API responds", async ({ page }) => {
  let releaseApi!: () => void;
  const apiReleased = new Promise<void>((resolve) => {
    releaseApi = resolve;
  });
  await page.route("**/api/v1/album", async (route) => {
    await apiReleased;
    await route.continue();
  });

  await page.goto("/");

  await expect(page.getByRole("status")).toHaveText("Loading the album…");
  await expect(page.getByRole("button", { name: "Try again" })).toHaveCount(0);

  releaseApi();

  await expect(page.getByRole("heading", { level: 1, name: "A Long Hot Summer" })).toBeVisible();
});

test("album page recovers when the user retries after a failed request", async ({ page }) => {
  let requestCount = 0;
  await page.route("**/api/v1/album", async (route) => {
    requestCount += 1;
    if (requestCount === 1) {
      await route.abort("failed");
      return;
    }
    await route.continue();
  });

  await page.goto("/");

  await expect(
    page.getByRole("heading", { level: 1, name: /Couldn.t load the album/ }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Try again" }).click();

  await expect(page.getByRole("heading", { level: 1, name: "A Long Hot Summer" })).toBeVisible();
  await expect(page.getByRole("link", { name: /Beautiful/ })).toBeVisible();
  expect(requestCount).toBeGreaterThanOrEqual(2);
});

test("track page recovers when the user retries after a failed request", async ({ page }) => {
  let requestCount = 0;
  await page.route("**/api/v1/tracks/beautiful", async (route) => {
    requestCount += 1;
    if (requestCount === 1) {
      await route.abort("failed");
      return;
    }
    await route.continue();
  });

  await page.goto("/tracks/beautiful");

  await expect(
    page.getByRole("heading", { level: 1, name: /Couldn.t load this track/ }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Try again" }).click();

  await expect(page.getByRole("heading", { level: 1, name: "Beautiful" })).toBeVisible();
  await expect(page.getByText("4:24")).toBeVisible();
  expect(requestCount).toBeGreaterThanOrEqual(2);
});
