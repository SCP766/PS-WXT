import { storage } from "@/src/utility/storage";
import { ENEMY_SORTING_STORAGE_KEY } from "../constants";

function textValue(cell: HTMLTableCellElement): string {
  return cell.innerText.trim().replace(/\s+/g, " ");
}

function numberValue(cell: HTMLTableCellElement): number {
  return parseFloat(textValue(cell).replace(/[^0-9.\-]/g, "")) || 0;
}

function isNumericCell(cell: HTMLTableCellElement): boolean {
  return /^[\s$0-9,.\-]+$/.test(textValue(cell));
}

function makeSortable(table: HTMLTableElement): void {
  const headers = table.querySelectorAll<HTMLTableCellElement>("th");

  headers.forEach((th, colIndex) => {
    th.style.cursor = "pointer";
    th.addEventListener("click", () => {
      const rows = Array.from(
        table.querySelectorAll<HTMLTableRowElement>("tr:nth-child(n+2)")
      );
      const asc = th.dataset.sortOrder !== "asc";

      rows.sort((a, b) => {
        const aCell = a.cells[colIndex];
        const bCell = b.cells[colIndex];
        if (!aCell || !bCell) return 0;

        if (isNumericCell(aCell) && isNumericCell(bCell)) {
          return asc
            ? numberValue(aCell) - numberValue(bCell)
            : numberValue(bCell) - numberValue(aCell);
        }

        const aText = textValue(aCell);
        const bText = textValue(bCell);
        return asc ? aText.localeCompare(bText) : bText.localeCompare(aText);
      });

      rows.forEach((r) => table.appendChild(r));

      headers.forEach((h) => {
        h.removeAttribute("data-sort-order");
        h.textContent = h.textContent?.replace(/[↑↓]/g, "").trim() ?? "";
      });

      th.dataset.sortOrder = asc ? "asc" : "desc";
      th.textContent = (th.textContent ?? "") + (asc ? " ↑" : " ↓");
    });
  });
}

function addToggleButton(table: HTMLTableElement): void {
  const btn = document.createElement("button");
  btn.textContent = "Hide Non-Attackable";
  btn.className = "enemy-sorting-toggle-btn";
  btn.style.margin = "10px 0";
  btn.style.padding = "5px 10px";
  btn.style.cursor = "pointer";

  let hidden = false;

  btn.addEventListener("click", () => {
    hidden = !hidden;
    btn.textContent = hidden ? "Show All" : "Hide Non-Attackable";

    table
      .querySelectorAll<HTMLTableRowElement>("tr:nth-child(n+2)")
      .forEach((row) => {
        const attackLink = row.querySelector<HTMLAnchorElement>(
          "a[href*='attack.php']"
        );
        if (attackLink?.classList.contains("notcool")) {
          row.style.display = hidden ? "none" : "";
        }
      });
  });

  table.parentNode?.insertBefore(btn, table);
}

function initEnemySorting(): void {
  if (document.body.dataset.enemySortingActive === "true") return;
  document.body.dataset.enemySortingActive = "true";

  document.querySelectorAll<HTMLTableElement>(".cleanTable").forEach((table) => {
    makeSortable(table);
    addToggleButton(table);
  });
}

function removeEnemySorting(): void {
  document.body.dataset.enemySortingActive = "false";

  document.querySelectorAll(".enemy-sorting-toggle-btn").forEach((btn) => btn.remove());

  document
    .querySelectorAll<HTMLTableCellElement>("th")
    .forEach((th) => {
      th.style.cursor = "";
      th.textContent = th.textContent?.replace(/[↑↓]/g, "").trim() ?? "";
      th.removeAttribute("data-sort-order");
    });
}

export async function setup(): Promise<void> {
  console.log("[enemy-sorting] setup called");
  const enabled = await storage.get<boolean>(ENEMY_SORTING_STORAGE_KEY);
  console.log("[enemy-sorting] enabled:", enabled);
  if (!enabled) return;
  initEnemySorting();
}

browser.runtime.onMessage.addListener((msg) => {
  if (msg.type === "ENEMY_SORTING_TOGGLE") {
    if (msg.enabled) initEnemySorting();
    else removeEnemySorting();
  }
});

browser.storage.onChanged.addListener((changes) => {
  if (changes[ENEMY_SORTING_STORAGE_KEY]) {
    if (changes[ENEMY_SORTING_STORAGE_KEY].newValue) initEnemySorting();
    else removeEnemySorting();
  }
});