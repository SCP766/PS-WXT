import { ClueEntry } from "@/src/types/clue-entry";
import { storage } from "@/src/utility/storage";
import { shadyHintsStorage } from "../utility/clue_storage";
import { SHADY_HINTS_ENABLED_KEY } from "../constants";

let clueAnswers: Array<ClueEntry> = [];

export function initShadyHints() {
  if (document.body.dataset.shadyHintsActive === "true") return;
  document.body.dataset.shadyHintsActive = "true";

  document
    .querySelectorAll(".clueContainer")
    .forEach(function processContainer(container) {
      const clueSpan: HTMLSpanElement | null =
        container.querySelector(".clue > span");
      if (!clueSpan || container.querySelector(".injectedAnswer")) return;

      let clueText = "";
      clueSpan.childNodes.forEach(function processNode(node) {
        if (node.nodeType === Node.TEXT_NODE) {
          clueText += node.textContent;
        }
      });
      clueSpan.style.display = "block";
      clueText = clueText.trim().replace(/\s+/g, " ");

      const answerObj = clueAnswers.find((entry) => entry.clue === clueText);
      if (!answerObj) return;

      const colDiv = document.createElement("div");
      colDiv.className = "col";
      colDiv.style.display = "block";
      colDiv.style.textAlign = "left";
      colDiv.appendChild(clueSpan);

      const answerEl = document.createElement("div");
      answerEl.className = "injectedAnswer";
      answerEl.textContent = answerObj.answer;

      answerEl.style.background = "linear-gradient(270deg, gold, orange, gold)";
      answerEl.style.backgroundSize = "400% 400%";
      answerEl.style.backgroundClip = "text";
      answerEl.style.webkitTextFillColor = "transparent";
      answerEl.style.fontFamily = "'Nanum Pen Script', cursive";
      answerEl.style.marginTop = "5px";
      answerEl.style.fontSize = "24px";
      answerEl.style.fontWeight = "bold";
      answerEl.style.textShadow = "0 0 2px #00000014, 0 0 2px #0000002e";
      answerEl.style.display = "inline-block";
      answerEl.style.textAlign = "left";

      answerEl.animate(
        [
          { backgroundPosition: "0% 50%" },
          { backgroundPosition: "100% 50%" },
          { backgroundPosition: "0% 50%" },
        ],
        { duration: 3000, iterations: Infinity }
      );

      const tooltip = [];
      if (answerObj.cost !== null) {
        tooltip.push("Cost: " + answerObj.cost);
      }
      if (answerObj.location && answerObj.location.length) {
        tooltip.push("Location:<br> - " + answerObj.location.join("<br> - "));
      }

      answerEl.setAttribute("data-tippy-content", tooltip.join("<br>"));
      answerEl.classList.add("hasTooltip");

      colDiv.appendChild(answerEl);
      const clueDiv = container.querySelector(".clue");
      if (!clueDiv) return;
      clueDiv.insertBefore(colDiv, clueDiv.firstChild);
    });
}

function removeShadyHints() {}

export async function setup() {
  const shadyHintsEnabled = await storage.get<boolean>(SHADY_HINTS_ENABLED_KEY);
  if (!shadyHintsEnabled) {
    return;
  }

  clueAnswers = await shadyHintsStorage.getClueAnswers();
  if (clueAnswers.length === 0) {
    return;
  }

  initShadyHints();
}

browser.runtime.onMessage.addListener((msg) => {
  if (msg.type === "SHADY_HINTS_TOGGLE") {
    if (msg.enabled) initShadyHints();
    else removeShadyHints();
  }
});

browser.storage.onChanged.addListener((changes) => {
  if (changes.shadyHintsEnabled) {
    const enabled = changes.shadyHintsEnabled.newValue;
    if (enabled) initShadyHints();
    else removeShadyHints();
  }
});

