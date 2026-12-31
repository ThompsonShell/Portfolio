import type { Metadata } from "next";
import Link from "next/link";
import Container from "@/components/ui/Container";
import { BackLink, panel } from "@/components/devops/ui";
import { SOL_LOG, fmt, latestReportSol, loggedSols } from "@/lib/sol";

export const metadata: Metadata = {
  title: "Tana holati",
  description: "Har sol uchun uyqu, energiya va o'qish soatlari.",
};

type Panel = { title: string; unit: string; max: number; color: string; value: (s: number) => number | undefined; suffix: string };

const PANELS: Panel[] = [
  { title: "Energiya", unit: "0–100", max: 100, color: "#7C3AED", value: (s) => SOL_LOG[s].energy, suffix: "" },
  { title: "Uyqu", unit: "soat, 0–10", max: 10, color: "#0891B2", value: (s) => SOL_LOG[s].sleep, suffix: " soat" },
  { title: "O'qish", unit: "soat, 0–10", max: 10, color: "#D97706", value: (s) => SOL_LOG[s].hours, suffix: " soat" },
];

/** One bar chart of the health log: a single metric, one bar per sol. */
function SmallMultiple({ p, sols }: { p: Panel; sols: number[] }) {
  return (
    <figure className="m-0 rounded-2xl border border-line p-4 flex flex-col gap-3">
      <figcaption className="flex items-center justify-between gap-2">
        <span className="flex items-center gap-2 text-[16px] font-bold text-ink">
          <span aria-hidden className="w-3 h-3 rounded-sm" style={{ background: p.color }} />
          {p.title}
        </span>
        <span className="text-[13px] text-[#5F5F67]">{p.unit}</span>
      </figcaption>
      <div className="relative h-[180px] border-b border-[#D6D3D1]">
        {[1, 0.5].map((f) => (
          <div key={f} aria-hidden className="absolute inset-x-0 border-t border-dashed border-[#EEEDEB]" style={{ top: `${(1 - f) * 100}%` }}>
            <span className="absolute -top-2 right-0 bg-surface pl-1 text-[11px] text-[#5F5F67]">{p.max * f}</span>
          </div>
        ))}
        <ul role="list" aria-label={p.title} className="absolute inset-0 flex items-end justify-around gap-3 pl-2 pr-9">
          {sols.map((s) => {
            const v = p.value(s);
            const pct = v === undefined ? 0 : Math.min(100, (v / p.max) * 100);
            const label = `SOL ${s}: ${v === undefined ? "kiritilmagan" : `${fmt(v)}${p.suffix}`}`;
            return (
              <li key={s} aria-label={label} className="relative flex-1 max-w-[44px] h-full flex items-end">
                <span className="absolute left-1/2 -translate-x-1/2 text-[12px] font-bold text-ink" style={{ bottom: `calc(${pct}% + 6px)` }}>
                  {v === undefined ? "—" : fmt(v)}
                </span>
                <span className="block w-full rounded-t-md" style={{ height: `${pct}%`, background: p.color }} />
              </li>
            );
          })}
        </ul>
      </div>
      <div aria-hidden className="flex justify-around pl-2 pr-9 font-mono text-[11px] text-[#5F5F67]">
        {sols.map((s) => (
          <span key={s} className="flex-1 max-w-[44px] text-center">SOL {s}</span>
        ))}
      </div>
    </figure>
  );
}

/** Tells "not entered" apart from "no pain". */
const painText = (pain?: string[]) =>
  pain === undefined ? <span className="text-[#5F5F67]">Kiritilmagan</span> : pain.length === 0 ? "Yo'q" : pain.join(", ");

/** /devops/holat — sleep, energy and study hours compared side by side. */
export default function HolatPage() {
  const sols = loggedSols();
  const last = latestReportSol();

  return (
    <Container className="pt-8 md:pt-12 pb-20 flex flex-col gap-6 md:gap-8">
      <section aria-labelledby="page-title" className="flex flex-col gap-3">
        <BackLink />
        <h1 id="page-title" className="text-[40px] md:text-[56px] font-extrabold leading-[1.02] tracking-tight text-ink">Tana holati</h1>
        <p className="max-w-2xl text-[17px] leading-relaxed text-[#5F5F67]">
          Har sol uchun uyqu, energiya va o&apos;qish soatlari. Ularni yonma-yon ko&apos;rib, qaysi biri qaysiga ta&apos;sir qilayotganini kuzataman.
        </p>
      </section>

      <section aria-labelledby="chart-title" className={`${panel} flex flex-col gap-4`}>
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="chart-title" className="text-[26px] font-extrabold text-ink">Sol bo&apos;yicha solishtirish</h2>
          <span className="text-[14px] text-[#5F5F67]">Har grafikning o&apos;z shkalasi bor · SOL {sols[0]}–{sols[sols.length - 1]}</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {PANELS.map((p) => (
            <SmallMultiple key={p.title} p={p} sols={sols} />
          ))}
        </div>
      </section>

      <section aria-labelledby="table-title" className={`${panel} flex flex-col gap-4`}>
        <h2 id="table-title" className="text-[26px] font-extrabold text-ink">Jurnal</h2>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[520px] border-separate border-spacing-0 text-left text-[16px]">
            <thead>
              <tr className="text-[13px] uppercase tracking-wide text-[#5F5F67]">
                {["SOL", "Uyqu", "Energiya", "O'qish", "Og'riq"].map((h, i) => (
                  <th key={h} scope="col" className="border-b border-line py-3 pr-4 font-semibold" style={{ width: ["12%", "18%", "18%", "18%", "34%"][i] }}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {sols.map((s) => {
                const d = SOL_LOG[s];
                return (
                  <tr key={s}>
                    <th scope="row" className="border-b border-line py-3 pr-4 font-mono font-bold">
                      <Link href={`/devops/sol/${s}`} className="text-[#6D28D9] hover:text-[#4C1D95] underline-offset-2 hover:underline">{s}</Link>
                    </th>
                    <td className="border-b border-line py-3 pr-4">{d.sleep === undefined ? "—" : `${d.sleep} soat`}</td>
                    <td className="border-b border-line py-3 pr-4">{d.energy ?? "—"}</td>
                    <td className="border-b border-line py-3 pr-4">{fmt(d.hours)} soat</td>
                    <td className="border-b border-line py-3 pr-4">{painText(d.pain)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <section aria-labelledby="note-title" className={`${panel} flex flex-col md:flex-row md:items-center justify-between gap-4`}>
        <div>
          <h2 id="note-title" className="text-[24px] font-extrabold text-ink">Kuzatuvlarim</h2>
          <p className="mt-1 text-[15px] text-[#5F5F67]">[Uyqu, energiya va o&apos;qish haqidagi xulosangiz]</p>
        </div>
        <Link href={`/devops/sol/${last}`} className="inline-flex items-center min-h-[48px] px-5 rounded-xl bg-ink text-white text-[15px] font-semibold hover:bg-[#27272A]">
          Oxirgi hisobot: SOL {last}
        </Link>
      </section>
    </Container>
  );
}
