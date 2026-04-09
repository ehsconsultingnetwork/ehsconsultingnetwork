"use client";

import { useState, useTransition } from "react";
import { acceptBid, rejectBid } from "@/actions/bids";

export function BidActions({ bidId, onAccepted }: { bidId: string; onAccepted?: () => void }) {
  const [isPending, startTransition] = useTransition();
  const [mode, setMode] = useState<"idle" | "confirm_accept" | "reject">("idle");
  const [reason, setReason] = useState("");

  function handleAccept() {
    startTransition(async () => {
      await acceptBid(bidId);
      onAccepted?.();
    });
  }

  function handleReject() {
    startTransition(async () => {
      await rejectBid(bidId, reason || undefined);
      setMode("idle");
      setReason("");
    });
  }

  if (mode === "confirm_accept") {
    return (
      <div className="bg-aqua/5 border border-aqua/30 rounded-[var(--radius-default)] p-4 space-y-3">
        <p className="text-sm font-display font-semibold text-text-primary">
          Accept this bid?
        </p>
        <p className="text-xs text-text-secondary leading-relaxed">
          This will reject all other pending bids and move the job to{" "}
          <span className="font-semibold text-text-primary">In Progress</span>. This cannot be undone.
        </p>
        <div className="flex gap-2">
          <button
            onClick={handleAccept}
            disabled={isPending}
            className="flex-1 px-4 py-2 bg-aqua text-white font-display text-sm font-semibold rounded-[var(--radius-default)] hover:bg-aqua-bright disabled:opacity-50 transition-colors"
          >
            {isPending ? "Accepting..." : "Yes, Accept Bid"}
          </button>
          <button
            onClick={() => setMode("idle")}
            disabled={isPending}
            className="px-4 py-2 border border-border text-text-muted font-display text-sm font-semibold rounded-[var(--radius-default)] hover:bg-bg-card transition-colors"
          >
            Cancel
          </button>
        </div>
      </div>
    );
  }

  if (mode === "reject") {
    return (
      <div className="bg-bg-secondary border border-border rounded-[var(--radius-default)] p-4 space-y-2">
        <textarea
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          placeholder="Optional: explain why (the consultant will see this)"
          rows={2}
          className="w-full px-3 py-2 text-sm bg-bg-card border border-border rounded-lg focus:outline-none focus:border-red-400"
        />
        <div className="flex gap-2">
          <button
            onClick={handleReject}
            disabled={isPending}
            className="flex-1 px-4 py-2 bg-red-500 text-white font-display text-sm font-semibold rounded-[var(--radius-default)] hover:bg-red-600 disabled:opacity-50 transition-colors"
          >
            {isPending ? "Rejecting..." : "Confirm Reject"}
          </button>
          <button
            onClick={() => { setMode("idle"); setReason(""); }}
            disabled={isPending}
            className="px-4 py-2 border border-border text-text-muted font-display text-sm font-semibold rounded-[var(--radius-default)] hover:bg-bg-card transition-colors"
          >
            Cancel
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex gap-2">
      <button
        onClick={() => setMode("confirm_accept")}
        disabled={isPending}
        className="flex-1 px-4 py-2 bg-aqua text-white font-display text-sm font-semibold rounded-[var(--radius-default)] hover:bg-aqua-bright disabled:opacity-50 transition-colors"
      >
        Accept Bid
      </button>
      <button
        onClick={() => setMode("reject")}
        disabled={isPending}
        className="flex-1 px-4 py-2 border border-red-200 text-red-600 font-display text-sm font-semibold rounded-[var(--radius-default)] hover:bg-red-50 transition-colors"
      >
        Reject
      </button>
    </div>
  );
}
