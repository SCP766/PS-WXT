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

  // Like the game, it looks a player up when the ID field loses focus.
  "/boss.php": `
    <button type="button" id="game-button">Attack</button>
    <a id="game-link" href="javascript:void(0);">Menu</a>
    <form action="/invited.php" method="post">
      <p>Invite</p>
      <input id="theirid" name="theirid"><span id="usernameContainer"></span>
      <button type="submit" id="invitebutton" disabled>Invite</button>
    </form>
    <table><tbody><tr>
      <td class="bossCellText">The Villain in Utah</td>
      <td>You are not currently in this city. Take the <a id="bus" href="bus.php">Police Bus</a></td>
    </tr></tbody></table>
    <script>
      theirid.addEventListener("blur", () => {
        invitebutton.disabled = true;
        setTimeout(() => {
          usernameContainer.innerHTML =
            '<span class="username" style="color: red">Player ' + theirid.value +
            '<img src="/star.png" onerror="window.gameHandler = 1"></span>';
          invitebutton.disabled = false;
        }, 400);
      });
    </script>`,
};

export const gamePageHtml = (path: string): string => `<!doctype html>
  <html><head><meta name="csrf-token" content="t0k"></head>
  <body>${PAGES[path] ?? "ok"}</body></html>`;
