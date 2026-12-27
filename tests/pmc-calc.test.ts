import { expect, test } from "vitest";
import { fakeBrowser } from "wxt/testing/fake-browser";
import { query, settle, toggle } from "./helpers";

// Like the game: an item's name spans the rows of its variants.
const PAGE = `<table class="pmcTable"><tbody>
  <tr><th>Item</th><th>Bonus</th><th>Quantity</th><th>Total</th><th>Actions</th></tr>
  <tr><td rowspan="2">Plushie</td></tr>
  <tr><td>-0.7% Stats</td><td>x7</td><td>0</td><td>[Send]</td></tr>
  <tr><td rowspan="3">Portrait</td></tr>
  <tr><td>+25 Awake</td><td>x3</td><td>75</td><td>[Send]</td></tr>
  <tr><td>+5 Awake</td><td>x2</td><td>10</td><td>[Send]</td></tr>
  <tr style="font-weight: bold"><td colspan="3">Grand Total:</td><td>85</td><td></td></tr>
</tbody></table>`;

async function start(): Promise<void> {
  const { setup } = await import(
    "@/src/features/pmc-calc/content-scripts/pmc-calc"
  );
  await setup();
  await settle();
}

test("uses the Point per Awake saved on the settings page", async () => {
  document.body.innerHTML = PAGE;
  await fakeBrowser.storage.local.set({
    pmcCalcEnabled: true,
    pmcCalcPointPerAwake: 20,
  });
  await start();

  expect(query<HTMLInputElement>("#pmc-point-per-awake").value).toBe("20");

  const select = query<HTMLSelectElement>(".pmc-sell-select");
  select.value = "2";
  select.dispatchEvent(new Event("change"));
  expect(query("#pmc-total-awake").textContent).toBe("30");
  expect(query("#pmc-total-points").textContent).toBe("600");
});

/** How many columns each row fills, counting names that span several rows. */
function columnCounts(): number[] {
  const spanning: number[] = [];
  return [...query<HTMLTableElement>(".pmcTable").rows].map((row, index) => {
    let count = spanning[index] ?? 0;
    for (const cell of row.cells) {
      count += cell.colSpan;
      for (let i = 1; i < cell.rowSpan; i++) {
        spanning[index + i] = (spanning[index + i] ?? 0) + cell.colSpan;
      }
    }
    return count;
  });
}

test("keeps every row's links under Actions, even items that can't be sold", async () => {
  document.body.innerHTML = PAGE;
  await fakeBrowser.storage.local.set({ pmcCalcEnabled: true });
  await start();

  // The rows that only hold an item's name have just that one column.
  expect(columnCounts()).toEqual([6, 1, 6, 1, 6, 6, 6, 6]);
  const plushie = query<HTMLTableElement>(".pmcTable").rows[2];
  expect([...(plushie?.cells ?? [])].map((cell) => cell.textContent)).toEqual([
    "-0.7% Stats", "x7", "0", "-", "[Send]",
  ]);
});

test("turning it off puts the table back exactly as it was", async () => {
  document.body.innerHTML = PAGE;
  const before = document.body.innerHTML;
  await fakeBrowser.storage.local.set({ pmcCalcEnabled: true });
  await start();
  expect(document.body.innerHTML).not.toBe(before);

  await toggle("pmcCalcEnabled", false);
  expect(document.body.innerHTML).toBe(before);
});
