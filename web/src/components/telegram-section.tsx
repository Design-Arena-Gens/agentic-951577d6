"use client";

import { useState } from "react";

export function TelegramSection() {
  const [status, setStatus] = useState<{
    type: "idle" | "loading" | "success" | "error";
    message?: string;
  }>({ type: "idle" });

  const sendTestMessage = async () => {
    setStatus({ type: "loading" });
    try {
      const response = await fetch("/api/telegram", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message:
            "🔔 Agentic update test: A new opportunity matched your filters.",
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error ?? "Unknown error");
      }

      setStatus({ type: "success", message: "Delivered to Telegram." });
    } catch (error) {
      setStatus({
        type: "error",
        message:
          error instanceof Error
            ? error.message
            : "Failed to reach Telegram API",
      });
    }
  };

  return (
    <section className="rounded-3xl border border-slate-200/60 bg-gradient-to-br from-slate-50 via-white to-slate-100 p-6 shadow-sm backdrop-blur dark:border-white/10 dark:from-slate-900 dark:via-slate-900/80 dark:to-slate-900">
      <div className="space-y-4">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
              Telegram watcher
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Drop-in alerts for channels or groups you manage. Configure{" "}
              <code className="rounded bg-slate-900/5 px-1.5 py-0.5 text-xs text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                TELEGRAM_BOT_TOKEN
              </code>{" "}
              and{" "}
              <code className="rounded bg-slate-900/5 px-1.5 py-0.5 text-xs text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                TELEGRAM_CHAT_ID
              </code>{" "}
              on Vercel then verify here.
            </p>
          </div>
          <button
            type="button"
            onClick={sendTestMessage}
            className="inline-flex items-center justify-center rounded-full bg-slate-900 px-4 py-2 text-sm font-semibold text-white shadow transition hover:bg-slate-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-500 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white"
          >
            Send test alert
          </button>
        </div>
        <ul className="list-disc space-y-2 pl-5 text-sm text-slate-600 dark:text-slate-400">
          <li>Create a bot via <code>@BotFather</code> and copy the token.</li>
          <li>
            Add the bot to your private channel or group and promote it if
            needed.
          </li>
          <li>
            Use{" "}
            <a
              className="text-slate-900 underline dark:text-slate-200"
              target="_blank"
              rel="noopener noreferrer"
              href="https://api.telegram.org/botTOKEN/getUpdates"
            >
              getUpdates
            </a>{" "}
            to capture the <code>chat_id</code>, then redeploy.
          </li>
          <li>
            Alerts only fire when new high-scoring matches arrive; configure
            thresholds in <code>src/lib/opportunity-sources.ts</code>.
          </li>
        </ul>
        {status.type === "loading" && (
          <p className="text-sm text-slate-500 dark:text-slate-300">
            Sending test message...
          </p>
        )}
        {status.type === "success" && (
          <p className="rounded-xl bg-emerald-500/10 px-3 py-2 text-sm text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-200">
            {status.message}
          </p>
        )}
        {status.type === "error" && (
          <p className="rounded-xl bg-rose-500/10 px-3 py-2 text-sm text-rose-700 dark:bg-rose-500/20 dark:text-rose-200">
            {status.message}
          </p>
        )}
      </div>
    </section>
  );
}
