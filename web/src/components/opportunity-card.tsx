"use client";

import { formatDistanceToNow } from "date-fns";
import type { Opportunity } from "@/lib/opportunity-types";

const focusStyles: Record<
  Opportunity["focus"],
  { label: string; gradient: string; badge: string }
> = {
  "european-scholarship": {
    label: "EU Scholarship",
    gradient: "from-sky-500/15 via-sky-500/5 to-indigo-500/10 dark:from-sky-400/10 dark:via-sky-500/5 dark:to-indigo-400/10",
    badge:
      "bg-sky-500/10 text-sky-600 border border-sky-500/30 dark:bg-sky-400/10 dark:text-sky-200",
  },
  "algeria-internship": {
    label: "Algeria Internship",
    gradient:
      "from-emerald-500/15 via-emerald-500/5 to-teal-500/10 dark:from-emerald-400/10 dark:via-emerald-500/5 dark:to-teal-400/10",
    badge:
      "bg-emerald-500/10 text-emerald-600 border border-emerald-500/30 dark:bg-emerald-400/10 dark:text-emerald-200",
  },
};

const tagStyle: Record<string, string> = {
  funded:
    "bg-amber-500/15 text-amber-700 border border-amber-500/30 dark:bg-amber-400/10 dark:text-amber-200",
  masters:
    "bg-indigo-500/15 text-indigo-600 border border-indigo-500/30 dark:bg-indigo-400/10 dark:text-indigo-200",
  phd: "bg-purple-500/15 text-purple-600 border border-purple-500/30 dark:bg-purple-400/10 dark:text-purple-200",
  undergraduate:
    "bg-blue-500/15 text-blue-600 border border-blue-500/30 dark:bg-blue-400/10 dark:text-blue-200",
  professional:
    "bg-fuchsia-500/15 text-fuchsia-600 border border-fuchsia-500/30 dark:bg-fuchsia-400/10 dark:text-fuchsia-200",
  research:
    "bg-cyan-500/15 text-cyan-600 border border-cyan-500/30 dark:bg-cyan-400/10 dark:text-cyan-200",
  technical:
    "bg-emerald-500/15 text-emerald-600 border border-emerald-500/30 dark:bg-emerald-400/10 dark:text-emerald-200",
  remote:
    "bg-slate-500/15 text-slate-600 border border-slate-500/30 dark:bg-slate-400/10 dark:text-slate-200",
  "short-term":
    "bg-rose-500/15 text-rose-600 border border-rose-500/30 dark:bg-rose-400/10 dark:text-rose-200",
};

const typeBadge: Record<Opportunity["type"], string> = {
  scholarship:
    "bg-blue-500/10 text-blue-700 dark:bg-blue-500/15 dark:text-blue-100",
  internship:
    "bg-emerald-500/10 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-100",
};

const stripHtml = (value: string) => value.replace(/<[^>]+>/g, "");

export function OpportunityCard({ opportunity }: { opportunity: Opportunity }) {
  const focusStyle = focusStyles[opportunity.focus];
  const publishedLabel = opportunity.publishedAt
    ? formatDistanceToNow(new Date(opportunity.publishedAt), { addSuffix: true })
    : "Recently added";

  const headline = stripHtml(opportunity.title);
  const summary = stripHtml(opportunity.summary);

  return (
    <article
      className={`relative overflow-hidden rounded-3xl border border-white/10 bg-white/80 shadow-lg ring-1 ring-black/5 backdrop-blur transition hover:-translate-y-0.5 hover:shadow-xl dark:border-white/5 dark:bg-slate-900/70 ${focusStyle.gradient}`}
    >
      <div className="grid gap-4 p-6 md:grid-cols-[1fr,auto] md:items-start md:gap-6">
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-wide ${typeBadge[opportunity.type]}`}
            >
              {opportunity.type === "scholarship" ? "Scholarship/Fellowship" : "Internship"}
            </span>
            <span
              className={`rounded-full px-3 py-1 text-xs font-semibold tracking-wide ${focusStyle.badge}`}
            >
              {focusStyle.label}
            </span>
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {publishedLabel}
            </span>
          </div>
          <div className="space-y-3">
            <h3 className="text-xl font-semibold leading-tight text-slate-900 dark:text-slate-50">
              {headline}
            </h3>
            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {summary || "No summary supplied by source."}
            </p>
          </div>
          {opportunity.tags.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {opportunity.tags.map((tag) => (
                <span
                  key={tag}
                  className={`rounded-full px-3 py-1 text-xs font-medium capitalize ${tagStyle[tag] ?? "bg-slate-200 text-slate-700 dark:bg-slate-800/80 dark:text-slate-300"}`}
                >
                  {tag.replace("-", " ")}
                </span>
              ))}
            </div>
          )}
          {(opportunity.details.deadline ||
            opportunity.details.funding ||
            opportunity.details.location) && (
            <dl className="grid gap-3 text-sm text-slate-600 dark:text-slate-300 sm:grid-cols-3">
              {opportunity.details.deadline && (
                <div>
                  <dt className="font-semibold text-slate-500 dark:text-slate-400">
                    Deadline
                  </dt>
                  <dd>{opportunity.details.deadline}</dd>
                </div>
              )}
              {opportunity.details.funding && (
                <div>
                  <dt className="font-semibold text-slate-500 dark:text-slate-400">
                    Funding
                  </dt>
                  <dd>{opportunity.details.funding}</dd>
                </div>
              )}
              {opportunity.details.location && (
                <div>
                  <dt className="font-semibold text-slate-500 dark:text-slate-400">
                    Location
                  </dt>
                  <dd>{opportunity.details.location}</dd>
                </div>
              )}
            </dl>
          )}
        </div>
        <div className="flex flex-col items-end justify-between gap-4">
          <div className="text-right text-sm text-slate-500 dark:text-slate-400">
            <div className="font-semibold text-slate-700 dark:text-slate-200">
              {opportunity.source}
            </div>
            <div className="text-xs">Score {opportunity.score.toFixed(1)}</div>
          </div>
          <a
            href={opportunity.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center rounded-full bg-slate-900 px-5 py-2 text-sm font-semibold text-white transition hover:bg-slate-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-500 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white"
          >
            View details
          </a>
        </div>
      </div>
    </article>
  );
}
