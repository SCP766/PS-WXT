import { expect, test } from "vitest";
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
