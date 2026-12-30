"use client";

import { useState } from "react";

export function CopyView({ href, includesQuery }: { href: string; includesQuery: boolean }) {
  const [feedback, setFeedback] = useState("");
  async function copy() {
    const link = new URL(href, window.location.origin).href;
    try {
      await navigator.clipboard.writeText(link);
      setFeedback("Copied");
    } catch {
      setFeedback(link);
    }
  }
  return (
    <>
      <button type="button" onClick={copy}>
        {includesQuery ? "Copy link with search" : "Copy view link"}
      </button>
      <span role="status" className="catalog-feedback">
        {feedback === "Copied" && "Copied"}
        {feedback && feedback !== "Copied" && (
          <input aria-label="Copy this view link" readOnly value={feedback}
            onFocus={event => event.currentTarget.select()} />
        )}
      </span>
    </>
  );
}
