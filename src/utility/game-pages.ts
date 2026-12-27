// www.jailstruggle.com serves the game without redirecting to the bare domain.
const GAME_HOSTS = [
  "prisonstruggle.com",
  "www.prisonstruggle.com",
  "jailstruggle.com",
  "www.jailstruggle.com",
];

/** Match patterns for one game page, with or without a query string. */
export const gamePage = (page: string): string[] =>
  GAME_HOSTS.map((host) => `*://${host}/${page}*`);
