/**
 * Stand-ins for the game's pages. They hold only what the content scripts look
 * for, so they can't show that the real pages still look like this.
 */
const PAGES: Record<string, string> = {
  "/buydrugs.php": `
    <div class="clueContainer"><div class="clue"><b>1.</b>
      <span>A blunt weapon, or something to strangle with?</span>
    </div></div>`,

  "/inventory.php": `
    <table class="pmcTable"><tbody>
      <tr><th>Item</th><th>Bonus</th><th>Quantity</th><th>Total</th><th>Actions</th></tr>
      <tr><td rowspan="2">Plushie</td></tr>
      <tr><td>-0.7% Stats</td><td>x7</td><td>0</td><td>[Send]</td></tr>
      <tr><td rowspan="3">Portrait</td></tr>
      <tr><td>+25 Awake</td><td>x3</td><td>75</td><td>[Send]</td></tr>
      <tr><td>+5 Awake</td><td>x2</td><td>10</td><td>[Send]</td></tr>
      <tr style="font-weight: bold"><td colspan="3">Grand Total:</td><td>85</td><td></td></tr>
    </tbody></table>`,

  "/peeps.php": `
    <table class="cleanTable"><tbody>
      <tr><th><a href="?sort=name">Name</a></th><th>Level</th><th>Action</th></tr>
      <tr><td>Bob</td><td>30</td><td><a class="notcool" href="attack.php?id=1">Attack</a></td></tr>
      <tr><td>Abe</td><td>5</td><td><a href="attack.php?id=2">Attack</a></td></tr>
      <tr><td>Cat</td><td>100</td><td><a href="attack.php?id=3">Attack</a></td></tr>
    </tbody></table>`,
};

export const gamePageHtml = (path: string): string => `<!doctype html>
  <html><body>${PAGES[path] ?? "ok"}</body></html>`;
