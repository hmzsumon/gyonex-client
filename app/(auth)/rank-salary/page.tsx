"use client";

import { salaryApi } from "@/redux/salaryApi";
import { Award } from "lucide-react";

const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 0 });

export default function RankSalary() {
  const { data, isError, refetch } = salaryApi.useSalaryRulesQuery(undefined, {
    pollingInterval: 60000, refetchOnMountOrArgChange: true,
  });
  return (
    <main className="min-h-screen bg-[#070A12] text-white">
      <section className="mx-auto max-w-6xl px-4 py-8">
        <h1 className="text-3xl font-bold tracking-tight">Rank &amp; Salary</h1>
        <p className="mb-6 mt-2 text-sm text-slate-400">
          Monthly salary requires admin approval. Counts include active members and investment uses AI Trade balances.
          Team totals include direct referrals.
        </p>
        {isError ? <button onClick={() => refetch()}>Unable to refresh. Retry</button>
          : !data ? <p>Loading conditions…</p> : !data.rules.length && <p>No salary conditions published.</p>}
        <div className="grid gap-4 md:grid-cols-2">
          {data?.rules.map((r, index) => (
            <article key={r.name} className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/70">
              <header className="flex items-center gap-3 bg-gradient-to-r from-teal-950 to-transparent px-5 py-4">
                <Award className="shrink-0 text-teal-300" />
                <h2 className="break-words text-lg font-semibold [overflow-wrap:anywhere]">{index + 1}. {r.name}</h2>
              </header>
              <dl className="divide-y divide-slate-800 px-5 text-sm">
                {[
                  ["Direct referrals", r.direct.toLocaleString("en-US")],
                  ["Direct investment", usd.format(r.investment)],
                  ["Team members · levels 1–" + r.generations, r.team.toLocaleString("en-US")],
                  ["Team investment · levels 1–" + r.generations, usd.format(r.volume)],
                ].map(([label, value]) => (
                  <div key={label} className="flex flex-wrap justify-between gap-2 py-3">
                    <dt className="text-slate-400">{label}</dt><dd className="font-medium tabular-nums">{value}</dd>
                  </div>
                ))}
              </dl>
              <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-800 px-5 py-4">
                Monthly salary <strong className="text-2xl text-teal-300">{usd.format(r.salary)}</strong>
              </footer>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
