"use client";

import { useState, useTransition } from "react";
import { approveJob, rejectJob } from "@/actions/jobs";

export function JobAdminActions({ jobId }: { jobId: string }) {
  const [isPending, startTransition] = useTransition();
  const [showReject, setShowReject] = useState(false);
  const [reason, setReason] = useState("");

  function handleApprove() {
    startTransition(async () => {
      await approveJob(jobId);
    });
  }

  function handleReject() {
    if (!reason.trim()) return;
    startTransition(async () => {
      await rejectJob(jobId, reason);
      setShowReject(false);
      setReason("");
    });
  }

  if (showReject) {
    return (
      <div className="space-y-2">
        <textarea
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          placeholder="Reason for rejection..."
          className="w-full px-3 py-2 text-sm bg-bg-secondary border border-border rounded-lg focus:outline-none focus:border-red-400"
          rows={2}
        />
        <div className="flex gap-2">
          <button
            onClick={handleReject}
            disabled={isPending || !reason.trim()}
            className="flex-1 px-3 py-1.5 bg-red-500 text-white font-display text-xs font-semibold rounded hover:bg-red-600 disabled:opacity-50"
          >
            {isPending ? "Rejecting…" : "Confirm Reject"}
          </button>
          <button
            onClick={() => {
              setShowReject(false);
              setReason("");
            }}
            disabled={isPending}
            className="px-3 py-1.5 border border-border text-text-muted font-display text-xs font-semibold rounded hover:bg-bg-secondary disabled:opacity-50"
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
        onClick={handleApprove}
        disabled={isPending}
        className="flex-1 px-3 py-1.5 bg-aqua text-white font-display text-xs font-semibold rounded hover:bg-aqua-bright disabled:opacity-50 transition-colors"
      >
        {isPending ? "Approving…" : "Approve"}
      </button>
      <button
        onClick={() => setShowReject(true)}
        disabled={isPending}
        className="flex-1 px-3 py-1.5 border border-red-200 text-red-600 font-display text-xs font-semibold rounded hover:bg-red-50 disabled:opacity-50 transition-colors"
      >
        Reject
      </button>
    </div>
  );
}
