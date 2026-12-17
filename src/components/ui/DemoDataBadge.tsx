import React from "react";
import { Database, ShieldCheck, Sparkles } from "lucide-react";
import { formatDataSourceLabel } from "@/lib/format";

export function DemoDataBadge({
  source = "DEMO",
  compact = false,
}: {
  source?: string;
  compact?: boolean;
}) {
  const isVerified = source === "AFFILIATE_API" || source === "AUTHORIZED_FEED";
  const isAdmin = source === "ADMIN_MANAGED";

  return (
    <span
      title={
        isVerified
          ? "Retrieved from an authorized affiliate or merchant feed."
          : isAdmin
            ? "Curated and maintained by a CARTORBIT administrator."
            : "Development demo catalog entry. Connect authorized store APIs for live pricing."
      }
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-medium backdrop-blur-md ${
        isVerified
          ? "border-emerald-400/35 bg-emerald-500/15 text-emerald-300"
          : isAdmin
            ? "border-blue-400/35 bg-blue-500/15 text-blue-300"
            : "border-cyan-400/30 bg-cyan-500/12 text-cyan-700 dark:text-cyan-300"
      }`}
    >
      {isVerified ? (
        <ShieldCheck className="h-3 w-3 shrink-0" />
      ) : isAdmin ? (
        <Sparkles className="h-3 w-3 shrink-0" />
      ) : (
        <Database className="h-3 w-3 shrink-0" />
      )}
      {compact && source === "DEMO" ? "Demo" : formatDataSourceLabel(source)}
    </span>
  );
}
