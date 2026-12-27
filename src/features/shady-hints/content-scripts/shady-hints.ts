import type { ClueEntry } from "@/src/types/clue-entry";
import { type Cleanup, runWhileEnabled } from "@/src/utility/run-while-enabled";
import { SHADY_HINTS_ENABLED_KEY } from "../constants";
import { shadyHintsStorage } from "../utility/clue_storage";

const normalise = (text: string): string => text.trim().replace(/\s+/g, " ");

function escapeHtml(text: string): string {
  const element = document.createElement("div");
  element.textContent = text;
  return element.innerHTML;
}

/** The game renders tooltips as HTML, and clue files are shared by players. */
function tooltipHtml({ cost, location }: ClueEntry): string {
  const lines: string[] = [];
  if (cost !== null) lines.push(`Cost: ${escapeHtml(String(cost))}`);
  if (location?.length) {
    lines.push("Location:", ...location.map((l) => ` - ${escapeHtml(l)}`));
  }
  return lines.join("<br>");
}

function createAnswer(entry: ClueEntry): HTMLElement {
  const answer = document.createElement("div");
  answer.className = "injectedAnswer hasTooltip";
  answer.textContent = entry.answer;
  answer.setAttribute("data-tippy-content", tooltipHtml(entry));

  Object.assign(answer.style, {
    background: "linear-gradient(270deg, gold, orange, gold)",
    backgroundSize: "400% 400%",
    backgroundClip: "text",
    webkitTextFillColor: "transparent",
    fontFamily: "'Nanum Pen Script', cursive",
    marginTop: "5px",
    fontSize: "24px",
    fontWeight: "bold",
    textShadow: "0 0 2px #00000014, 0 0 2px #0000002e",
    display: "inline-block",
    textAlign: "left",
  });
  answer.animate(
    [
      { backgroundPosition: "0% 50%" },
      { backgroundPosition: "100% 50%" },
      { backgroundPosition: "0% 50%" },
    ],
    { duration: 3000, iterations: Infinity },
  );
  return answer;
}

function showAnswer(
  container: Element,
  answers: Map<string, ClueEntry>,
): Cleanup | null {
  const clueDiv = container.querySelector(".clue");
  const clueSpan = container.querySelector<HTMLElement>(".clue > span");
  if (!clueDiv || !clueSpan) return null;

  // Only the span's own text: the game nests other elements inside it.
  const clueText = Array.from(clueSpan.childNodes)
    .filter((node) => node.nodeType === Node.TEXT_NODE)
    .map((node) => node.textContent)
    .join("");
  const entry = answers.get(normalise(clueText));
  if (!entry) return null;

  const originalStyle = clueSpan.getAttribute("style");
  const originalNext = clueSpan.nextSibling;

  const column = document.createElement("div");
  column.className = "col";
  column.style.display = "block";
  column.style.textAlign = "left";
  clueSpan.style.display = "block";
  column.append(clueSpan, createAnswer(entry));
  clueDiv.prepend(column);

  return () => {
    clueDiv.insertBefore(clueSpan, originalNext);
    column.remove();
    if (originalStyle === null) clueSpan.removeAttribute("style");
    else clueSpan.setAttribute("style", originalStyle);
  };
}

async function enableShadyHints(): Promise<Cleanup> {
  const answers = new Map<string, ClueEntry>();
  for (const entry of await shadyHintsStorage.getClueAnswers()) {
    const key = normalise(entry.clue);
    if (!answers.has(key)) answers.set(key, entry);
  }

  const cleanups = Array.from(document.querySelectorAll(".clueContainer"))
    .map((container) => showAnswer(container, answers))
    .filter((cleanup) => cleanup !== null);

  return () => cleanups.forEach((cleanup) => cleanup());
}

export function setup(): Promise<void> {
  return runWhileEnabled(SHADY_HINTS_ENABLED_KEY, enableShadyHints);
}
