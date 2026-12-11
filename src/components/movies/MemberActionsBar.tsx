"use client";

import { useState } from "react";
import { Bookmark, CheckCircle2, Heart } from "lucide-react";
import type { MemberListType } from "@/types/kurmovie";

export function MemberActionsBar({
  movieId,
  initialLists,
}: {
  movieId: number;
  initialLists: Record<MemberListType, number[]>;
}) {
  const [lists, setLists] = useState(initialLists);
  const [busy, setBusy] = useState<MemberListType | null>(null);

  async function toggle(listType: MemberListType) {
    setBusy(listType);
    try {
      const res = await fetch("/api/lists/member", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ movie_id: movieId, list_type: listType }),
      });
      if (res.ok) {
        const data = (await res.json()) as { lists: Record<MemberListType, number[]> };
        setLists(data.lists);
      }
    } finally {
      setBusy(null);
    }
  }

  const buttons: Array<{ type: MemberListType; label: string; Icon: typeof Bookmark }> = [
    { type: "watchlist", label: "Watchlist", Icon: Bookmark },
    { type: "watched", label: "Watched", Icon: CheckCircle2 },
    { type: "favourites", label: "Favourite", Icon: Heart },
  ];

  return (
    <div className="flex flex-wrap gap-2">
      {buttons.map(({ type, label, Icon }) => {
        const active = lists[type]?.includes(movieId);
        return (
          <button
            key={type}
            type="button"
            disabled={busy === type}
            onClick={() => toggle(type)}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
              active
                ? "border-[var(--km-accent)] bg-[var(--km-accent)] text-[var(--km-accent-contrast)]"
                : "border-[var(--km-border)] bg-[var(--km-bg-elevated)] text-[var(--km-text)] hover:border-[var(--km-border-strong)]"
            }`}
          >
            <Icon className="h-3.5 w-3.5" aria-hidden="true" />
            {active ? `${label} ✓` : label}
          </button>
        );
      })}
    </div>
  );
}
