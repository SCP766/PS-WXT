import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { PSHeaderBar } from "@/src/components/header-bar";
import { PSButton } from "@/src/components/button";
import { PSInput } from "@/src/components/input";
import { pmcCalcStorage } from "../utility/pmc-calc-storage";
import { PMC_CALC_DEFAULT_POINT_PER_AWAKE, PMC_CALC_POINT_PER_AWAKE_KEY } from "../constants";

type PmcCalcFormData = {
  pointPerAwake: number;
};

export const PmcCalcSettingsPage = () => {
  const [saved, setSaved] = useState(false);
  const [loaded, setLoaded] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<PmcCalcFormData>({
    defaultValues: { pointPerAwake: PMC_CALC_DEFAULT_POINT_PER_AWAKE },
  });

  useEffect(() => {
    pmcCalcStorage.getPointPerAwake().then((v) => {
      reset({ pointPerAwake: v });
      setLoaded(true);
    });
  }, []);

  const onSubmit = async (data: PmcCalcFormData): Promise<void> => {
    await pmcCalcStorage.setPointPerAwake(data.pointPerAwake);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="p-[0_12px_0_12px] h-full flex flex-col">
      <PSHeaderBar className="mb-[8px]">PMC Calc</PSHeaderBar>
      <div className="flex flex-col pl-[8px] mb-[8px]">
        <span className="font-bold">Configure your PMC calculator settings.</span>
        <span className="italic">
          Point per Awake is used to calculate total points from items sold.
        </span>
      </div>
      <PSHeaderBar className="mb-[8px]">Settings</PSHeaderBar>
      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col pl-[8px] gap-[12px]">
        <div className="flex flex-col gap-[4px]">
          <label className="block text-sm font-medium">Point per Awake</label>
          <PSInput
            type="number"
            {...register("pointPerAwake", {
              required: "Point per Awake is required",
              min: { value: 0, message: "Must be 0 or greater" },
              valueAsNumber: true,
            })}
            disabled={!loaded}
            style={{ width: "120px" }}
            placeholder="e.g. 13"
          />
          {errors.pointPerAwake && (
            <span className="text-red-500 text-sm">
              {errors.pointPerAwake.message}
            </span>
          )}
        </div>
        <div className="flex flex-row items-center gap-[12px]">
          <PSButton type="submit" disabled={!loaded || isSubmitting}>
            {isSubmitting ? "Saving..." : "Save"}
          </PSButton>
          {saved && (
            <span className="text-sm text-green-400">Saved!</span>
          )}
        </div>
      </form>
    </div>
  );
};