import { expect, test, vi } from "vitest";
import { fakeBrowser } from "wxt/testing/fake-browser";
import { query, settle, toggle } from "./helpers";

const PAGE = `
  <table id="other"><tbody><tr><th><a href="help.php">Help ↑</a></th></tr></tbody></table>
  <table class="cleanTable"><tbody>
    <tr><th><a href="?sort=name">Name</a></th><th>Level</th><th>Action</th></tr>
    <tr><td>Bob</td><td>30</td><td><a class="notcool" href="attack.php?id=1">Attack</a></td></tr>
    <tr><td>Abe</td><td>5</td><td><a href="attack.php?id=2">Attack</a></td></tr>
    <tr><td>Cat</td><td>100</td><td><a href="attack.php?id=3">Attack</a></td></tr>
  </tbody></table>`;

const names = (): (string | null | undefined)[] =>
  [...document.querySelectorAll(".cleanTable tr")]
    .slice(1)
    .map((row) => row.querySelector("td")?.textContent);

const levelHeader = (): HTMLElement =>
  query(".cleanTable tr:first-child th:nth-child(2)");

async function start(): Promise<void> {
  document.body.innerHTML = PAGE;
  await fakeBrowser.storage.local.set({ enemySorting: true });
  const { setup } = await import(
    "@/src/features/enemy-sorting/content-scripts/enemy-sorting"
  );
  await setup();
  await settle();
}

test("sorts by number, and reverses on the second click", async () => {
  await start();
  levelHeader().click();
  expect(names()).toEqual(["Abe", "Bob", "Cat"]);
  levelHeader().click();
  expect(names()).toEqual(["Cat", "Bob", "Abe"]);
});

test("still sorts correctly after being turned off and on again", async () => {
  await start();
  await toggle("enemySorting", false);
  await toggle("enemySorting", true);
  levelHeader().click();
  expect(names()).toEqual(["Abe", "Bob", "Cat"]);
});

test("turning it off stops sorting and brings hidden rows back", async () => {
  await start();
  query(".enemy-sorting-toggle-btn").click();
  const bob = query<HTMLTableRowElement>(".cleanTable tr:nth-child(2)");
  expect(bob.style.display).toBe("none");

  await toggle("enemySorting", false);
  expect(bob.style.display).toBe("");
  levelHeader().click();
  expect(names()).toEqual(["Bob", "Abe", "Cat"]);
});

test("keeps links inside headers, and leaves other tables alone", async () => {
  await start();
  levelHeader().click();
  await toggle("enemySorting", false);

  expect(query(".cleanTable th").innerHTML).toBe('<a href="?sort=name">Name</a>');
  expect(query("#other th").innerHTML).toBe('<a href="help.php">Help ↑</a>');
});

const marker = (name: string): HTMLButtonElement => {
  const row = [...document.querySelectorAll(".cleanTable tr")].find(
    (r) => r.querySelector("td")?.textContent === name,
  );
  const button = row?.querySelector<HTMLButtonElement>(".enemy-favourite-btn");
  if (!button) throw new Error(`No marker for ${name}`);
  return button;
};

const clickMarker = async (name: string): Promise<void> => {
  marker(name).click();
  await settle();
};

test("favourites stay on top whichever way the list is sorted", async () => {
  await start();
  await clickMarker("Cat");
  expect(names()).toEqual(["Cat", "Bob", "Abe"]);
  expect(marker("Cat").getAttribute("aria-pressed")).toBe("true");

  levelHeader().click();
  expect(names()).toEqual(["Cat", "Abe", "Bob"]);
  levelHeader().click();
  expect(names()).toEqual(["Cat", "Bob", "Abe"]);
});

test("several favourites are sorted among themselves", async () => {
  await start();
  await clickMarker("Cat");
  await clickMarker("Bob");
  levelHeader().click();
  expect(names()).toEqual(["Bob", "Cat", "Abe"]);
});

test("unmarking a favourite puts the player back in their place", async () => {
  await start();
  levelHeader().click();
  await clickMarker("Cat");
  await clickMarker("Cat");
  expect(names()).toEqual(["Abe", "Bob", "Cat"]);
  const stored = await fakeBrowser.storage.local.get("favouriteEnemies");
  expect(stored.favouriteEnemies).toEqual([]);
});

test("saved favourites are on top when the page loads", async () => {
  await fakeBrowser.storage.local.set({ favouriteEnemies: ["2"] });
  await start();
  expect(names()).toEqual(["Abe", "Bob", "Cat"]);
});

test("turning it off removes the markers and restores the game's order", async () => {
  await start();
  await clickMarker("Cat");
  await toggle("enemySorting", false);
  expect(document.querySelector(".enemy-favourite-btn")).toBeNull();
  expect(names()).toEqual(["Bob", "Abe", "Cat"]);
});

test.each([
  ['<a href="attack.php?id=9">x</a><a href="profiles.php?id=45">Bob</a>', "45"],
  ['<a href="/attack.php?token=ab1&target=77">x</a>', "77"],
  ['<a href="mail.php?id=3">x</a>', undefined],
])("reads the player's ID from %s", async (html, expected) => {
  const { playerId } = await import(
    "@/src/features/enemy-sorting/utility/player_id"
  );
  document.body.innerHTML = `<table><tr><td>${html}</td></tr></table>`;
  expect(playerId(query<HTMLTableRowElement>("tr"))).toBe(expected);
});

test("every player gets a marker in Firefox, which can't loop over a URL's parameters", async () => {
  // What a Firefox content script gets back: an object it isn't allowed to loop.
  vi.spyOn(URLSearchParams.prototype, "values").mockReturnValue(
    {} as ReturnType<URLSearchParams["values"]>,
  );
  await start();
  expect(document.querySelectorAll(".enemy-favourite-btn")).toHaveLength(3);
});
