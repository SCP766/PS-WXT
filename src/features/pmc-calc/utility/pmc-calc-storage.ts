import { storage } from "@/src/utility/storage";
import {
    PMC_CALC_DEFAULT_POINT_PER_AWAKE,
  PMC_CALC_POINT_PER_AWAKE_KEY,
} from "../constants";

export const pmcCalcStorage = {
  async getPointPerAwake(): Promise<number> {
    return (
      (await storage.get<number>(PMC_CALC_POINT_PER_AWAKE_KEY) ?? PMC_CALC_DEFAULT_POINT_PER_AWAKE) 
    );
  },

  async setPointPerAwake(value: number): Promise<void> {
    await storage.set(PMC_CALC_POINT_PER_AWAKE_KEY, value);
  },
};