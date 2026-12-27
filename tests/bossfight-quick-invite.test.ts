import { expect, test, vi } from "vitest";
import { fakeBrowser } from "wxt/testing/fake-browser";
import type { SavedUser } from "@/src/types/saved-user";
import { query, settle, toggle } from "./helpers";

const PAGE = `
  <button type="button" id="game-button">Attack</button>
  <form><p>Invite a player</p>
    <input id="theirid" /><span id="usernameContainer"></span>
    <button type="submit" id="invitebutton">Invite</button>
  </form>`;

const user = (id: string, favourite = false): SavedUser => ({
  id,
  favourite,
  html: `<span class="username">Player ${id}</span>`,
});

const savedIds = async (): Promise<string[]> => {
  const { bossfightSavedUsers } = await fakeBrowser.storage.local.get(
    "bossfightSavedUsers",
  );
  return ((bossfightSavedUsers ?? []) as SavedUser[]).map((u) => u.id);
};

async function start(users: SavedUser[]): Promise<void> {
  document.body.innerHTML = PAGE;
  await fakeBrowser.storage.local.set({
    bossfightQuickInvite: true,
    bossfightSavedUsers: users,
  });
  const { setup } = await import(
    "@/src/features/bossfight-quick-invite/content-scripts/bossfight-quick-invite"
  );
  await setup();
  await settle();
}

const listedIds = (): (string | undefined)[] =>
  [...document.querySelectorAll<HTMLElement>("[data-invite]")].map(
    (el) => el.dataset.invite,
  );

test("lists favourites first, and removing a row removes that player", async () => {
  await start([user("1"), user("2", true), user("3")]);
  expect(listedIds()).toEqual(["2", "1", "3"]);

  document.querySelectorAll<HTMLElement>("[data-remove]")[0]?.click();
  await settle();
  expect(await savedIds()).toEqual(["1", "3"]);
  expect(listedIds()).toEqual(["1", "3"]);
});

test("turning it off keeps the game's own buttons", async () => {
  await start([]);
  await toggle("bossfightQuickInvite", false);

  expect(document.querySelector("#game-button")).not.toBeNull();
  expect(document.querySelector("#savedUsersContainer")).toBeNull();
  expect(document.body.textContent).not.toContain("Save & Invite");
});

test("Save & Invite stores the player before the invite can leave the page", async () => {
  await start([]);
  query("#usernameContainer").innerHTML =
    '<span class="username">Player 45</span>';
  query<HTMLInputElement>("#theirid").value = "45";

  // Real extension storage is another process away; the fake is instant.
  const { local } = fakeBrowser.storage;
  const set = local.set.bind(local);
  let saved = false;
  vi.spyOn(local, "set").mockImplementation(async (items) => {
    await settle();
    await set(items);
    saved = true;
  });

  let savedAtInvite: boolean | undefined;
  query("#invitebutton").addEventListener("click", (event) => {
    event.preventDefault();
    savedAtInvite = saved;
  });
  [...document.querySelectorAll("button")]
    .find((b) => b.textContent === "Save & Invite")
    ?.click();

  await vi.waitFor(() => expect(savedAtInvite).toBeDefined(), 3000);
  expect(savedAtInvite).toBe(true);
  expect(await savedIds()).toEqual(["45"]);
});

test("saved names can't run code on the page", async () => {
  await start([
    {
      ...user("1"),
      html: '<span class="username" style="color: red" onclick="x()">Bob<img src="/star.png" onerror="x()"><script>x()</script></span>',
    },
  ]);

  const container = query("#savedUsersContainer");
  expect(container.innerHTML).not.toMatch(/onerror|onclick|<script/);
  expect(query(".username").textContent).toBe("Bob");
  expect(query(".username").style.color).toBe("red");
});

test("relative images in a saved name point at the game", async () => {
  const { sanitizeUserHtml } = await import(
    "@/src/features/bossfight-quick-invite/utility/sanitize_user_html"
  );
  expect(sanitizeUserHtml('<img src="/images/star.png">')).toContain(
    'src="https://prisonstruggle.com/images/star.png"',
  );
  expect(sanitizeUserHtml('<img src="images/star.png">')).toContain(
    'src="https://prisonstruggle.com/images/star.png"',
  );
});
