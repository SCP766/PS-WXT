import { expect, test } from "./fixtures";

const CLUE_FILE = "src/features/shady-hints/clues.json";

test("a new install lists the built-in clues", async ({ extension }) => {
  const page = await extension.open("options.html#/shady-hints");
  await expect(page.locator("tbody tr")).toHaveCount(119);
  expect(await extension.stored()).toEqual({});
});

test("importing the clue file twice keeps one of each", async ({ extension }) => {
  const page = await extension.open("options.html#/shady-hints");
  for (let i = 0; i < 2; i++) {
    const done = page.waitForEvent("dialog").then((dialog) => {
      expect(dialog.message()).toContain("imported successfully");
      return dialog.accept();
    });
    await page.setInputFiles("#import-file-input", CLUE_FILE);
    await done;
  }
  await expect(page.locator("tbody tr")).toHaveCount(119);
  expect((await extension.stored()).clue_answers).toHaveLength(119);
});

for (const { feature, url, shows } of [
  {
    feature: "Shady Hints",
    url: "https://www.jailstruggle.com/buydrugs.php?page=1",
    shows: "text=Chain",
  },
  {
    feature: "PMC Calc",
    url: "https://prisonstruggle.com/inventory.php",
    shows: "text=Point per Awake:",
  },
  {
    feature: "Enemy Sorting",
    url: "https://prisonstruggle.com/peeps.php?action=enemies",
    shows: "text=Hide Non-Attackable",
  },
]) {
  test(`the popup turns ${feature} on and off in an open tab`, async ({
    context,
    extension,
  }) => {
    const game = await context.newPage();
    await game.goto(url);
    const before = await game.innerHTML("body");
    const popup = await extension.open("popup.html");
    const toggle = popup.getByLabel(feature, { exact: true });

    await toggle.check();
    await expect(game.locator(shows)).toBeVisible();
    await toggle.uncheck();
    await expect
      .poll(async () =>
        (await game.innerHTML("body")).replace(/ (style|title)=""/g, ""),
      )
      .toBe(before);
  });
}

test("PMC Calc uses the rate from the settings page", async ({
  context,
  extension,
}) => {
  const settings = await extension.open("options.html#/pmc-calc");
  await settings.fill('input[name="pointPerAwake"]', "20");
  await settings.getByRole("button", { name: "Save" }).click();
  await expect(settings.getByText("Saved!")).toBeVisible();

  await extension.store({ pmcCalcEnabled: true });
  const game = await context.newPage();
  await game.goto("https://prisonstruggle.com/inventory.php");
  await game.selectOption(".pmc-sell-select", "2");
  await expect(game.locator("#pmc-total-points")).toHaveText("600");
});

test("Enemy Sorting sorts by level", async ({ context, extension }) => {
  await extension.store({ enemySorting: true });
  const game = await context.newPage();
  await game.goto("https://prisonstruggle.com/peeps.php");
  await expect(game.getByText("Hide Non-Attackable")).toBeVisible();
  await game.getByText("Level").click();
  await expect(game.locator("td:first-child")).toHaveText(["Abe", "Bob", "Cat"]);
});

test("the crosshair is easy to hit, without making the rows taller", async ({
  context,
  extension,
}) => {
  const game = await context.newPage();
  await game.goto("https://prisonstruggle.com/peeps.php");
  const row = game.getByRole("row", { name: "Cat" });
  const heightBefore = (await row.boundingBox())?.height;

  await extension.store({ enemySorting: true });
  const target = await row
    .getByRole("button", { name: "Favourite" })
    .boundingBox();
  expect(target?.width).toBeGreaterThanOrEqual(24);
  expect(target?.height).toBeGreaterThanOrEqual(24);
  expect((await row.boundingBox())?.height).toBe(heightBefore);
});

test("a favourite enemy stays on top after a reload and when sorting", async ({
  context,
  extension,
}) => {
  await extension.store({ enemySorting: true });
  const game = await context.newPage();
  await game.goto("https://prisonstruggle.com/peeps.php");
  const names = game.locator("td:first-child");

  await game
    .getByRole("row", { name: "Cat" })
    .getByRole("button", { name: "Favourite" })
    .click();
  await expect(names).toHaveText(["Cat", "Bob", "Abe"]);

  await game.reload();
  await expect(names).toHaveText(["Cat", "Bob", "Abe"]);
  await game.getByText("Level").click();
  await expect(names).toHaveText(["Cat", "Abe", "Bob"]);
});

test("retired features stay in the popup, locked off", async ({ extension }) => {
  // Left on by a player who used them before.
  await extension.store({ bossQuickTravel: true, bossfightQuickInvite: true });
  const popup = await extension.open("popup.html");
  for (const feature of ["Boss Quick Travel", "Bossfight Invite Manager"]) {
    const toggle = popup.getByLabel(feature, { exact: true });
    await expect(toggle).toBeVisible();
    await expect(toggle).toBeDisabled();
    await expect(toggle).not.toBeChecked();
    await expect(toggle).toHaveAccessibleDescription(/built into the game/);
  }
  expect(await extension.gamePages()).not.toContainEqual(
    expect.stringContaining("boss.php"),
  );
});

test("saved players keep their ID, and a saved name can't run code", async ({
  extension,
}) => {
  const name = (text: string): string =>
    `<span class="username">${text}<img src="x" onerror="window.pwned = 1"></span>`;
  await extension.store({
    bossfightSavedUsers: [
      { id: "11", favourite: false, html: name("Bob") },
      { id: "22", favourite: true, html: name("Abe") },
    ],
  });

  const page = await extension.open("options.html#/bossfight-quick-invite");
  await expect(page.locator("tbody tr")).toHaveText([/Abe.*22/, /Bob.*11/]);
  // Once the image has failed to load, its handler would have run.
  await expect
    .poll(() =>
      page
        .locator(".username img")
        .evaluateAll((images) =>
          images.every((image) => (image as HTMLImageElement).complete),
        ),
    )
    .toBe(true);
  expect(await page.evaluate(() => "pwned" in window)).toBe(false);
});
