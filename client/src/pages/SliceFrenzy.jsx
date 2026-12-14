import { useEffect } from "react";
import GameContainer from "../components/GameContainer";

export default function SliceFrenzy() {

  useEffect(() => {
    // Save current background
    const bodyBg = document.body.style.backgroundColor;
    const htmlBg = document.documentElement.style.backgroundColor;

    // Make browser background black while game is active
    document.body.style.backgroundColor = "#000";
    document.documentElement.style.backgroundColor = "#000";

    return () => {
      // Restore previous background
      document.body.style.backgroundColor = bodyBg;
      document.documentElement.style.backgroundColor = htmlBg;
    };
  }, []);

  return (
    <div
      style={{
        width: "100%",
        height: "100vh",
        background: "#000",
        overflow: "hidden"
      }}
    >
      <GameContainer />
    </div>
  );
}