import { act } from "react";
import { createRoot } from "react-dom/client";
import { expect, test, vi } from "vitest";
import { fakeBrowser } from "wxt/testing/fake-browser";
import { query, settle } from "./helpers";

vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);

const sanitize = async (html: string): Promise<string> => {
  const { sanitizeUserHtml } = await import(
    "@/src/features/bossfight-quick-invite/utility/sanitize_user_html"
  );
  return sanitizeUserHtml(html);
};

test("lists every saved player with their ID, favourites first", async () => {
  const user = (id: string, favourite: boolean) => ({
    id,
    favourite,
    html: `<span class="username">Player</span>`,
  });
  const bossfightSavedUsers = [user("11", false), user("22", true), user("33", false)];
  await fakeBrowser.storage.local.set({ bossfightSavedUsers });
  const { BossfightQuickInviteSettingsPage } = await import(
    "@/src/features/bossfight-quick-invite/pages/bossfight-quick-invite-settings"
  );
  const host = document.body.appendChild(document.createElement("div"));
  await act(async () => {
    createRoot(host).render(<BossfightQuickInviteSettingsPage />);
    await settle();
  });

  const ids = [...document.querySelectorAll("tbody tr")].map(
    (row) => row.querySelectorAll("td")[1]?.textContent,
  );
  expect(ids).toEqual(["22", "11", "33"]);
  // Looking at the list must not change what's saved.
  expect(await fakeBrowser.storage.local.get("bossfightSavedUsers")).toEqual({
    bossfightSavedUsers,
  });
});

test("saved names can't run code on the page", async () => {
  document.body.innerHTML = await sanitize(
    '<span class="username" style="color: red" onclick="x()">Bob<img src="/star.png" onerror="x()"><script>x()</script></span>',
  );
  expect(document.body.innerHTML).not.toMatch(/onerror|onclick|<script/);
  expect(query(".username").textContent).toBe("Bob");
  expect(query(".username").style.color).toBe("red");
});

test("relative images in a saved name point at the game", async () => {
  const star = 'src="https://prisonstruggle.com/images/star.png"';
  expect(await sanitize('<img src="/images/star.png">')).toContain(star);
  expect(await sanitize('<img src="images/star.png">')).toContain(star);
});
