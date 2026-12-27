/** Reads a player's ID from the links in their row: profile first, then attack. */
export function playerId(row: HTMLTableRowElement): string | undefined {
  for (const page of ["profiles.php", "attack.php"]) {
    const link = row.querySelector<HTMLAnchorElement>(`a[href*="${page}"]`);
    if (!link) continue;
    const params = new URL(link.href, location.href).searchParams;
    const id = [params.get("id"), ...params.values()].find(
      (value) => value && /^\d+$/.test(value),
    );
    if (id) return id;
  }
  return undefined;
}
