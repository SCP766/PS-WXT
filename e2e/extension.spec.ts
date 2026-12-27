import { expect, test } from "./fixtures";

const CLUE_FILE = "src/features/shady-hints/clues.json";
const BOSS_PAGE = "https://jailstruggle.com/boss.php";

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
  {
    feature: "Bossfight Invite Manager",
    url: BOSS_PAGE,
    shows: "text=Save & Invite",
  },
  {
    feature: "Boss Quick Travel",
    url: BOSS_PAGE,
    shows: "#bus[title*=Utah]",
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

test("Boss Quick Travel stays on the player's site", async ({
  context,
  extension,
  posts,
}) => {
  await extension.store({ bossQuickTravel: true });
  const game = await context.newPage();
  await game.goto(BOSS_PAGE);
  await expect(game.locator("#bus")).toHaveAttribute("title", /Utah/);
  await game.click("#bus");
  await expect
    .poll(() => posts)
    .toEqual(["jailstruggle.com/bus.php go=5&csrf_token=t0k"]);
});

test("Save & Invite saves a clean name before the page changes", async ({
  context,
  extension,
  posts,
}) => {
  await extension.store({ bossfightQuickInvite: true });
  const game = await context.newPage();
  await game.goto(BOSS_PAGE);
  await game.fill("#theirid", "45");
  await game.getByText("Save & Invite").click();
  await game.waitForURL("**/invited.php");

  expect(posts).toEqual(["jailstruggle.com/invited.php theirid=45"]);
  expect((await extension.stored()).bossfightSavedUsers).toEqual([
    {
      id: "45",
      favourite: false,
      html: '<span class="username" style="color: red">Player 45<img src="https://jailstruggle.com/star.png"></span>',
    },
  ]);
});

test("favourites come first, and a saved name can't run code", async ({
  context,
  extension,
}) => {
  const name = (text: string): string =>
    `<span class="username">${text}<img src="x" onerror="window.pwned = 1"></span>`;
  await extension.store({
    bossfightQuickInvite: true,
    bossfightSavedUsers: [
      { id: "1", favourite: false, html: name("Bob") },
      { id: "2", favourite: true, html: name("Abe") },
    ],
  });

  const game = await context.newPage();
  await game.goto(BOSS_PAGE);
  await expect(game.locator("#savedUsersContainer .username")).toHaveText([
    "Abe",
    "Bob",
  ]);
  const settings = await extension.open("options.html#/bossfight-quick-invite");
  await expect(settings.locator(".username")).toHaveText(["Bob", "Abe"]);

  for (const page of [game, settings]) {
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
  }
});
