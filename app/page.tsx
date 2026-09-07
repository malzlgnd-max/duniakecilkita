"use client";

import { useState } from "react";
import FlowerLoadingScreen from "@/components/templates/demo/FlowerLoadingScreen";
import TransitionFlower from "@/components/templates/demo/transitionflower";
import DuniaKecilKita from "@/components/templates/demo/DuniaKecilKita";

export default function DemoPage() {
  const [stage, setStage] = useState<"loading" | "done">("loading");
  const [overlay, setOverlay] = useState<"idle" | "rising" | "leaving">("idle");

  const handleLoadComplete = () => {
    setStage("done");
    setOverlay("rising");
    setTimeout(() => setOverlay("leaving"), 3200);
  };

  return (
    <>
      {stage === "loading" && (
        <FlowerLoadingScreen onComplete={handleLoadComplete} />
      )}
      {stage === "done" && <DuniaKecilKita />}
      {(overlay === "rising" || overlay === "leaving") && (
        <TransitionFlower
          leaving={overlay === "leaving"}

        />
      )}
    </>
  );
}