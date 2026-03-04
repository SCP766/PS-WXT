import { PSHeaderBar } from "@/src/components/header-bar";
import bg from "@/assets/images/main-background-skin.jpg";
import author from "@/assets/images/455582.png";
import "./App.css";
import { PopupPage } from "@/src/pages/popup-page/popup-page";

function App() {
  const handleClick = () => {
    alert("test");
  };

  return (
    <>
      <div
        className="w-[275px] h-[140px] bg-cover bg-center"
        style={{ backgroundImage: `url(${bg})` }}
      >
        <PSHeaderBar>
          <div className="flex items-center">
            <span className="font-prison mr-[8px]">Prisonsnuggle by</span>
            <img className="" src={author} />
          </div>
        </PSHeaderBar>
        <PopupPage />
      </div>
    </>
  );
}

export default App;
