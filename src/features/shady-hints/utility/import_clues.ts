import { ClueEntry } from "@/src/types/clue-entry";
import { shadyHintsStorage } from "../utility/clue_storage";

export const importClues = async (file: File): Promise<void> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = async (e) => {
      try {
        const json = JSON.parse(e.target?.result as string);

        if (!Array.isArray(json)) {
          throw new Error("Invalid JSON format");
        }

        for (const clue of json) {
          const processedClue: ClueEntry = {
            ...clue,
            cost: clue.cost
              ? typeof clue.cost === "string"
                ? parseFloat(clue.cost.replace(/[$,]/g, ""))
                : clue.cost
              : null,
            location: Array.isArray(clue.location) ? clue.location : [],
            drops: Array.isArray(clue.drops) ? clue.drops : [],
          };

          await shadyHintsStorage.addClueEntry(processedClue);
        }

        resolve();
      } catch (error) {
        reject(error);
      }
    };

    reader.onerror = () => {
      reject(new Error("Failed to read file"));
    };

    reader.readAsText(file);
  });
};
