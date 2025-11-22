"use client";

import type { OpportunitySourceResult } from "@/lib/opportunity-types";
import { formatDistanceToNow } from "date-fns";

const reliabilityCopy: Record<
  NonNullable<OpportunitySourceResult["source"]["reliability"]>,
  string
> = {
  official: "Official",
  "trusted-media": "Trusted Media",
  community: "Community Curated",
};

export function SourceStatus({
  sources,
}: {
  sources: OpportunitySourceResult[];
}) {
  return (
    <div className="space-y-4">
      <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
        Live data sources
      </h2>
      <div className="grid gap-4 sm:grid-cols-2">
        {sources.map((item) => (
          <div
            key={item.source.id}
            className="rounded-2xl border border-slate-200/70 bg-white/70 p-4 shadow-sm backdrop-blur dark:border-white/10 dark:bg-slate-900/60"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <a
                  href={item.source.homepage}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm font-semibold text-slate-900 hover:text-slate-600 dark:text-slate-100 dark:hover:text-slate-300"
                >
                  {item.source.label}
                </a>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  {item.source.description}
                </p>
              </div>
              <span className="rounded-full bg-slate-900/5 px-2 py-1 text-[10px] font-semibold uppercase tracking-wide text-slate-500 dark:bg-white/10 dark:text-slate-300">
                {reliabilityCopy[item.source.reliability]}
              </span>
            </div>
            <div className="mt-4 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <span>
                {item.error
                  ? `Last attempt failed: ${item.error}`
                  : `${item.items.length} curated items`}
              </span>
              <span>
                Updated{" "}
                {formatDistanceToNow(new Date(item.fetchedAt), {
                  addSuffix: true,
                })}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
