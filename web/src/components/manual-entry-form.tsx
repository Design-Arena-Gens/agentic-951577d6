"use client";

import { useState } from "react";
import { z } from "zod";
import type {
  Opportunity,
  OpportunityFocus,
  OpportunityTag,
  OpportunityType,
} from "@/lib/opportunity-types";
import { opportunityTags } from "@/lib/opportunity-types";

const formSchema = z.object({
  title: z.string().min(6).max(160),
  url: z.string().url(),
  description: z.string().min(12).max(800),
  focus: z.enum(["european-scholarship", "algeria-internship"]),
  type: z.enum(["scholarship", "internship"]),
  tags: z.string().optional(),
});

export interface ManualEntryFormProps {
  onAdd: (opportunity: Opportunity) => void;
}

const defaultState: z.infer<typeof formSchema> = {
  title: "",
  url: "",
  description: "",
  focus: "european-scholarship",
  type: "scholarship",
  tags: "",
};

export function ManualEntryForm({ onAdd }: ManualEntryFormProps) {
  const [formState, setFormState] = useState(defaultState);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    setSuccess(null);

    const parsed = formSchema.safeParse(formState);
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Invalid input");
      return;
    }

    const data = parsed.data;
    const tagList = data.tags
      ? data.tags
          .split(",")
          .map((tag) => tag.trim().toLowerCase())
          .filter(Boolean)
      : [];
    const allowed = tagList.filter((tag): tag is OpportunityTag =>
      opportunityTags.includes(tag as OpportunityTag),
    );

    const manualOpportunity: Opportunity = {
      id: `manual-${Date.now()}`,
      focus: data.focus as OpportunityFocus,
      type: data.type as OpportunityType,
      title: data.title,
      url: data.url,
      source: "Manual submission",
      sourceId: "manual",
      publishedAt: new Date().toISOString(),
      summary: data.description,
      categories: [],
      tags: allowed,
      score: 40,
      details: {},
    };

    onAdd(manualOpportunity);
    setSuccess("Opportunity saved locally. It will stay in this browser.");
    setFormState(defaultState);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 rounded-3xl border border-slate-200/60 bg-white/80 p-6 shadow-sm backdrop-blur dark:border-white/10 dark:bg-slate-900/60"
    >
      <div>
        <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
          Add your own opportunity
        </h2>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Use this for protected sources (e.g. LinkedIn, Glassdoor). Entries stay
          locally and are combined with live feeds.
        </p>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="space-y-1 text-sm font-medium text-slate-700 dark:text-slate-200">
          Opportunity title
          <input
            required
            value={formState.title}
            onChange={(event) =>
              setFormState((prev) => ({ ...prev, title: event.target.value }))
            }
            className="w-full rounded-2xl border border-slate-200 px-4 py-2 text-sm text-slate-900 shadow-sm focus:border-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-200 dark:border-white/10 dark:bg-slate-900 dark:text-slate-100 dark:focus:border-slate-500 dark:focus:ring-slate-700"
            placeholder="E.g. Erasmus+ Scholarship for Algerian Graduates"
          />
        </label>
        <label className="space-y-1 text-sm font-medium text-slate-700 dark:text-slate-200">
          Official URL
          <input
            required
            value={formState.url}
            onChange={(event) =>
              setFormState((prev) => ({ ...prev, url: event.target.value }))
            }
            className="w-full rounded-2xl border border-slate-200 px-4 py-2 text-sm text-slate-900 shadow-sm focus:border-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-200 dark:border-white/10 dark:bg-slate-900 dark:text-slate-100 dark:focus:border-slate-500 dark:focus:ring-slate-700"
            placeholder="https://"
            type="url"
          />
        </label>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="space-y-1 text-sm font-medium text-slate-700 dark:text-slate-200">
          Focus
          <select
            value={formState.focus}
            onChange={(event) =>
              setFormState((prev) => ({
                ...prev,
                focus: event.target.value as OpportunityFocus,
              }))
            }
            className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-2 text-sm text-slate-900 shadow-sm focus:border-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-200 dark:border-white/10 dark:bg-slate-900 dark:text-slate-100 dark:focus:border-slate-500 dark:focus:ring-slate-700"
          >
            <option value="european-scholarship">
              EU Scholarship for Algerians
            </option>
            <option value="algeria-internship">CS Internship in Algeria</option>
          </select>
        </label>
        <label className="space-y-1 text-sm font-medium text-slate-700 dark:text-slate-200">
          Opportunity type
          <select
            value={formState.type}
            onChange={(event) =>
              setFormState((prev) => ({
                ...prev,
                type: event.target.value as OpportunityType,
              }))
            }
            className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-2 text-sm text-slate-900 shadow-sm focus:border-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-200 dark:border-white/10 dark:bg-slate-900 dark:text-slate-100 dark:focus:border-slate-500 dark:focus:ring-slate-700"
          >
            <option value="scholarship">Scholarship / Fellowship</option>
            <option value="internship">CS Internship</option>
          </select>
        </label>
      </div>
      <label className="space-y-1 text-sm font-medium text-slate-700 dark:text-slate-200">
        Short description
        <textarea
          required
          value={formState.description}
          onChange={(event) =>
            setFormState((prev) => ({
              ...prev,
              description: event.target.value,
            }))
          }
          className="w-full rounded-2xl border border-slate-200 px-4 py-2 text-sm text-slate-900 shadow-sm focus:border-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-200 dark:border-white/10 dark:bg-slate-900 dark:text-slate-100 dark:focus:border-slate-500 dark:focus:ring-slate-700"
          rows={4}
          placeholder="Eligibility, funding, deadlines..."
        />
      </label>
      <label className="space-y-1 text-sm font-medium text-slate-700 dark:text-slate-200">
        Optional tags
        <input
          value={formState.tags ?? ""}
          onChange={(event) =>
            setFormState((prev) => ({ ...prev, tags: event.target.value }))
          }
          className="w-full rounded-2xl border border-slate-200 px-4 py-2 text-sm text-slate-900 shadow-sm focus:border-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-200 dark:border-white/10 dark:bg-slate-900 dark:text-slate-100 dark:focus:border-slate-500 dark:focus:ring-slate-700"
          placeholder="Comma separated e.g. masters, funded, remote"
        />
      </label>
      {error && (
        <p className="text-sm text-rose-600 dark:text-rose-400">{error}</p>
      )}
      {success && (
        <p className="text-sm text-emerald-600 dark:text-emerald-400">
          {success}
        </p>
      )}
      <button
        type="submit"
        className="inline-flex items-center justify-center rounded-full bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white shadow transition hover:bg-slate-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-500 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white"
      >
        Save to local watchlist
      </button>
    </form>
  );
}
