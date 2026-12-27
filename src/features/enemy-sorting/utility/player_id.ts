/**
 * Reads a player's ID from the links in their row: profile first, then attack.
 * Uses the link's text because Firefox doesn't let a content script loop over
 * a URLSearchParams.
 */
export function playerId(row: HTMLTableRowElement): string | undefined {
  for (const page of ["profiles.php", "attack.php"]) {
    const link = row.querySelector<HTMLAnchorElement>(`a[href*="${page}"]`);
    if (!link) continue;
    const id =
      /[?&]id=(\d+)(?=&|$)/.exec(link.search) ??
      /[?&][^=&]+=(\d+)(?=&|$)/.exec(link.search);
    if (id) return id[1];
  }
  return undefined;
}
