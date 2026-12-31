"use client";

import { useEffect, useState } from "react";
import { Icon } from "./Icon";

type Status = "idle" | "copied" | "failed";

const labels: Record<Status, string> = {
  idle: "Copy email",
  copied: "Email copied",
  failed: "Couldn't copy. Select the address instead.",
};

export function CopyEmail({ email }: { email: string }) {
  const [status, setStatus] = useState<Status>("idle");

  useEffect(() => {
    if (status === "idle") return;
    const timer = setTimeout(() => setStatus("idle"), 2500);
    return () => clearTimeout(timer);
  }, [status]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setStatus("copied");
    } catch {
      setStatus("failed");
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={copy}
        className="flex min-h-14 items-center gap-2.5 rounded-xl px-4 font-semibold hover:bg-white/10 active:bg-white/15"
      >
        <Icon id={status === "copied" ? "check" : "copy"} className="size-5 shrink-0" />
        {labels[status]}
      </button>
      <span role="status" className="sr-only">
        {status === "idle" ? "" : labels[status]}
      </span>
    </>
  );
}
