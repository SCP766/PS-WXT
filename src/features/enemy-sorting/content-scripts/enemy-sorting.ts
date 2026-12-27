import { faCrosshairs } from "@fortawesome/free-solid-svg-icons/faCrosshairs";
import { type Cleanup, runWhileEnabled } from "@/src/utility/run-while-enabled";
import { ENEMY_SORTING_STORAGE_KEY } from "../constants";
import { enemyStorage } from "../utility/enemy_storage";
import { playerId } from "../utility/player_id";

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

/** The rows below the headers, so a title row above them never moves. */
function sortableRows(table: HTMLTableElement): HTMLTableRowElement[] {
  const headers = Array.from(table.rows).filter((row) =>
    row.querySelector("th"),
  );
  const lastHeader = headers.at(-1)?.rowIndex ?? -1;
  return dataRows(table).filter((row) => row.rowIndex > lastHeader);
}

interface SortableTable {
  /** Puts the rows in order: favourites first, then the chosen column. */
  arrange: () => void;
  cleanup: Cleanup;
}

function makeSortable(
  table: HTMLTableElement,
  isFavourite: (row: HTMLTableRowElement) => boolean,
): SortableTable {
  const listeners = new AbortController();
  const headers = table.querySelectorAll<HTMLTableCellElement>("th");
  const originalRows = sortableRows(table);
  // Its own element, so the header's links and icons are never rewritten.
  const arrow = document.createElement("span");
  let sortedBy: { header: HTMLTableCellElement; column: number } | undefined;
  let ascending = true;

  const place = (rows: HTMLTableRowElement[]): void => {
    const current = sortableRows(table);
    if (rows.every((row, index) => row === current[index])) return;
    rows.forEach((row) => row.parentElement?.appendChild(row));
  };

  const arrange = (): void => {
    const column = sortedBy?.column;
    place(
      [...originalRows].sort((a, b) => {
        const pinned = Number(isFavourite(b)) - Number(isFavourite(a));
        if (pinned !== 0 || column === undefined) return pinned;
        const order = compareCells(a.cells[column], b.cells[column]);
        return ascending ? order : -order;
      }),
    );
  };

  headers.forEach((header, column) => {
    header.style.cursor = "pointer";
    header.addEventListener(
      "click",
      () => {
        ascending = sortedBy?.header === header ? !ascending : true;
        sortedBy = { header, column };
        arrange();
        arrow.textContent = ascending ? " ↑" : " ↓";
        header.appendChild(arrow);
      },
      { signal: listeners.signal },
    );
  });

  return {
    arrange,
    cleanup: () => {
      listeners.abort();
      arrow.remove();
      headers.forEach((header) => (header.style.cursor = ""));
      place(originalRows);
    },
  };
}

interface Marker {
  show: (favourite: boolean) => void;
  cleanup: Cleanup;
}

function addMarker(row: HTMLTableRowElement, onClick: () => void): Marker {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "enemy-favourite-btn";
  button.setAttribute("aria-label", "Favourite");
  // The padding makes the icon easier to hit. The negative margin takes the
  // same space back, so the rows stay as tall as they were.
  button.style.cssText =
    "background: none; border: 0; padding: 6px; margin: -6px 0 -6px -6px; cursor: pointer; vertical-align: middle; line-height: 0;";
  // Drawn, not typed: a character would become part of the name when the
  // table is sorted by it.
  const [width, height, , , path] = faCrosshairs.icon;
  button.innerHTML = `<svg width="15" height="15" viewBox="0 0 ${width} ${height}" fill="currentColor" aria-hidden="true"><path d="${path}"/></svg>`;
  button.addEventListener("click", onClick);

  const profileLink = row.querySelector("a[href*='profiles.php']");
  (profileLink?.closest("td") ?? row.cells[0])?.prepend(button);

  return {
    show: (favourite) => {
      button.setAttribute("aria-pressed", String(favourite));
      button.title = favourite ? "Remove from favourites" : "Keep on top";
      button.style.color = favourite ? "#ff3b30" : "inherit";
      button.style.opacity = favourite ? "1" : "0.4";
    },
    cleanup: () => button.remove(),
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

async function enableEnemySorting(): Promise<Cleanup> {
  let favourites = new Set(await enemyStorage.getFavourites());
  const cleanups: Cleanup[] = [];
  const refreshes: Cleanup[] = [];
  const refresh = (): void => refreshes.forEach((update) => update());

  const toggleFavourite = async (id: string): Promise<void> => {
    favourites = new Set(await enemyStorage.toggleFavourite(id));
    refresh();
  };

  document
    .querySelectorAll<HTMLTableElement>(".cleanTable")
    .forEach((table) => {
      const ids = new Map<HTMLTableRowElement, string>();
      const isFavourite = (row: HTMLTableRowElement): boolean =>
        favourites.has(ids.get(row) ?? "");

      const sortable = makeSortable(table, isFavourite);
      cleanups.push(sortable.cleanup, addHideButton(table));

      for (const row of sortableRows(table)) {
        const id = playerId(row);
        if (!id) continue;
        ids.set(row, id);
        const marker = addMarker(row, () => void toggleFavourite(id));
        cleanups.push(marker.cleanup);
        refreshes.push(() => marker.show(isFavourite(row)));
      }
      refreshes.push(sortable.arrange);
    });

  refresh();
  return () => cleanups.forEach((cleanup) => cleanup());
}

export function setup(): Promise<void> {
  return runWhileEnabled(ENEMY_SORTING_STORAGE_KEY, enableEnemySorting);
}
