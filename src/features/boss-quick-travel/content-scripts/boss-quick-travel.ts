import { type Cleanup, runWhileEnabled } from "@/src/utility/run-while-enabled";
import { BOSS_QUICK_TRAVEL_STORAGE_KEY, PRISON_MAP } from "../constants";

async function travel(goValue: number, csrfToken: string): Promise<void> {
  // The session and CSRF token only work on the site the player is on.
  const response = await fetch(new URL("/bus.php", location.origin).href, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: `go=${goValue}&csrf_token=${encodeURIComponent(csrfToken)}`,
  });

  if (!response.ok) {
    throw new Error(`Travel failed with status ${response.status}`);
  }
}

interface Prison {
  name: string;
  goValue: number;
}

/** Reads the prison from "<boss> in <prison>", even if the boss has an "in". */
function findPrison(bossText: string): Prison | undefined {
  const match = Object.entries(PRISON_MAP).find(([name]) =>
    new RegExp(`\\bin\\s+${name}`).test(bossText),
  );
  return match && { name: match[0], goValue: match[1] };
}

function enableBossQuickTravel(): Cleanup {
  const csrfToken =
    document
      .querySelector<HTMLMetaElement>('meta[name="csrf-token"]')
      ?.getAttribute("content") ?? "";
  const cleanups: Cleanup[] = [];

  document.querySelectorAll<HTMLTableCellElement>("td").forEach((cell) => {
    if (!cell.textContent?.includes("You are not currently in this city")) {
      return;
    }

    const bossText = cell
      .closest("tr")
      ?.querySelector(".bossCellText")?.textContent;
    const prison = bossText ? findPrison(bossText) : undefined;
    const busLink = cell.querySelector<HTMLAnchorElement>('a[href="bus.php"]');
    if (!prison || !busLink) return;

    cleanups.push(makeInstant(busLink, prison, csrfToken));
  });

  return () => cleanups.forEach((cleanup) => cleanup());
}

function makeInstant(
  busLink: HTMLAnchorElement,
  prison: Prison,
  csrfToken: string,
): Cleanup {
  const original = {
    text: busLink.textContent,
    title: busLink.title,
    color: busLink.style.color,
    fontWeight: busLink.style.fontWeight,
  };
  let travelling = false;

  const showReady = (): void => {
    busLink.textContent = original.text;
    busLink.style.color = "#4CAF50";
  };

  const onClick = async (event: MouseEvent): Promise<void> => {
    event.preventDefault();
    if (travelling) return;
    travelling = true;
    busLink.textContent = "Traveling...";
    busLink.style.color = "#FF9800";

    try {
      await travel(prison.goValue, csrfToken);
      location.reload();
    } catch (error) {
      console.error("[boss-quick-travel] Travel failed:", error);
      travelling = false;
      showReady();
      alert("Travel failed. Please try again.");
    }
  };

  showReady();
  busLink.title = `Click to instantly travel to ${prison.name}`;
  busLink.style.fontWeight = "bold";
  busLink.addEventListener("click", onClick);

  return () => {
    busLink.removeEventListener("click", onClick);
    busLink.textContent = original.text;
    busLink.title = original.title;
    busLink.style.color = original.color;
    busLink.style.fontWeight = original.fontWeight;
  };
}

export function setup(): Promise<void> {
  return runWhileEnabled(BOSS_QUICK_TRAVEL_STORAGE_KEY, enableBossQuickTravel);
}
