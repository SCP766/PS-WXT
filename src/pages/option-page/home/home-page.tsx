import { PSCard } from "@/src/components/card";
import { PSHeaderBar } from "@/src/components/header-bar";
import { shadyHintsStorage } from "@/src/features/shady-hints/utility/clue_storage";
import { bossfightStorage } from "@/src/features/bossfight-quick-invite/utility/bossfight_storage";
import type { ClueEntry } from "@/src/types/clue-entry";
export const HomePage = () => {
  const [clueCount, setClueCount] = useState(0);
  const [quickInviteCount, setQuickInviteCount] = useState(0);

  useEffect(() => {
    const fetchData = async () => {
      const clues: ClueEntry[] = await shadyHintsStorage.getClueAnswers();
      setClueCount(clues.length);

      const quickInvites = await bossfightStorage.getSavedUsers();
      setQuickInviteCount(quickInvites.length);
    };


    fetchData();
  }, []);

  return (
    <div className="p-[0_12px_0_12px] h-full flex flex-col ">
      <PSHeaderBar className="mb-[8px]">Metrics</PSHeaderBar>
      <div className="flex flex-wrap gap-4 overflow-y-auto flex-1 min-h-0">
        <PSCard className="w-[250px] h-[100px]" title="Total Clues in DB">
          <span className="font-prison text-4xl">{clueCount}</span>
        </PSCard>
        <PSCard
          className="w-[250px] h-[100px]"
          title="Total Inmates in Quick Invites"
        >
          <span className="font-prison text-4xl">{quickInviteCount}</span>
        </PSCard>
      </div>
    </div>
  );
};
