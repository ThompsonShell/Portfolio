import { SOL_LOG, SOL_STAGES, currentSol, fmt } from "@/lib/sol";

/** Activity map: one row per stage, one tile per sol, darker = more study hours. */

/** Tile colour for a number of study hours. */
const tone = (h: number) =>
  h <= 0
    ? "bg-[#E7E5E4] text-[#3F3F46]"
    : h < 2
      ? "bg-[#DDD6FE] text-[#3F3F46]"
      : h < 4
        ? "bg-[#A78BFA] text-ink"
        : h < 6
          ? "bg-[#7C3AED] text-white"
          : "bg-[#4C1D95] text-white";

const LEGEND = [0, 1, 3, 5, 7];

/** One sol; future and unlogged sols get a dashed outline. */
function Tile({ sol, today }: { sol: number; today: number }) {
  const d = SOL_LOG[sol];
  const future = sol > today;
  const label = `SOL ${sol} · ${d ? `${fmt(d.hours)} soat` : future ? "hali kelmagan" : "kiritilmagan"}`;
  return (
    <li
      title={label}
      aria-label={label}
      className={`relative w-11 h-11 md:w-[52px] md:h-[52px] rounded-xl p-1.5 flex flex-col justify-between font-mono text-[10px] ${
        future || !d ? "border border-dashed border-[#D6D3D1] text-[#78716C]" : tone(d.hours)
      } ${sol === today ? "ring-2 ring-ink ring-offset-2" : ""}`}
    >
      <span>{String(sol).padStart(2, "0")}</span>
      {d && d.hours > 0 && <span className="self-end text-[12px] font-bold">{fmt(d.hours)}</span>}
    </li>
  );
}

/** The whole map with its legend and summary totals. */
export default function ActivityGrid() {
  const today = currentSol();
  const rows = [
    { key: "start", name: "Start", range: "SOL 0", sols: [0] },
    ...SOL_STAGES.map((st, i) => ({
      key: st.name,
      name: `${i + 1}. ${st.name}`,
      range: `SOL ${st.from}–${st.to}`,
      sols: Array.from({ length: st.to - st.from + 1 }, (_, k) => st.from + k),
    })),
  ];
  const logged = Object.entries(SOL_LOG).map(([s, d]) => [Number(s), d.hours] as const);
  const active = logged.filter(([, h]) => h > 0);
  let streak = 0;
  let run = 0;
  for (let s = 0; s <= today; s++) {
    run = (SOL_LOG[s]?.hours ?? 0) > 0 ? run + 1 : 0;
    streak = Math.max(streak, run);
  }
  const total = logged.reduce((s, [, h]) => s + h, 0);

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-end gap-x-5 gap-y-2 text-[13px] text-[#5F5F67]">
        <span className="inline-flex items-center gap-1.5">
          Kam
          {LEGEND.map((h) => (
            <span key={h} aria-hidden className={`w-4 h-4 rounded ${tone(h).split(" ")[0]}`} />
          ))}
          Ko&apos;p
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span aria-hidden className="w-4 h-4 rounded border border-dashed border-[#D6D3D1]" />
          Hali kelmagan
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span aria-hidden className="w-4 h-4 rounded ring-2 ring-ink ring-offset-1" />
          Bugun
        </span>
      </div>

      <div className="overflow-x-auto -mx-2 px-2">
        <div className="flex flex-col gap-2.5 min-w-max">
          {rows.map((r) => {
            const hours = r.sols.reduce((s, n) => s + (SOL_LOG[n]?.hours ?? 0), 0);
            const started = r.sols[0] <= today;
            return (
              <div key={r.key} className="flex items-center gap-4">
                <div className="w-[150px] md:w-[190px] shrink-0">
                  <div className="text-[14px] font-bold text-ink">{r.name}</div>
                  <div className="font-mono text-[12px] text-[#5F5F67]">{r.range}</div>
                </div>
                <ol className="flex gap-1.5 md:gap-2" aria-label={r.name}>
                  {r.sols.map((s) => (
                    <Tile key={s} sol={s} today={today} />
                  ))}
                </ol>
                <div className="ml-auto pl-4 text-right shrink-0 min-w-[80px]">
                  <div className="text-[14px] font-bold text-ink">{started ? `${fmt(hours)} soat` : "—"}</div>
                  <div className="text-[12px] text-[#5F5F67]">{r.sols.length} sol</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="flex flex-wrap gap-2 pt-4 border-t border-line">
        <span className="rounded-full bg-canvas px-3 py-1.5 text-[13px]"><b>{fmt(total)} soat</b> jami</span>
        <span className="rounded-full bg-canvas px-3 py-1.5 text-[13px]"><b>{active.length} / {logged.length}</b> faol sol</span>
        <span className="rounded-full bg-canvas px-3 py-1.5 text-[13px]">Eng uzun seriya <b>{streak} sol</b></span>
        <span className="rounded-full bg-ink text-white px-3 py-1.5 text-[13px] font-semibold">Bugun: SOL {today}</span>
      </div>
    </div>
  );
}
