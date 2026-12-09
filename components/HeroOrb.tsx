"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";

const HeroScene = dynamic(() => import("./HeroScene"), { ssr: false });

// Loads the 3D scene only on wide screens without reduced-motion, after the page is interactive.
export function HeroOrb({ className = "" }: { className?: string }) {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const ok = matchMedia("(min-width: 1280px) and (prefers-reduced-motion: no-preference)");
    const update = () => setShow(ok.matches);
    update();
    ok.addEventListener("change", update);
    return () => ok.removeEventListener("change", update);
  }, []);
  return <div className={`pointer-events-none aspect-square ${className}`}>{show && <HeroScene />}</div>;
}
