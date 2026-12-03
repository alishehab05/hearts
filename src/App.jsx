import React, { useLayoutEffect } from "react";
import AhdHeart from "./components/AhdHeart.jsx";
import GoldCursor from "./components/GoldCursor.jsx";

export default function App() {
  useLayoutEffect(() => {
    const fontLink = document.createElement("link");
    fontLink.rel = "stylesheet";
    fontLink.href =
      "https://fonts.googleapis.com/css2?family=Aref+Ruqaa:wght@700&display=swap";
    document.head.appendChild(fontLink);

    return () => fontLink.remove();
  }, []);

  return (
    <main className="love-letter">
      <AhdHeart />
      <GoldCursor />
    </main>
  );
}
