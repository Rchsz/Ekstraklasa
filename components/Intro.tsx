"use client";
import { useEffect, useState } from "react";
import LogoMark from "./LogoMark";

// Animacja wejścia: znak się obraca, rozmywa i odsłania stronę.
// Pokazujemy ją raz na sesję, można ją pominąć kliknięciem lub klawiszem.
export default function Intro() {
  const [state, setState] = useState<"playing" | "leaving" | "done">("playing");

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (sessionStorage.getItem("introSeen") || reduced) {
      setState("done");
      return;
    }
    sessionStorage.setItem("introSeen", "1");
    const t1 = setTimeout(() => setState("leaving"), 1900);
    const t2 = setTimeout(() => setState("done"), 2600);
    const skip = () => setState("done");
    window.addEventListener("keydown", skip);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      window.removeEventListener("keydown", skip);
    };
  }, []);

  if (state === "done") return null;
  return (
    <div className={`intro ${state === "leaving" ? "intro--leaving" : ""}`} onClick={() => setState("done")}>
      <div className="intro__mark">
        <LogoMark size={132} />
      </div>
      <p className="intro__hint">kliknij, aby pominąć</p>
    </div>
  );
}
