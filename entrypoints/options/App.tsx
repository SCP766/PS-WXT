import { AboutPage } from "@/src/pages/option-page/about/about-page";
import { HomePage } from "@/src/pages/option-page/home/home-page";
import { HashRouter, Link, Route, Routes } from "react-router-dom";
import bg from "@/assets/images/main-background-skin.jpg";
import author from "@/assets/images/455582.png";
import { PSSidebar } from "@/src/components/sidebar";
import { ShadyHintsSettingsPage } from "@/src/features/shady-hints/pages/shady-hints-settings";
import { PmcCalcSettingsPage } from "@/src/features/pmc-calc/pages/pmc-calc-settings";
import { BossfightQuickInviteSettingsPage } from "@/src/features/bossfight-quick-invite/pages/bossfight-quick-invite-settings";
import { DocsPage } from "@/src/pages/option-page/docs/docs-page";
function App() {
  return (
    <HashRouter>
      <div
        className="bg-cover bg-center w-full h-[100vh] flex justify-center p-[10px]"
        style={{ backgroundImage: `url(${bg})` }}
      >
        <div className="w-[997px] h-full border-[1px] border-[#0d0c09] bg-[#676550] flex flex-col">
          <div className="flex justify-center items-center p-[8px]">
            <span className="font-prison text-[#96926f] text-lg font-bold">
              Prisonsnuggle by
            </span>
            <img className="h-[19px] w-auto ml-[8px]" src={author} />
          </div>
          <div className="flex flex-row flex-1 min-h-0">
            <PSSidebar />
            <main className="main-container w-full h-full">
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route
                  path="/shady-hints"
                  element={<ShadyHintsSettingsPage />}
                />
                <Route path="/pmc-calc" element={<PmcCalcSettingsPage />} />
                <Route
                  path="/bossfight-quick-invite"
                  element={<BossfightQuickInviteSettingsPage />}
                />
                <Route path="/docs" element={<DocsPage />} />
                <Route path="/about" element={<AboutPage />} />
              </Routes>
            </main>
          </div>
        </div>
      </div>
    </HashRouter>
  );
}

export default App;
