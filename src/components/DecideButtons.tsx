"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function DecideButtons({ id }: { id: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function decide(status: "approved" | "rejected") {
    setBusy(true);
    await fetch("/api/change-requests", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status, decidedBy: "admin" }),
    });
    setBusy(false);
    router.refresh();
  }

  return (
    <div className="mt-2 flex gap-2">
      <button
        onClick={() => decide("approved")}
        disabled={busy}
        className="text-xs bg-emerald-600 text-white px-2 py-1 rounded disabled:opacity-50"
      >
        Approve
      </button>
      <button
        onClick={() => decide("rejected")}
        disabled={busy}
        className="text-xs bg-red-600 text-white px-2 py-1 rounded disabled:opacity-50"
      >
        Reject
      </button>
    </div>
  );
}
