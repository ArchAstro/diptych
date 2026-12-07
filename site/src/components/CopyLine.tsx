import { useEffect, useState } from "react";

/** A command with a Copy button. The label swaps in place without changing width. */
export function CopyLine({ text, label = "Copy" }: { text: string; label?: string }) {
  const [state, setState] = useState<"idle" | "done" | "failed">("idle");
  useEffect(() => {
    if (state === "idle") return;
    const t = setTimeout(() => setState("idle"), 2000);
    return () => clearTimeout(t);
  }, [state]);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setState("done");
    } catch {
      setState("failed");
    }
  };
  return (
    <div className="copyline">
      <code>{text}</code>
      <button type="button" className="ctl copyline__btn" onClick={copy} aria-label={`${label}: ${text}`}>
        <span aria-hidden={state !== "idle"} data-on={state === "idle"}>{label}</span>
        <span aria-hidden={state !== "done"} data-on={state === "done"}>Copied</span>
        <span aria-hidden={state !== "failed"} data-on={state === "failed"}>Select it</span>
      </button>
      <span className="visually-hidden" role="status">{state === "done" ? "Copied to clipboard" : state === "failed" ? "Could not copy. Select the text instead." : ""}</span>
    </div>
  );
}
