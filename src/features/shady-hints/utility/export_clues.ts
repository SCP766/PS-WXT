import type { ClueEntry } from "@/src/types/clue-entry";

export const exportClues = (clues: ClueEntry[]) => {
  const dataStr = JSON.stringify(clues, null, 2);
  const dataBlob = new Blob([dataStr], { type: "application/json" });
  const url = URL.createObjectURL(dataBlob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "shady-hints-clues.json";
  link.click();
  URL.revokeObjectURL(url);
};
