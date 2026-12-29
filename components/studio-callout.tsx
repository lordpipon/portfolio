"use client";

import { useState } from "react";
import { ArrowUpRight, Check, Copy, MessageCircle } from "lucide-react";

export function StudioCallout() {
  const [status, setStatus] = useState("");
  const copyHandle = async () => {
    try {
      await navigator.clipboard.writeText("@piponidlo");
      setStatus("Discord username copied.");
    } catch {
      setStatus("Copy this username: @piponidlo");
    }
  };
  const copied = status === "Discord username copied.";
  return (
    <section className="studio-callout" aria-labelledby="studio-title" data-reveal>
      <h2 id="studio-title">Need help creating something?</h2>
      <div className="studio-actions">
        <a
          className="btn btn-inverse btn-large"
          href="https://studio.lordpipon.com"
          target="_blank"
          rel="noopener noreferrer"
        >
          Visit my studio <ArrowUpRight size={18} />
        </a>
        <button
          type="button"
          className="btn btn-outline btn-large"
          onClick={copyHandle}
          aria-label="Copy Discord username @piponidlo"
        >
          <MessageCircle size={18} />
          @piponidlo
          {copied ? <Check size={16} /> : <Copy size={16} />}
        </button>
      </div>
      <p className="copy-status" role="status">
        {status}
      </p>
    </section>
  );
}
