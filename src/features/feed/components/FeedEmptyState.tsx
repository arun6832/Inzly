"use client";

import { Lightbulb, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function FeedEmptyState() {
  return (
    <section aria-labelledby="feed-empty-title" className="w-full space-y-5 rounded-3xl border border-white/[0.08] bg-[#121218] p-7 text-center shadow-xl sm:p-10">
      <div aria-hidden="true" className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-lime-200/15 bg-lime-200/[0.07] text-lime-200 sm:h-20 sm:w-20">
        <Lightbulb className="h-8 w-8" strokeWidth={1.5} />
      </div>
      <div className="space-y-2">
        <h2 id="feed-empty-title" className="text-xl font-semibold tracking-tight text-white sm:text-2xl">No fresh ideas right now</h2>
        <p className="mx-auto max-w-sm text-sm leading-6 text-zinc-400">You’re all caught up. Check again for new ideas from the community.</p>
      </div>
      <Button
        type="button"
        onClick={() => window.location.reload()}
        className="min-h-11 w-full rounded-full bg-lime-200 px-6 font-semibold text-zinc-950 hover:bg-lime-100 sm:w-auto"
      >
        <RefreshCw aria-hidden="true" className="mr-2 h-4 w-4" /> Refresh feed
      </Button>
    </section>
  );
}
