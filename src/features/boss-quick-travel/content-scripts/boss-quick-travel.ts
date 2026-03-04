import { storage } from "@/src/utility/storage";
import { BOSS_QUICK_TRAVEL_STORAGE_KEY, PRISON_MAP } from "../constants";

async function travel(goValue: number, csrfToken: string): Promise<void> {
  const body = `go=${goValue}&csrf_token=${encodeURIComponent(csrfToken)}`;

  const response = await fetch("https://prisonstruggle.com/bus.php", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body,
  });

  if (!response.ok) {
    throw new Error(`Travel failed with status ${response.status}`);
  }
}

function initBossQuickTravel(): void {
  if (document.body.dataset.bossQuickTravelActive === "true") return;
  document.body.dataset.bossQuickTravelActive = "true";

  const csrfMeta = document.querySelector<HTMLMetaElement>('meta[name="csrf-token"]');
  const csrfToken = csrfMeta?.getAttribute("content") ?? "";

  document.querySelectorAll<HTMLTableCellElement>("td").forEach((cell) => {
    const text = cell.innerHTML;
    if (
      !text.includes("You are not currently in this city") ||
      !text.includes("Police Bus")
    ) return;

    const row = cell.closest("tr");
    const bossCellText = row?.querySelector(".bossCellText");
    if (!bossCellText) return;

    const match = bossCellText.textContent?.match(/in\s+(.+)/);
    if (!match) return;

    const prisonName = match[1].trim();
    const goValue = PRISON_MAP[prisonName];
    if (!goValue) return;

    const busLink = cell.querySelector<HTMLAnchorElement>('a[href="bus.php"]');
    if (!busLink) return;

    busLink.href = "javascript:void(0);";
    busLink.title = `Click to instantly travel to ${prisonName}`;
    busLink.style.fontWeight = "bold";
    busLink.style.color = "#4CAF50";

    busLink.addEventListener("click", async (e) => {
      e.preventDefault();

      busLink.textContent = "Traveling...";
      busLink.style.color = "#FF9800";

      try {
        await travel(goValue, csrfToken);
        location.reload();
      } catch (error) {
        console.error("[boss-quick-travel] Travel failed:", error);
        busLink.textContent = "Police Bus";
        busLink.style.color = "";
        alert("Travel failed. Please try again.");
      }
    });
  });
}

function removeBossQuickTravel(): void {
  document.body.dataset.bossQuickTravelActive = "false";

  document.querySelectorAll<HTMLAnchorElement>('a[href="javascript:void(0);"]').forEach((link) => {
    link.href = "bus.php";
    link.style.fontWeight = "";
    link.style.color = "";
    link.title = "";
  });
}

export async function setup(): Promise<void> {
  const enabled = await storage.get<boolean>(BOSS_QUICK_TRAVEL_STORAGE_KEY);
  if (!enabled) return;
  initBossQuickTravel();
}

browser.runtime.onMessage.addListener((msg) => {
  if (msg.type === "BOSS_QUICK_TRAVEL_TOGGLE") {
    if (msg.enabled) initBossQuickTravel();
    else removeBossQuickTravel();
  }
});

browser.storage.onChanged.addListener((changes) => {
  if (changes[BOSS_QUICK_TRAVEL_STORAGE_KEY]) {
    if (changes[BOSS_QUICK_TRAVEL_STORAGE_KEY].newValue) initBossQuickTravel();
    else removeBossQuickTravel();
  }
});