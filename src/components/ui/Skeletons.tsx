import React from "react";

export function ProductCardSkeleton() {
  return (
    <div className="glass-panel animate-pulse rounded-2xl p-4">
      <div className="aspect-[4/3] w-full rounded-xl bg-slate-500/15" />
      <div className="mt-4 h-3 w-20 rounded bg-slate-500/20" />
      <div className="mt-2 h-5 w-4/5 rounded bg-slate-500/20" />
      <div className="mt-2 h-4 w-2/3 rounded bg-slate-500/15" />
      <div className="mt-4 flex items-center justify-between">
        <div className="h-6 w-24 rounded bg-slate-500/20" />
        <div className="h-9 w-28 rounded-xl bg-slate-500/20" />
      </div>
    </div>
  );
}

export function StoreCardSkeleton() {
  return (
    <div className="glass-panel animate-pulse rounded-2xl p-5">
      <div className="flex items-center gap-3">
        <div className="h-14 w-14 rounded-2xl bg-slate-500/20" />
        <div className="flex-1 space-y-2">
          <div className="h-5 w-32 rounded bg-slate-500/20" />
          <div className="h-3 w-24 rounded bg-slate-500/15" />
        </div>
      </div>
      <div className="mt-4 h-12 w-full rounded bg-slate-500/15" />
      <div className="mt-5 h-10 w-full rounded-xl bg-slate-500/20" />
    </div>
  );
}
