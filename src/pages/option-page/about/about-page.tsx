import { PSHeaderBar } from "@/src/components/header-bar";
import avatar from "@/assets/images/455582.png";

const VERSION = __APP_VERSION__;

export const AboutPage = () => {
  return (
    <div className="p-[0_12px_0_12px] h-full flex flex-col">
      <PSHeaderBar className="mb-[8px]">About</PSHeaderBar>

      {/* Author Card */}
      <div className="bg-[#62624c] rounded-[5px] p-[16px] mb-[8px] flex flex-row items-center gap-[16px]">
        <img
          src={avatar}
          alt="Author avatar"
          className="h-[19px] w-auto ml-[8px]"
        />
        <div className="flex flex-col gap-[4px]">
          <span className="font-prison font-bold text-[#96926f] text-[16px]">
            nickka
          </span>
          <span className="text-[12px] text-[#141207] italic">
            Author & Developer
          </span>
          <a
            href="https://prisonstruggle.com/profiles.php?id=45"
            target="_blank"
            rel="noreferrer"
            className="text-[12px] text-[#96926f] hover:underline"
          >
            🔗 View Prisoner Profile
          </a>
        </div>
        <div className="ml-auto text-right flex flex-col gap-[2px]">
          <span className="text-[11px] text-[#96926f] font-bold">
            v{VERSION}
          </span>
          <span className="text-[10px] text-[#96926f] italic opacity-70">
            Prisonsnuggle
          </span>
        </div>
      </div>

      {/* Description */}
      <div className="bg-[#62624c] rounded-[5px] p-[12px_16px] mb-[8px]">
        <p className="font-prison font-bold text-[#96926f] text-[13px] mb-[6px]">
          What is Prisonsnuggle?
        </p>
        <p className="text-[12px] text-[#141207] leading-[18px]">
          Prisonsnuggle is a browser extension for PrisonStruggle and
          JailStruggle that adds quality-of-life features to improve your
          gameplay experience. Features include Shady Hints for drug clue
          solving, PMC Calc for inventory management, Enemy Sorting, Boss Quick
          Travel, and the Bossfight Invite Manager.
        </p>
      </div>

      {/* Links */}
      <PSHeaderBar className="mb-[8px]">Links</PSHeaderBar>
      <div className="flex flex-col gap-[8px]">
        <a
          href="https://github.com/SCP766"
          target="_blank"
          rel="noreferrer"
          className="bg-[#62624c] rounded-[5px] p-[12px_16px] flex flex-row items-center gap-[12px] hover:bg-[#6e6d56] cursor-pointer no-underline"
        >
          <span className="text-lg">🐙</span>
          <div className="flex flex-col">
            <span className="font-bold text-[12px] text-[#96926f]">GitHub</span>
            <span className="text-[11px] text-[#141207] italic">
              github.com/SCP766
            </span>
          </div>
        </a>

        <div className="bg-[#62624c] rounded-[5px] p-[12px_16px] flex flex-row items-center gap-[12px]">
          <span className="text-lg">💬</span>
          <div className="flex flex-col">
            <span className="font-bold text-[12px] text-[#96926f]">
              Discord
            </span>
            <span
              className="text-[11px] text-[#141207] italic cursor-pointer hover:text-[#96926f]"
              onClick={() =>
                navigator.clipboard.writeText("767587725376880661")
              }
              title="Click to copy Discord ID"
            >
              swansong7489 — click to copy ID
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
