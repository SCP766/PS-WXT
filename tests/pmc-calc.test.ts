import { expect, test } from "vitest";
import { fakeBrowser } from "wxt/testing/fake-browser";
import { query, settle, toggle } from "./helpers";

const PAGE = `<table class="pmcTable"><tbody>
  <tr><th>Item</th><th>Bonus</th><th>Quantity</th><th>Value</th><th>Action</th></tr>
  <tr><td>Big</td><td>+25 Awake</td><td>3</td><td>$1</td><td>Use</td></tr>
  <tr><td>Small</td><td>+5 Awake</td><td>2</td><td>$1</td><td>Use</td></tr>
  <tr style="font-weight: bold"><td colspan="5">Grand total</td></tr>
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

test("turning it off puts the table back exactly as it was", async () => {
  document.body.innerHTML = PAGE;
  const before = document.body.innerHTML;
  await fakeBrowser.storage.local.set({ pmcCalcEnabled: true });
  await start();
  expect(document.body.innerHTML).not.toBe(before);

  await toggle("pmcCalcEnabled", false);
  expect(document.body.innerHTML).toBe(before);
});
