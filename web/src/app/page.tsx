import { OpportunityBrowser } from "@/components/opportunity-browser";

export default function Home() {
  return (
    <main className="bg-slate-100/60 pb-16 pt-12 font-sans dark:bg-slate-950">
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8">
        <OpportunityBrowser />
      </div>
    </main>
  );
}
