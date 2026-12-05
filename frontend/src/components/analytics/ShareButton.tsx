"use client";

import { Check, Share2 } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";

type ShareState = "idle" | "copied" | "manual";

/** Copies this page's address. Nothing is uploaded: the report is the page itself. */
export function ShareButton() {
  const [state, setState] = useState<ShareState>("idle");

  useEffect(() => {
    if (state !== "copied") return;
    const timer = setTimeout(() => setState("idle"), 2500);
    return () => clearTimeout(timer);
  }, [state]);

  const share = async () => {
    try {
      // Some browsers (or an http page) have no clipboard: fall through to the note.
      if (!navigator.clipboard) throw new Error("No clipboard");
      await navigator.clipboard.writeText(window.location.href);
      setState("copied");
    } catch {
      setState("manual");
    }
  };

  return (
    <>
      <Button icon={state === "copied" ? Check : Share2} onClick={share}>
        {state === "copied" ? "Link copied" : "Share report"}
      </Button>
      <p role="status" className="w-full text-xs leading-4 text-muted empty:hidden sm:text-right">
        {state === "manual" ? "Your browser did not let Rubrix copy. Copy the link from the address bar instead." : ""}
      </p>
    </>
  );
}
