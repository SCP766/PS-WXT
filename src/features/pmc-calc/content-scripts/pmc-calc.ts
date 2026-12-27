import { type Cleanup, runWhileEnabled } from "@/src/utility/run-while-enabled";
import { PMC_CALC_ENABLED_KEY } from "../constants";
import { pmcCalcStorage } from "../utility/pmc-calc-storage";

// Items only sell for the awake they give above this.
const UNSELLABLE_AWAKE = 10;

async function enablePmcCalc(): Promise<Cleanup> {
  const pointPerAwake = await pmcCalcStorage.getPointPerAwake();
  const table = document.querySelector<HTMLTableElement>(".pmcTable");
  const headerRow = table?.querySelector("tr");
  if (!table || !headerRow) return () => {};

  const added: Element[] = [];

  const sellHeader = document.createElement("th");
  sellHeader.textContent = "Sell Qty";
  sellHeader.style.width = "10%";
  sellHeader.style.textAlign = "center";
  headerRow.insertBefore(sellHeader, headerRow.children[4] ?? null);
  added.push(sellHeader);

  table.querySelectorAll("tr").forEach((row, index) => {
    if (index === 0 || row.querySelector("td[colspan]")) return;

    const cells = row.querySelectorAll("td");
    const bonusCell = cells[cells.length - 4];
    const quantityCell = cells[cells.length - 3];
    // Items without awake get a cell too, or their links would end up in it.
    const awake = bonusCell?.textContent?.match(/\+(\d+)\s+Awake/)?.[1];
    if (!quantityCell) return;

    const sellCell = createSellCell(
      parseInt(awake ?? "0", 10),
      parseInt(quantityCell.textContent?.replace(/[^\d]/g, "") || "0", 10),
    );
    row.insertBefore(sellCell, cells[cells.length - 1] ?? null);
    added.push(sellCell);
  });

  const grandTotalRow = table.querySelector<HTMLTableRowElement>(
    'tbody tr[style*="font-weight: bold"]',
  );
  if (grandTotalRow) {
    added.push(
      grandTotalRow.insertCell(),
      addCalculatorRow(grandTotalRow, pointPerAwake),
    );
  }

  return () => added.forEach((element) => element.remove());
}

function createSellCell(awake: number, quantity: number): HTMLElement {
  const cell = document.createElement("td");
  cell.style.textAlign = "center";

  if (awake <= UNSELLABLE_AWAKE) {
    cell.textContent = "-";
    cell.style.color = "#999";
    return cell;
  }

  const select = document.createElement("select");
  select.className = "pmc-sell-select";
  select.dataset.awake = String(awake);
  for (let i = 0; i <= quantity; i++) {
    select.add(new Option(String(i), String(i)));
  }
  select.addEventListener("change", calculateTotal);
  cell.appendChild(select);
  return cell;
}

function addCalculatorRow(
  grandTotalRow: HTMLTableRowElement,
  pointPerAwake: number,
): HTMLElement {
  const row = document.createElement("tr");
  row.style.fontWeight = "bold";
  row.style.background = "#706e57";
  row.innerHTML = `
    <td style="text-align: right; padding-right: 10px;">Point per Awake:</td>
    <td style="text-align: center;">
      <input type="number"
             id="pmc-point-per-awake"
             min="0"
             step="1"
             style="width: 80px; padding: 5px; text-align: center; border: 1px solid #ccc; border-radius: 3px;">
    </td>
    <td style="text-align: right; padding-right: 10px;">Total Awake To Sell:</td>
    <td id="pmc-total-awake" style="text-align: center;">0</td>
    <td style="text-align: right; padding-right: 10px;">Total Points:</td>
    <td id="pmc-total-points" style="text-align: center; font-size: 16px;">0</td>
  `;
  grandTotalRow.after(row);

  const input = row.querySelector<HTMLInputElement>("#pmc-point-per-awake");
  if (input) {
    input.value = String(pointPerAwake);
    input.addEventListener("input", calculateTotal);
  }
  return row;
}

function calculateTotal(): void {
  const pointPerAwake =
    parseFloat(
      document.querySelector<HTMLInputElement>("#pmc-point-per-awake")?.value ??
        "",
    ) || 0;

  let totalAwake = 0;
  document
    .querySelectorAll<HTMLSelectElement>(".pmc-sell-select")
    .forEach((select) => {
      const quantity = parseInt(select.value, 10) || 0;
      const awake = parseInt(select.dataset.awake ?? "0", 10) || 0;
      totalAwake += Math.max(0, awake - UNSELLABLE_AWAKE) * quantity;
    });

  const awakeEl = document.getElementById("pmc-total-awake");
  const pointsEl = document.getElementById("pmc-total-points");
  if (awakeEl) awakeEl.textContent = totalAwake.toLocaleString();
  if (pointsEl) {
    pointsEl.textContent = (totalAwake * pointPerAwake).toLocaleString();
  }
}

export function setup(): Promise<void> {
  return runWhileEnabled(PMC_CALC_ENABLED_KEY, enablePmcCalc);
}
