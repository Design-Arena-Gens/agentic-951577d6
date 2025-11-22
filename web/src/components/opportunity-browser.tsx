"use client";

import { useEffect, useMemo, useState } from "react";
import useSWR from "swr";
import { ManualEntryForm } from "@/components/manual-entry-form";
import { OpportunityCard } from "@/components/opportunity-card";
import { SourceStatus } from "@/components/source-status";
import { TelegramSection } from "@/components/telegram-section";
import type {
  OpportunitiesResponse,
  Opportunity,
  OpportunityFocus,
  OpportunityTag,
  OpportunityType,
} from "@/lib/opportunity-types";

const fetcher = (url: string) => fetch(url).then((res) => res.json());

const STORAGE_KEY = "agentic-opportunities-manual";

const focusFilters: { id: OpportunityFocus | "all"; label: string }[] = [
  { id: "all", label: "All" },
  { id: "european-scholarship", label: "EU Scholarships" },
  { id: "algeria-internship", label: "Algerian CS Internships" },
];

const typeFilters: { id: OpportunityType; label: string }[] = [
  { id: "scholarship", label: "Scholarships" },
  { id: "internship", label: "Internships" },
];

const scorePresets = [
  { value: 15, label: "Broad" },
  { value: 25, label: "Focused" },
  { value: 35, label: "High confidence" },
];

const sortOptions = [
  { id: "score", label: "Best matches" },
  { id: "newest", label: "Newest first" },
];

type SortMode = "score" | "newest";

export function OpportunityBrowser() {
  const { data, isLoading, error, mutate } = useSWR<OpportunitiesResponse>(
    "/api/opportunities",
    fetcher,
    {
      refreshInterval: 1000 * 60 * 30,
    },
  );

  const [focusFilter, setFocusFilter] = useState<OpportunityFocus | "all">(
    "all",
  );
  const [enabledTypes, setEnabledTypes] = useState<OpportunityType[]>([
    "scholarship",
    "internship",
  ]);
  const [minScore, setMinScore] = useState(25);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedTags, setSelectedTags] = useState<OpportunityTag[]>([]);
  const [sortMode, setSortMode] = useState<SortMode>("score");
  const [manualEntries, setManualEntries] = useState<Opportunity[]>([]);

  useEffect(() => {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    try {
      const parsed = JSON.parse(raw) as Opportunity[];
      // eslint-disable-next-line react-hooks/set-state-in-effect -- hydrate from localStorage once on mount
      setManualEntries(parsed);
    } catch (parseError) {
      console.warn("Failed to parse saved opportunities", parseError);
    }
  }, []);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(manualEntries));
  }, [manualEntries]);

  const allOpportunities = useMemo(() => {
    const remote = data?.opportunities ?? [];
    return [...remote, ...manualEntries];
  }, [data?.opportunities, manualEntries]);

  const availableTags = useMemo(() => {
    const tagCounts = new Map<OpportunityTag, number>();
    allOpportunities.forEach((item) => {
      item.tags.forEach((tag) => {
        tagCounts.set(tag, (tagCounts.get(tag) ?? 0) + 1);
      });
    });
    return Array.from(tagCounts.entries())
      .sort((a, b) => b[1] - a[1])
      .map(([tag]) => tag);
  }, [allOpportunities]);

  const filtered = useMemo(() => {
    let items = allOpportunities;

    if (focusFilter !== "all") {
      items = items.filter((item) => item.focus === focusFilter);
    }

    if (enabledTypes.length === 1) {
      items = items.filter((item) => enabledTypes.includes(item.type));
    }

    items = items.filter((item) => item.score >= minScore);

    if (searchTerm.trim()) {
      const query = searchTerm.toLowerCase();
      items = items.filter(
        (item) =>
          item.title.toLowerCase().includes(query) ||
          item.summary.toLowerCase().includes(query) ||
          item.source.toLowerCase().includes(query),
      );
    }

    if (selectedTags.length) {
      items = items.filter((item) =>
        selectedTags.every((tag) => item.tags.includes(tag)),
      );
    }

    if (sortMode === "newest") {
      items = [...items].sort((a, b) => {
        const timeA = a.publishedAt
          ? new Date(a.publishedAt).getTime()
          : Number.MIN_SAFE_INTEGER;
        const timeB = b.publishedAt
          ? new Date(b.publishedAt).getTime()
          : Number.MIN_SAFE_INTEGER;
        return timeB - timeA;
      });
    } else {
      items = [...items].sort((a, b) => b.score - a.score);
    }

    return items;
  }, [
    allOpportunities,
    enabledTypes,
    focusFilter,
    minScore,
    searchTerm,
    selectedTags,
    sortMode,
  ]);

  const handleToggleType = (type: OpportunityType) => {
    setEnabledTypes((prev) =>
      prev.includes(type)
        ? prev.filter((item) => item !== type)
        : [...prev, type],
    );
  };

  const handleTagToggle = (tag: OpportunityTag) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((item) => item !== tag) : [...prev, tag],
    );
  };

  const handleManualAdd = (opportunity: Opportunity) => {
    setManualEntries((prev) => [opportunity, ...prev]);
  };

  return (
    <div className="space-y-10">
      <section className="rounded-3xl border border-slate-200/60 bg-gradient-to-br from-slate-50 via-white to-slate-100 p-8 shadow-md backdrop-blur dark:border-white/10 dark:from-slate-950 dark:via-slate-900 dark:to-slate-900">
        <div className="flex flex-col gap-6 lg:flex-row lg:justify-between">
          <div className="max-w-xl space-y-4">
            <span className="inline-flex items-center rounded-full bg-slate-900/90 px-4 py-1 text-xs font-semibold tracking-wide text-white shadow dark:bg-white/10 dark:text-slate-100">
              Intelligent discoverability for Algerian talent
            </span>
            <h1 className="text-3xl font-semibold text-slate-900 dark:text-slate-100 md:text-4xl">
              Radar for European scholarships &amp; CS internships in Algeria
            </h1>
            <p className="text-base text-slate-600 dark:text-slate-400">
              Automated feeds pull trusted EU funding calls and local internship
              news. Our scoring engine surfaces the items most relevant to
              Algerian students and early-career technologists, and you can add
              protected leads manually.
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200/60 bg-white/80 p-4 text-sm text-slate-600 shadow-sm dark:border-white/10 dark:bg-slate-900/70 dark:text-slate-300">
            <dl className="space-y-2">
              <div className="flex items-center justify-between gap-6">
                <dt className="font-medium text-slate-500 dark:text-slate-400">
                  Last refresh
                </dt>
                <dd>
                  {data?.updatedAt
                    ? new Date(data.updatedAt).toLocaleString()
                    : "—"}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-6">
                <dt className="font-medium text-slate-500 dark:text-slate-400">
                  Total matches
                </dt>
                <dd>{allOpportunities.length}</dd>
              </div>
              <div className="flex items-center justify-between gap-6">
                <dt className="font-medium text-slate-500 dark:text-slate-400">
                  Manual additions
                </dt>
                <dd>{manualEntries.length}</dd>
              </div>
            </dl>
            <button
              type="button"
              onClick={() => mutate()}
              className="mt-4 inline-flex w-full items-center justify-center rounded-full bg-slate-900 px-4 py-2 text-sm font-semibold text-white shadow hover:bg-slate-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-500 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white"
            >
              Refresh feeds now
            </button>
          </div>
        </div>
      </section>

      <section className="space-y-6 rounded-3xl border border-slate-200/60 bg-white/80 p-6 shadow-sm backdrop-blur dark:border-white/10 dark:bg-slate-900/70">
        <div className="grid gap-4 md:grid-cols-[2fr,1fr] md:items-center">
          <div className="flex flex-wrap items-center gap-3">
            {focusFilters.map((filter) => (
              <button
                key={filter.id}
                type="button"
                onClick={() =>
                  setFocusFilter(filter.id as OpportunityFocus | "all")
                }
                className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                  focusFilter === filter.id
                    ? "bg-slate-900 text-white shadow dark:bg-white dark:text-slate-900"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
                }`}
              >
                {filter.label}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap items-center justify-start gap-2 md:justify-end">
            {typeFilters.map((filter) => {
              const active = enabledTypes.includes(filter.id);
              return (
                <button
                  key={filter.id}
                  type="button"
                  onClick={() => handleToggleType(filter.id)}
                  className={`rounded-full px-4 py-1.5 text-xs font-semibold uppercase tracking-wide transition ${
                    active
                      ? "bg-slate-900 text-white shadow dark:bg-white dark:text-slate-900"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
                  }`}
                >
                  {filter.label}
                </button>
              );
            })}
          </div>
        </div>
        <div className="grid gap-4 lg:grid-cols-[2fr,1fr]">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <input
              type="search"
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              placeholder="Search keywords, locations, organisations..."
              className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-2 text-sm text-slate-900 shadow-sm focus:border-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-200 dark:border-white/10 dark:bg-slate-900 dark:text-slate-100 dark:focus:border-slate-500 dark:focus:ring-slate-700"
            />
            <div className="flex gap-2">
              {sortOptions.map((option) => (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => setSortMode(option.id as SortMode)}
                  className={`rounded-full px-4 py-2 text-xs font-semibold uppercase tracking-wide transition ${
                    sortMode === option.id
                      ? "bg-slate-900 text-white shadow dark:bg-white dark:text-slate-900"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {scorePresets.map((preset) => (
              <button
                key={preset.value}
                type="button"
                onClick={() => setMinScore(preset.value)}
                className={`rounded-full px-4 py-1.5 text-xs font-semibold uppercase tracking-wide transition ${
                  minScore === preset.value
                    ? "bg-slate-900 text-white shadow dark:bg-white dark:text-slate-900"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
                }`}
              >
                {preset.label}
              </button>
            ))}
            <label className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              Min score
              <input
                type="range"
                min={0}
                max={60}
                value={minScore}
                onChange={(event) => setMinScore(Number(event.target.value))}
                className="h-1 w-32 cursor-pointer appearance-none rounded-full bg-slate-200 dark:bg-slate-700"
              />
              <span className="text-slate-700 dark:text-slate-200">
                {minScore}
              </span>
            </label>
          </div>
        </div>
        {availableTags.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            {availableTags.map((tag) => {
              const active = selectedTags.includes(tag);
              return (
                <button
                  key={tag}
                  type="button"
                  onClick={() => handleTagToggle(tag)}
                  className={`rounded-full px-3 py-1 text-xs font-semibold capitalize transition ${
                    active
                      ? "bg-slate-900 text-white shadow dark:bg-white dark:text-slate-900"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
                  }`}
                >
                  #{tag.replace("-", " ")}
                </button>
              );
            })}
            {selectedTags.length > 0 && (
              <button
                type="button"
                onClick={() => setSelectedTags([])}
                className="rounded-full bg-transparent px-3 py-1 text-xs font-semibold text-slate-500 underline hover:text-slate-700 dark:text-slate-300 dark:hover:text-slate-100"
              >
                Reset tags
              </button>
            )}
          </div>
        )}
      </section>

      <section className="space-y-6">
        {isLoading && (
          <div className="rounded-3xl border border-slate-200/60 bg-white/70 p-6 text-sm text-slate-500 shadow-sm dark:border-white/10 dark:bg-slate-900/70 dark:text-slate-400">
            Loading live opportunities...
          </div>
        )}
        {error && (
          <div className="rounded-3xl border border-rose-200/60 bg-rose-50/80 p-6 text-sm text-rose-600 shadow-sm dark:border-rose-500/20 dark:bg-rose-950/40 dark:text-rose-200">
            Failed to fetch live data. Check your internet connection or the feed
            quotas.
          </div>
        )}
        {!isLoading && !filtered.length && (
          <div className="rounded-3xl border border-amber-200/60 bg-amber-50/80 p-6 text-sm text-amber-700 shadow-sm dark:border-amber-500/20 dark:bg-amber-950/40 dark:text-amber-200">
            No matches for the current filters. Broaden the score threshold or
            remove tag filters.
          </div>
        )}
        <div className="grid gap-6">
          {filtered.map((opportunity) => (
            <OpportunityCard key={opportunity.id} opportunity={opportunity} />
          ))}
        </div>
      </section>

      {data?.sources && data.sources.length > 0 && (
        <SourceStatus sources={data.sources} />
      )}

      <ManualEntryForm onAdd={handleManualAdd} />

      <TelegramSection />
    </div>
  );
}
