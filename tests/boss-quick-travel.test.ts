import { beforeEach, expect, test, vi } from "vitest";
import { fakeBrowser } from "wxt/testing/fake-browser";
import { query, settle, toggle } from "./helpers";

const page = (title: string): string => `
  <a id="other" href="javascript:void(0);">Game menu</a>
  <table><tbody><tr>
    <td class="bossCellText">${title}</td>
    <td>You are not currently in this city. Take the <a id="bus" href="bus.php">Police Bus</a></td>
  </tr></tbody></table>`;

const fetchMock = vi.fn((_url: string | URL, _init?: RequestInit) => new Promise<Response>(() => {}));

beforeEach(() => {
  fetchMock.mockClear();
  vi.stubGlobal("fetch", fetchMock);
});

async function start(title: string): Promise<void> {
  document.body.innerHTML = page(title);
  await fakeBrowser.storage.local.set({ bossQuickTravel: true });
  const { setup } = await import(
    "@/src/features/boss-quick-travel/content-scripts/boss-quick-travel"
  );
  await setup();
  await settle();
}

test("travels on the site the player is on, not always prisonstruggle.com", async () => {
  await start("The Warden in Utah");
  query("#bus").click();

  expect(fetchMock).toHaveBeenCalledOnce();
  expect(String(fetchMock.mock.calls[0]?.[0])).toBe(
    "https://jailstruggle.com/bus.php",
  );
  expect(String(fetchMock.mock.calls[0]?.[1]?.body)).toContain("go=5");
});

test.each(["The Villain in Utah", "Man in Black in Utah"])(
  "finds the prison when the boss's own name contains 'in': %s",
  async (title) => {
    await start(title);
    query("#bus").click();
    expect(fetchMock).toHaveBeenCalledOnce();
  },
);

test("turning it off restores the bus link and leaves the game's links alone", async () => {
  await start("The Warden in Utah");
  await toggle("bossQuickTravel", false);

  expect(query("#other").getAttribute("href")).toBe("javascript:void(0);");
  expect(query("#bus").getAttribute("href")).toBe("bus.php");

  const bus = query("#bus");
  bus.addEventListener("click", (event) => event.preventDefault());
  bus.click();
  expect(fetchMock).not.toHaveBeenCalled();
});
