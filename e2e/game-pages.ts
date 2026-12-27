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
      <tr><th>Item</th><th>Bonus</th><th>Quantity</th><th>Value</th><th>Action</th></tr>
      <tr><td>Big</td><td>+25 Awake</td><td>3</td><td>$1</td><td>Use</td></tr>
      <tr><td>Small</td><td>+5 Awake</td><td>2</td><td>$1</td><td>Use</td></tr>
      <tr style="font-weight: bold"><td colspan="5">Grand total</td></tr>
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
