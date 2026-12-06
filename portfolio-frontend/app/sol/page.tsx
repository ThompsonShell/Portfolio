import type { Metadata } from "next";
import Container from "@/components/ui/Container";
import PageHeader from "@/components/ui/PageHeader";
import { SOL_LOG, SOL_STAGES, SOL_START } from "@/lib/sol";

export const metadata: Metadata = {
  title: "60 SOL DevOps",
  description: "DevOps kursidagi 60 kunlik yo'l.",
};

const level = (h = 0) =>
  h <= 0 ? "bg-line" : h < 2 ? "bg-green-200" : h < 4 ? "bg-green-400" : h < 6 ? "bg-green-600" : "bg-green-800";

const dateOf = (sol: number) =>
  new Date(Date.parse(SOL_START) + sol * 86400000).toISOString().slice(0, 10);

export default function SolPage() {
  const sols = Array.from({ length: 61 }, (_, i) => i);
  const total = Object.values(SOL_LOG).reduce((s, d) => s + d.hours, 0);
  const active = Object.values(SOL_LOG).filter((d) => d.hours > 0).length;

  return (
    <Container className="pb-20">
      <PageHeader badge="DevOps" title="60 SOL" subtitle={`${active} faol sol · ${total} soat o'qildi`} />

      <section className="rounded-2xl border border-line bg-surface p-5">
        <div className="overflow-x-auto">
          <div className="grid grid-flow-col grid-rows-7 gap-1 w-max">
            {sols.map((sol) => {
              const d = SOL_LOG[sol];
              const label = `SOL ${sol} · ${dateOf(sol)} · ${d ? `${d.hours} soat` : "hali yo'q"}${d?.note ? ` · ${d.note}` : ""}`;
              return <div key={sol} title={label} aria-label={label} role="img" className={`w-5 h-5 rounded ${level(d?.hours)}`} />;
            })}
          </div>
        </div>
        <div className="mt-4 flex items-center justify-end gap-1.5 text-xs text-ink-muted">
          Kam
          {[0, 1, 2, 4, 6].map((h) => <span key={h} className={`w-3 h-3 rounded-sm ${level(h)}`} />)}
          Ko&apos;p
        </div>
      </section>

      <ul className="mt-8 grid gap-3 md:grid-cols-2">
        {SOL_STAGES.map((s) => (
          <li key={s.from} className="rounded-2xl border border-line bg-surface p-5">
            <div className="font-mono text-xs text-ink-muted">SOL {s.from}–{s.to}</div>
            <div className="mt-1 font-bold">{s.name}</div>
          </li>
        ))}
      </ul>
    </Container>
  );
}
