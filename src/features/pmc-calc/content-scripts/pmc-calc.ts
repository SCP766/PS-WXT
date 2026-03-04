import { storage } from "@/src/utility/storage";
import { PMC_CALC_ENABLED_KEY } from "../constants";

export function initPmcCalc(): void {
  if (document.body.dataset.pmcCalcActive === "true") return;
  document.body.dataset.pmcCalcActive = "true";

  const table = document.querySelector<HTMLTableElement>(".pmcTable");
  if (!table) return;

  const headerRow = table.querySelector("tr");
  if (!headerRow) return;

  const sellHeader = document.createElement("th");
  sellHeader.textContent = "Sell Qty";
  sellHeader.style.width = "10%";
  sellHeader.style.textAlign = "center";
  headerRow.insertBefore(sellHeader, headerRow.children[4]);

  const rows = table.querySelectorAll("tr");

  rows.forEach((row, index) => {
    if (index === 0 || row.querySelector("td[colspan]")) return;

    const cells = row.querySelectorAll("td");
    if (cells.length === 0) return;

    const bonusCell = cells[cells.length - 4];
    const quantityCell = cells[cells.length - 3];
    const awakeMatch = bonusCell?.textContent?.match(/\+(\d+)\s+Awake/);

    if (!awakeMatch || !quantityCell) return;

    const awakeValue = parseInt(awakeMatch[1]);
    const quantity = parseInt(quantityCell.textContent?.replace(/[^\d]/g, "") ?? "0");

    const selectCell = document.createElement("td");
    selectCell.style.textAlign = "center";

    if (awakeValue > 10) {
      const select = document.createElement("select");
      select.className = "pmc-sell-select";
      select.dataset.awake = String(awakeValue);

      for (let i = 0; i <= quantity; i++) {
        const option = document.createElement("option");
        option.value = String(i);
        option.textContent = String(i);
        select.appendChild(option);
      }

      select.addEventListener("change", calculateTotal);
      selectCell.appendChild(select);
    } else {
      selectCell.textContent = "-";
      selectCell.style.color = "#999";
    }

    row.insertBefore(selectCell, cells[cells.length - 1]);
  });

  addCalculatorRows(table);
}

function addCalculatorRows(table: HTMLTableElement): void {
  const tbody = table.querySelector("tbody");
  if (!tbody) return;

  const grandTotalRow = tbody.querySelector<HTMLTableRowElement>(
    'tr[style*="font-weight: bold"]'
  );
  if (!grandTotalRow) return;

  const calcRow = document.createElement("tr");
  calcRow.style.fontWeight = "bold";
  calcRow.style.background = "#706e57";
  calcRow.innerHTML = `
    <td style="text-align: right; padding-right: 10px;">Point per Awake:</td>
    <td style="text-align: center;">
      <input type="number"
             id="pmc-point-per-awake"
             value="13"
             min="0"
             step="1"
             style="width: 80px; padding: 5px; text-align: center; border: 1px solid #ccc; border-radius: 3px;">
    </td>
    <td style="text-align: right; padding-right: 10px;">Total Awake To Sell:</td>
    <td id="pmc-total-awake" style="text-align: center;">0</td>
    <td style="text-align: right; padding-right: 10px;">Total Points:</td>
    <td id="pmc-total-points" style="text-align: center; font-size: 16px;">0</td>
  `;

  tbody.insertBefore(calcRow, grandTotalRow.nextSibling);

  document
    .getElementById("pmc-point-per-awake")
    ?.addEventListener("input", calculateTotal);
}

function calculateTotal(): void {
  const selects = document.querySelectorAll<HTMLSelectElement>(".pmc-sell-select");
  const pointPerAwake =
    parseFloat(
      (document.getElementById("pmc-point-per-awake") as HTMLInputElement)?.value
    ) || 0;

  let totalAwakeSold = 0;
  let totalPoints = 0;

  selects.forEach((select) => {
    const quantity = parseInt(select.value) || 0;
    const awakeValue = parseInt(select.dataset.awake ?? "0") || 0;

    if (quantity > 0) {
      const effectiveAwake = Math.max(0, awakeValue - 10);
      totalAwakeSold += effectiveAwake * quantity;
      totalPoints += effectiveAwake * quantity * pointPerAwake;
    }
  });

  const awakeEl = document.getElementById("pmc-total-awake");
  const pointsEl = document.getElementById("pmc-total-points");
  if (awakeEl) awakeEl.textContent = totalAwakeSold.toLocaleString();
  if (pointsEl) pointsEl.textContent = totalPoints.toLocaleString();
}

function removePmcCalc(): void {
  document.body.dataset.pmcCalcActive = "false";

  document.querySelectorAll(".pmc-sell-select").forEach((el) => {
    el.closest("td")?.remove();
  });

  document.getElementById("pmc-point-per-awake")?.closest("tr")?.remove();

  const headerRow = document.querySelector(".pmcTable tr");
  if (headerRow) {
    Array.from(headerRow.children).forEach((th) => {
      if (th.textContent === "Sell Qty") th.remove();
    });
  }
}

async function setup(): Promise<void> {
  const enabled = await storage.get<boolean>(PMC_CALC_ENABLED_KEY);
  if (!enabled) return;
  initPmcCalc();
}

browser.runtime.onMessage.addListener((msg) => {
  if (msg.type === "PMC_CALC_TOGGLE") {
    if (msg.enabled) initPmcCalc();
    else removePmcCalc();
  }
});

browser.storage.onChanged.addListener((changes) => {
  if (changes[PMC_CALC_ENABLED_KEY]) {
    if (changes[PMC_CALC_ENABLED_KEY].newValue) initPmcCalc();
    else removePmcCalc();
  }
});

export default setup();