import { type Cleanup, runWhileEnabled } from "@/src/utility/run-while-enabled";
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

function dataRows(table: HTMLTableElement): HTMLTableRowElement[] {
  return Array.from(table.rows).filter((row) => row.querySelector("td"));
}

function compareCells(
  a: HTMLTableCellElement | undefined,
  b: HTMLTableCellElement | undefined,
): number {
  if (!a || !b) return 0;
  return isNumericCell(a) && isNumericCell(b)
    ? numberValue(a) - numberValue(b)
    : textValue(a).localeCompare(textValue(b));
}

function makeSortable(table: HTMLTableElement): Cleanup {
  const listeners = new AbortController();
  const headers = table.querySelectorAll<HTMLTableCellElement>("th");
  // Its own element, so the header's links and icons are never rewritten.
  const arrow = document.createElement("span");
  let sortedBy: HTMLTableCellElement | undefined;
  let ascending = true;

  headers.forEach((header, column) => {
    header.style.cursor = "pointer";
    header.addEventListener(
      "click",
      () => {
        ascending = sortedBy === header ? !ascending : true;
        sortedBy = header;

        dataRows(table)
          .sort((a, b) => {
            const order = compareCells(a.cells[column], b.cells[column]);
            return ascending ? order : -order;
          })
          .forEach((row) => row.parentElement?.appendChild(row));

        arrow.textContent = ascending ? " ↑" : " ↓";
        header.appendChild(arrow);
      },
      { signal: listeners.signal },
    );
  });

  return () => {
    listeners.abort();
    arrow.remove();
    headers.forEach((header) => (header.style.cursor = ""));
  };
}

function addHideButton(table: HTMLTableElement): Cleanup {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "enemy-sorting-toggle-btn";
  button.style.margin = "10px 0";
  button.style.padding = "5px 10px";
  button.style.cursor = "pointer";

  const setHidden = (hidden: boolean): void => {
    button.textContent = hidden ? "Show All" : "Hide Non-Attackable";
    dataRows(table)
      .filter((row) => row.querySelector("a.notcool[href*='attack.php']"))
      .forEach((row) => (row.style.display = hidden ? "none" : ""));
  };

  let hidden = false;
  button.addEventListener("click", () => {
    hidden = !hidden;
    setHidden(hidden);
  });

  setHidden(false);
  table.before(button);

  return () => {
    setHidden(false);
    button.remove();
  };
}

function enableEnemySorting(): Cleanup {
  const cleanups = Array.from(
    document.querySelectorAll<HTMLTableElement>(".cleanTable"),
  ).flatMap((table) => [makeSortable(table), addHideButton(table)]);

  return () => cleanups.forEach((cleanup) => cleanup());
}

export function setup(): Promise<void> {
  return runWhileEnabled(ENEMY_SORTING_STORAGE_KEY, enableEnemySorting);
}
