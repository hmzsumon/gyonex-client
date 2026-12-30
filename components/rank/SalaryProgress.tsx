"use client";

import { ProgressBar } from "@/components/ProgressBar";
import { EmptyState, ErrorState } from "@/components/ui/States";
import RankGridSkeleton from "@/components/skeletons/RankGridSkeleton";
import { salaryApi, type SalaryProgress } from "@/redux/salaryApi";
import { BadgeCheck, CheckCircle2, ChevronRight, Crown, Gem, Medal, Trophy, ArrowLeft } from "lucide-react";
import Link from "next/link";

const tiers = [
  { icon: Medal, color: "from-orange-500 to-amber-600" },
  { icon: BadgeCheck, color: "from-slate-400 to-slate-500" },
  { icon: Trophy, color: "from-yellow-500 to-amber-500" },
  { icon: Crown, color: "from-indigo-500 to-purple-600" },
  { icon: Gem, color: "from-cyan-500 to-blue-600" },
];
const number = new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 });
const usd = (n: number) => "$" + number.format(n);
const levelLabel = (n: number) => n === 1 ? "Level 1" : `Levels 1–${n}`;

function conditions(rule: SalaryProgress) {
  return [
    { label: "Active direct referrals", value: rule.directCount, target: rule.direct, format: number.format },
    { label: "Direct AI investment", value: rule.invested, target: rule.investment, format: usd },
    { label: "Active team members", value: rule.members, target: rule.team, format: number.format },
    { label: "Team AI investment", value: rule.total, target: rule.volume, format: usd },
  ].map(item => ({
    ...item,
    complete: item.value >= item.target,
    fraction: item.target === 0 ? 1 : Math.min(1, Math.max(0, item.value / item.target)),
  }));
}

function percent(rule: SalaryProgress) {
  const rows = conditions(rule);
  const average = rows.reduce((sum, row) => sum + row.fraction, 0) / rows.length;
  return rule.eligible ? 100 : Math.min(99, Math.round(average * 100));
}

function SalaryCard({ rule, index, detail }: { rule: SalaryProgress; index: number; detail: boolean }) {
  const { icon: Icon, color } = tiers[index % tiers.length];
  const rows = conditions(rule);
  return (
    <article className="relative flex min-w-0 flex-col overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-[#0B0F19] to-[#0A0D16] p-5 text-white">
      <div aria-hidden className={`pointer-events-none absolute inset-0 bg-gradient-to-tr opacity-[0.08] ${color}`} />
      <div className="relative flex h-full flex-col">
        <div className="flex flex-col items-start gap-3">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-tr ${color}`}>
              <Icon size={18} />
            </span>
            <h2 className="text-base font-semibold [overflow-wrap:anywhere]">{rule.name}</h2>
          </div>
          <div className="text-lg font-semibold tabular-nums text-white">{usd(rule.salary)}<span className="text-xs text-white/60"> / month</span></div>
        </div>
        <p className={`mt-3 text-xs ${rule.eligible ? "text-emerald-300" : "text-white/65"}`}>
          {rule.eligible ? "Eligible for admin review" : rows.filter(row => row.complete).length + " of 4 conditions met"}
          <span className="text-white/50"> · {levelLabel(rule.generations)}</span>
        </p>
        <div className="my-5 space-y-4">
          {rows.map(({ label, value, target, complete, format }) => (
            <div key={label}>
              <div className="mb-1.5 flex flex-wrap items-center justify-between gap-x-2 gap-y-1 text-xs">
                <span className="text-white/70">{label}</span>
                <span className="inline-flex items-center gap-1 tabular-nums">
                  {complete && <CheckCircle2 size={13} className="text-emerald-400" aria-label="Met" />}
                  {format(value)} / {format(target)}
                </span>
              </div>
              <ProgressBar value={target === 0 ? 1 : Math.max(0, Math.min(value, target))} max={target || 1} />
              {detail && (
                <p className="mt-1.5 text-xs text-white/60">
                  {complete ? "Condition met" : format(Math.max(0, target - value)) + " remaining"}
                </p>
              )}
            </div>
          ))}
        </div>
        <div className="mt-auto flex items-center justify-between border-t border-white/10 pt-3 text-xs text-white/65">
          Overall progress <strong className="text-white">{percent(rule)}%</strong>
        </div>
        {!detail && (
          <Link href={"/rank-salary/" + encodeURIComponent(rule.name)}
            aria-label={"Details for " + rule.name}
            className="mt-4 inline-flex items-center justify-center gap-1 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-4 py-2 text-sm font-medium text-white hover:brightness-110 focus-visible:ring-2 focus-visible:ring-blue-300">
            Details <ChevronRight size={16} />
          </Link>
        )}
      </div>
    </article>
  );
}

export default function SalaryProgressView({ rank }: { rank?: string }) {
  const { data, isLoading, isError, refetch } = salaryApi.useMySalaryProgressQuery(undefined, {
    pollingInterval: 60000, refetchOnMountOrArgChange: true,
  });
  const rules = data?.rules ?? [];
  const index = rules.findIndex(rule => encodeURIComponent(rule.name) === rank || rule.name === rank);
  const next = rules.find(rule => !rule.eligible);
  const detail = rank !== undefined;
  return (
    <main className="min-h-screen bg-[#070A12] text-white">
      <section className={`mx-auto w-full px-4 py-8 sm:py-10 ${detail ? "max-w-2xl" : "max-w-7xl"}`}>
        {detail && <Link className="mb-5 inline-flex items-center gap-2 text-sm text-blue-300" href="/rank-salary">
          <ArrowLeft size={16} /> All salary ranks
        </Link>}
        <header className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Rank &amp; Salary</h1>
            <p className="mt-2 text-sm text-white/60">Monthly salary requires admin approval.</p>
          </div>
          {!detail && rules.length > 0 && (
            <div className="w-full sm:w-72">
              <div className="mb-2 flex justify-between gap-3 text-xs text-white/70">
                <span className="break-words">{next ? next.name : "All conditions met"}</span>
                <span>{next ? percent(next) : 100}%</span>
              </div>
              <ProgressBar value={next ? percent(next) : 100} max={100} />
            </div>
          )}
        </header>
        {isLoading ? <RankGridSkeleton /> : isError || !data ? (
          <ErrorState title="Unable to load salary progress" subtitle="Please try again." onRetry={refetch} />
        ) : rules.length === 0 || (detail && index < 0) ? (
          <EmptyState title="Salary rank unavailable" subtitle="Check the current salary conditions." />
        ) : (
          <>
            {data.paid && <p className="mb-4 text-sm text-emerald-300">
              Salary paid for {data.month} · {data.paid.rankAtMonth} · {usd(data.paid.amount)}
            </p>}
            {detail ? (
              <>
                <SalaryCard rule={rules[index]} index={index} detail />
                <p className="mt-5 text-sm leading-6 text-white/65">
                  Direct totals use active members and AI Trade balances on level 1.
                  Team totals include level 1 through level {rules[index].generations}.
                  All four conditions must be met at review. One salary can be paid per month.
                </p>
              </>
            ) : (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
                {rules.map((rule, i) => <SalaryCard key={rule.name} rule={rule} index={i} detail={false} />)}
              </div>
            )}
          </>
        )}
      </section>
    </main>
  );
}
