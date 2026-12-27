import { type Cleanup, runWhileEnabled } from "@/src/utility/run-while-enabled";
import type { SavedUser } from "@/src/types/saved-user";
import { BOSSFIGHT_QUICK_INVITE_STORAGE_KEY } from "../constants";
import { bossfightStorage } from "../utility/bossfight_storage";
import { sanitizeUserHtml } from "../utility/sanitize_user_html";

const POLL_MS = 150;
const MAX_WAIT_MS = 5000;

interface InviteForm {
  inputField: HTMLInputElement;
  inviteBtn: HTMLButtonElement;
  inviteParagraph: HTMLElement;
}

function getInviteForm(): InviteForm | null {
  const inputField = document.querySelector<HTMLInputElement>("#theirid");
  const inviteBtn = document.querySelector<HTMLButtonElement>("#invitebutton");
  const inviteParagraph = inviteBtn?.closest("form")?.querySelector("p");

  if (!inputField || !inviteBtn || !inviteParagraph) return null;
  return { inputField, inviteBtn, inviteParagraph };
}

/** Polls until `isReady` returns true. Resolves false if it never does. */
function waitUntil(isReady: () => boolean): Promise<boolean> {
  return new Promise((resolve) => {
    const start = Date.now();
    const interval = setInterval(() => {
      const ready = isReady();
      if (!ready && Date.now() - start <= MAX_WAIT_MS) return;
      clearInterval(interval);
      resolve(ready);
    }, POLL_MS);
  });
}

const findUsername = (): HTMLElement | null =>
  document.querySelector<HTMLElement>("#usernameContainer .username");

/** Fills in the ID. The game looks the player up when the field loses focus. */
function lookUp({ inputField }: InviteForm, userId: string): void {
  inputField.value = userId;
  inputField.dispatchEvent(new Event("blur", { bubbles: true }));
}

async function clickInvite({ inviteBtn }: InviteForm): Promise<void> {
  if (await waitUntil(() => !inviteBtn.disabled)) {
    inviteBtn.click();
  } else {
    console.warn("[bossfight] Timed out waiting for the invite button");
  }
}

async function saveUser(form: InviteForm, userId: string): Promise<void> {
  // An enabled button means the lookup finished, so the name shown is this
  // player's and not the previous one's.
  await waitUntil(() => !form.inviteBtn.disabled && findUsername() !== null);

  const username = findUsername();
  if (!username) {
    console.warn("[bossfight] Timed out waiting for the username");
    return;
  }
  await bossfightStorage.addUser({
    id: userId,
    html: sanitizeUserHtml(username.outerHTML, location.href),
    favourite: false,
  });
}

function createActionLink(onClick: () => void): HTMLAnchorElement {
  const link = document.createElement("a");
  link.href = "#";
  link.addEventListener("click", (event) => {
    event.preventDefault();
    onClick();
  });
  return link;
}

function createUserRow(
  user: SavedUser,
  onInvite: () => void,
  onRemove: () => void,
): HTMLTableRowElement {
  const row = document.createElement("tr");
  row.style.borderBottom = "1px dotted #000";

  const nameCell = row.insertCell();
  nameCell.align = "left";
  nameCell.innerHTML = sanitizeUserHtml(user.html);

  const invite = createActionLink(onInvite);
  invite.dataset.invite = user.id;
  invite.style.marginRight = "8px";
  invite.textContent = "Invite";

  const remove = createActionLink(onRemove);
  remove.dataset.remove = user.id;
  remove.style.marginLeft = "8px";
  remove.title = "Remove";
  remove.innerHTML = '<i class="fa-solid fa-trash" aria-hidden="true"></i>';

  const actionCell = row.insertCell();
  actionCell.align = "left";
  actionCell.append(invite, "|", remove);
  return row;
}

function createEmptyRow(): HTMLTableRowElement {
  const row = document.createElement("tr");
  const cell = row.insertCell();
  cell.colSpan = 2;
  cell.align = "center";
  cell.textContent = "No saved users yet.";
  return row;
}

async function enableBossfightQuickInvite(): Promise<Cleanup> {
  const form = getInviteForm();
  if (!form) return () => {};

  const container = document.createElement("div");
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
      <tbody></tbody>
    </table>
  `;
  const tbody = container.querySelector("tbody");

  const render = async (): Promise<void> => {
    const users = await bossfightStorage.getSavedUsers();
    const favouritesFirst = [
      ...users.filter((user) => user.favourite),
      ...users.filter((user) => !user.favourite),
    ];
    const rows = favouritesFirst.map((user) =>
      createUserRow(
        user,
        () => {
          lookUp(form, user.id);
          void clickInvite(form);
        },
        () => void bossfightStorage.removeUser(user.id).then(render),
      ),
    );
    tbody?.replaceChildren(...(rows.length > 0 ? rows : [createEmptyRow()]));
  };

  const saveBtn = document.createElement("button");
  saveBtn.type = "button";
  saveBtn.textContent = "Save & Invite";
  saveBtn.style.marginLeft = "10px";
  saveBtn.addEventListener("click", async () => {
    const userId = form.inputField.value.trim();
    if (!userId) return;
    lookUp(form, userId);
    // Inviting can leave the page, so the save has to finish first.
    await saveUser(form, userId);
    await render();
    await clickInvite(form);
  });

  await render();
  form.inviteParagraph.after(container);
  form.inviteBtn.after(saveBtn);

  return () => {
    container.remove();
    saveBtn.remove();
  };
}

export function setup(): Promise<void> {
  return runWhileEnabled(
    BOSSFIGHT_QUICK_INVITE_STORAGE_KEY,
    enableBossfightQuickInvite,
  );
}
