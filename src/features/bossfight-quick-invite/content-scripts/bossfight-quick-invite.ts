import { storage } from "@/src/utility/storage";
import { bossfightStorage } from "../utility/bossfight_storage";
import { BOSSFIGHT_QUICK_INVITE_STORAGE_KEY } from "../constants";
import { SavedUser } from "@/src/types/saved-user";
import { sanitizeUserHtml } from "../utility/sanitize_user_html";

function getElements(): {
  inputField: HTMLInputElement;
  inviteBtn: HTMLButtonElement;
  inviteParagraph: HTMLElement;
} | null {
  const inputField = document.getElementById("theirid") as HTMLInputElement;
  const inviteBtn = document.getElementById(
    "invitebutton",
  ) as HTMLButtonElement;
  const inviteForm = inviteBtn?.closest("form");
  const inviteParagraph = inviteForm?.querySelector("p") as HTMLElement;

  if (!inputField || !inviteBtn || !inviteParagraph) return null;
  return { inputField, inviteBtn, inviteParagraph };
}

async function renderSavedUsers(): Promise<void> {
  const els = getElements();
  if (!els) return;
  const { inviteParagraph } = els;

  let container = document.getElementById("savedUsersContainer");

  if (!container) {
    container = document.createElement("div");
    container.id = "savedUsersContainer";
    container.innerHTML = `
      <h3>Saved Users</h3>
      <table width="100%" style="border-collapse: collapse; margin-bottom:10px;">
        <thead>
          <tr>
            <th style="text-align:left; border-bottom:1px solid black;">Username</th>
            <th style="text-align:left; border-bottom:1px solid black;">Action</th>
          </tr>
        </thead>
        <tbody id="savedUsersBody"></tbody>
      </table>
    `;
    inviteParagraph.insertAdjacentElement("afterend", container);
  }

  const tbody = document.getElementById(
    "savedUsersBody",
  ) as HTMLTableSectionElement;
  tbody.innerHTML = "";

  const savedUsers = await bossfightStorage.getSavedUsers();

  const sorted = [
    ...savedUsers.filter((u) => u.favourite),
    ...savedUsers.filter((u) => !u.favourite),
  ];

  if (sorted.length === 0) {
    const row = document.createElement("tr");
    const cell = document.createElement("td");
    cell.colSpan = 2;
    cell.align = "center";
    cell.textContent = "No saved users yet.";
    row.appendChild(cell);
    tbody.appendChild(row);
    return;
  }

  savedUsers.forEach((user: SavedUser, index: number) => {
    const row = document.createElement("tr");
    row.style.borderBottom = "1px dotted #000";
    row.innerHTML = `
      <td align="left">${user.html}</td>
      <td align="left">
        <a href="#" data-invite="${user.id}" style="margin-right: 8px">Invite</a> |
        <a href="#" data-remove="${index}" style="margin-left: 8px">
          <i class="fa-solid fa-trash" aria-hidden="true"></i>
        </a>
      </td>
    `;
    tbody.appendChild(row);
  });

  tbody.querySelectorAll<HTMLAnchorElement>("[data-invite]").forEach((el) => {
    el.addEventListener("click", (e) => {
      e.preventDefault();
      const id = (e.currentTarget as HTMLAnchorElement).dataset.invite;
      if (id) inviteUser(id);
    });
  });

  tbody.querySelectorAll<HTMLAnchorElement>("[data-remove]").forEach((el) => {
    el.addEventListener("click", async (e) => {
      e.preventDefault();
      const index = parseInt(
        (e.currentTarget as HTMLAnchorElement).dataset.remove ?? "0",
        10,
      );
      await bossfightStorage.removeUser(index);
      await renderSavedUsers();
    });
  });
}

function inviteUser(userId: string): void {
  const els = getElements();
  if (!els) return;
  const { inputField, inviteBtn } = els;

  inputField.value = userId;
  inputField.dispatchEvent(new Event("blur", { bubbles: true }));

  const MAX_WAIT_MS = 5000;
  const start = Date.now();

  const interval = setInterval(() => {
    if (!inviteBtn.disabled) {
      inviteBtn.click();
      clearInterval(interval);
    } else if (Date.now() - start > MAX_WAIT_MS) {
      clearInterval(interval);
      console.warn("[bossfight] inviteUser timed out waiting for button");
    }
  }, 150);
}

async function saveAfterAjax(userId: string): Promise<void> {
  const els = getElements();
  if (!els) return;
  const { inputField } = els;

  inputField.value = userId;
  inputField.dispatchEvent(new Event("blur", { bubbles: true }));

  await new Promise<void>((resolve) => {
    const MAX_WAIT_MS = 5000;
    const start = Date.now();

    const interval = setInterval(() => {
      const usernameEl = document.querySelector<HTMLElement>(
        "#usernameContainer .username",
      );
      if (usernameEl) {
        clearInterval(interval);
        resolve();
      } else if (Date.now() - start > MAX_WAIT_MS) {
        clearInterval(interval);
        console.warn(
          "[bossfight] saveAfterAjax timed out waiting for username",
        );
        resolve();
      }
    }, 150);
  });

  const usernameEl = document.querySelector<HTMLElement>(
    "#usernameContainer .username",
  );
  if (!usernameEl) return;

  await bossfightStorage.addUser({
    id: userId,
    html: sanitizeUserHtml(usernameEl.outerHTML),
    favourite: false,
  });
  await renderSavedUsers();
}

function addSaveAndInviteBtn(): void {
  const els = getElements();
  if (!els) return;
  const { inputField, inviteBtn } = els;

  const saveBtn = document.createElement("button");
  saveBtn.type = "button";
  saveBtn.textContent = "Save & Invite";
  saveBtn.style.marginLeft = "10px";

  saveBtn.addEventListener("click", () => {
    const userId = inputField.value.trim();
    if (!userId) return;
    saveAfterAjax(userId);
    inviteUser(userId);
  });

  inviteBtn.insertAdjacentElement("afterend", saveBtn);
}

function initBossfightQuickInvite(): void {
  if (document.body.dataset.bossfightQuickInviteActive === "true") return;
  document.body.dataset.bossfightQuickInviteActive = "true";

  addSaveAndInviteBtn();
  renderSavedUsers();
}

function removeBossfightQuickInvite(): void {
  document.body.dataset.bossfightQuickInviteActive = "false";
  document.getElementById("savedUsersContainer")?.remove();
  document.querySelector("button[type='button']")?.remove();
}

export async function setup(): Promise<void> {
  const enabled = await storage.get<boolean>(
    BOSSFIGHT_QUICK_INVITE_STORAGE_KEY,
  );
  if (!enabled) return;
  initBossfightQuickInvite();
}

browser.runtime.onMessage.addListener((msg) => {
  if (msg.type === "BOSSFIGHT_QUICK_INVITE_TOGGLE") {
    if (msg.enabled) initBossfightQuickInvite();
    else removeBossfightQuickInvite();
  }
});

browser.storage.onChanged.addListener((changes) => {
  if (changes[BOSSFIGHT_QUICK_INVITE_STORAGE_KEY]) {
    if (changes[BOSSFIGHT_QUICK_INVITE_STORAGE_KEY].newValue)
      initBossfightQuickInvite();
    else removeBossfightQuickInvite();
  }
});
