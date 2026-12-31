"use client";

import Link from "next/link";
import { useState } from "react";
import { SOL_STAGES, SOL_TOTAL, TOTAL_LESSONS, currentSol, lessonsDone, plannedLessons } from "@/lib/sol";

/** Burn-up chart: planned lessons vs. actual, with a pace simulator. */

const W = 600;
const H = 310;
/** Horizontal chart position of a sol. */
const X = (s: number) => ((s / SOL_TOTAL) * W).toFixed(1);
/** Vertical chart position of a lesson count; SVG y grows downwards. */
const Y = (l: number) => (H - (l / TOTAL_LESSONS) * H).toFixed(1);

/** Projects the finish date from the pace chosen with the slider. */
export default function BurnUp() {
  const today = currentSol();
  const done = lessonsDone();
  const left = SOL_TOTAL - today;
  const needed = left > 0 ? (TOTAL_LESSONS - done) / left : 0;
  const neededRounded = Math.ceil(needed * 100) / 100;
  const [pace, setPace] = useState(neededRounded);

  const plan = Array.from({ length: SOL_TOTAL + 1 }, (_, s) => `${X(s)},${Y(plannedLessons(s))}`).join(" ");
  const finishSol = today + (TOTAL_LESSONS - done) / pace;
  const proj =
    finishSol < SOL_TOTAL
      ? `${X(today)},${Y(done)} ${X(finishSol)},${Y(TOTAL_LESSONS)} ${X(SOL_TOTAL)},${Y(TOTAL_LESSONS)}`
      : `${X(today)},${Y(done)} ${X(SOL_TOTAL)},${Y(done + pace * left)}`;
  const end = Math.min(TOTAL_LESSONS, done + pace * left);
  const endR = Math.round(end * 10) / 10;
  const ok = finishSol <= SOL_TOTAL + 1e-9;

  let cum = 0;
  const rows = SOL_STAGES.map((st, i) => {
    cum += st.lessons;
    const p = Math.ceil(today + (cum - done) / pace);
    const diff = p - st.to;
    const behind = p > SOL_TOTAL || diff > 0;
    const text =
      p > SOL_TOTAL
        ? "SOL 60 dan keyin"
        : `SOL ${p} · ${diff === 0 ? "o'z vaqtida" : diff > 0 ? `+${diff} kun` : `${-diff} kun oldin`}`;
    return { ...st, n: i + 1, text, behind };
  });

  const presets = [
    { label: "Sekin 0.3", value: 0.3 },
    { label: "Kerakli", value: neededRounded },
    { label: "Tez 0.8", value: 0.8 },
  ];

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col lg:flex-row gap-6 lg:gap-7">
        <figure className="m-0 flex-1 min-w-0 flex flex-col gap-2">
          <div className="flex gap-2.5">
            <div aria-hidden className="relative w-7 h-[260px] md:h-[320px] text-[11px] text-[#5F5F67] text-right shrink-0">
              {[TOTAL_LESSONS, 20, 10, 0].map((v) => (
                <span key={v} className="absolute right-0 -translate-y-1/2" style={{ top: `${(1 - v / TOTAL_LESSONS) * 100}%` }}>
                  {v}
                </span>
              ))}
            </div>
            <div className="relative flex-1 h-[260px] md:h-[320px] border-l border-b border-[#D6D3D1]">
              {[20, 10].map((v) => (
                <div key={v} aria-hidden className="absolute inset-x-0 border-t border-dashed border-[#EEEDEB]" style={{ top: `${(1 - v / TOTAL_LESSONS) * 100}%` }} />
              ))}
              {SOL_STAGES.map((st, i) => (
                <div key={st.name} aria-hidden className="absolute inset-y-0 border-l border-[#F0EFED]" style={{ left: `${(st.from / SOL_TOTAL) * 100}%` }}>
                  <span className="absolute bottom-1.5 left-1.5 font-mono text-[11px] font-bold text-[#5F5F67]">{i + 1}</span>
                </div>
              ))}
              <div aria-hidden className="absolute -top-2.5 bottom-0 border-l-2 border-dashed border-ink" style={{ left: `${(today / SOL_TOTAL) * 100}%` }}>
                <span className="absolute -top-3.5 -left-6 rounded-full bg-ink px-2 py-px text-[11px] font-bold text-white whitespace-nowrap">Bugun</span>
              </div>
              <svg
                role="img"
                aria-label={`Reja bo'yicha ${TOTAL_LESSONS} dars SOL ${SOL_TOTAL} gacha; SOL ${today} da haqiqatda ${done} dars; prognoz SOL ${SOL_TOTAL} da ${endR} dars`}
                viewBox={`0 0 ${W} ${H}`}
                preserveAspectRatio="none"
                className="absolute inset-0 w-full h-full overflow-visible"
              >
                <polyline points={plan} fill="none" stroke="#78716C" strokeWidth="2.5" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
                <polyline points={proj} fill="none" stroke="#7C3AED" strokeWidth="2.5" strokeDasharray="7 6" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
                <polyline points={`0,${Y(0)} ${X(today)},${Y(done)}`} fill="none" stroke="#7C3AED" strokeWidth="4" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
              </svg>
              <span className="absolute right-2 top-2 rounded-md bg-white px-2 py-0.5 text-[12px] font-bold text-[#3F3F46]">Reja: {TOTAL_LESSONS}</span>
              <span
                className="absolute right-2 rounded-md bg-accent-soft px-2 py-0.5 text-[12px] font-bold text-[#5B21B6]"
                style={{ top: `max(40px, calc(${((1 - end / TOTAL_LESSONS) * 100).toFixed(1)}% - 26px))` }}
              >
                Prognoz: {endR}
              </span>
            </div>
          </div>
          <div aria-hidden className="relative ml-[38px] h-4 font-mono text-[11px] text-[#5F5F67]">
            {[0, 10, 20, 30, 40, 50].map((v) => (
              <span key={v} className="absolute -translate-x-1/2 first:translate-x-0" style={{ left: `${(v / SOL_TOTAL) * 100}%` }}>
                {v}
              </span>
            ))}
            <span className="absolute right-0">60</span>
          </div>
          <figcaption className="ml-[38px] flex flex-wrap gap-x-4 gap-y-1 text-[12px] text-[#3F3F46]">
            <span className="inline-flex items-center gap-1.5"><span className="w-[18px] h-[3px] bg-[#78716C]" />Reja (yig&apos;ma darslar)</span>
            <span className="inline-flex items-center gap-1.5"><span className="w-[18px] h-1 rounded bg-accent" />Haqiqiy (SOL 0–{today}: {done} dars)</span>
            <span className="inline-flex items-center gap-1.5"><span className="w-[18px] border-t-[3px] border-dashed border-accent" />Prognoz</span>
          </figcaption>
        </figure>

        <div className="lg:w-[330px] shrink-0 rounded-[22px] bg-ink text-white p-6 flex flex-col gap-4">
          <span className="font-mono text-[12px] font-semibold uppercase tracking-[0.08em] text-[#C4B5FD]">Simulyatsiya</span>
          <label className="flex flex-col gap-1">
            <span className="text-[14px] text-[#D4D4D8]">SOL {today + 1} dan boshlab tezlik</span>
            <span className="text-[34px] font-extrabold leading-tight">
              {pace.toFixed(2)} <span className="text-[16px] text-[#D4D4D8]">dars / kun</span>
            </span>
            <input
              type="range"
              min={0.1}
              max={1.5}
              step={0.01}
              value={pace}
              onChange={(e) => setPace(Number(e.target.value))}
              className="w-full h-11 accent-accent cursor-pointer"
            />
          </label>
          <div className="flex gap-2">
            {presets.map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => setPace(p.value)}
                aria-pressed={Math.abs(pace - p.value) < 0.005}
                className="flex-1 min-h-[44px] rounded-xl border border-[#3F3F46] text-[13px] font-semibold hover:border-white aria-pressed:bg-white aria-pressed:text-ink"
              >
                {p.label}
              </button>
            ))}
          </div>
          <dl aria-live="polite" className="m-0 flex flex-col gap-2.5 text-[14px]">
            <div className="flex justify-between gap-3"><dt className="text-[#D4D4D8]">SOL {SOL_TOTAL} da</dt><dd className="font-extrabold">{endR} / {TOTAL_LESSONS} dars</dd></div>
            <div className="flex justify-between gap-3"><dt className="text-[#D4D4D8]">Hammasi tugaydi</dt><dd className="font-extrabold">{ok ? `SOL ${Math.ceil(finishSol)}` : `${SOL_TOTAL} solga sig'maydi`}</dd></div>
            <div className="flex justify-between gap-3"><dt className="text-[#D4D4D8]">Kerakli tezlik</dt><dd className="font-extrabold">≈ {neededRounded} dars / kun</dd></div>
          </dl>
          <div className={`mt-auto rounded-2xl px-3.5 py-3 text-[14px] font-bold ${ok ? "bg-white text-ink" : "bg-accent text-white"}`}>
            {ok ? `Shu tezlikda ${SOL_TOTAL} solga ulgurasiz.` : `Ulgurmaysiz: ${Math.round((TOTAL_LESSONS - end) * 10) / 10} dars qoladi.`}
          </div>
        </div>
      </div>

      <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
        {rows.map((r) => {
          const body = (
            <>
              <span className="text-[14px] font-extrabold text-ink">
                {r.n}. {r.name}
                {r.href && " →"}
              </span>
              <span className="text-[12px] text-[#5F5F67]">
                Reja: SOL {r.to} gacha · {r.lessons} dars · {r.done}/{r.lessons} o&apos;tildi
              </span>
              <span
                className={`self-start mt-1 rounded-full px-2.5 py-0.5 text-[12px] font-bold ${
                  r.behind ? "bg-accent-soft text-[#5B21B6]" : "bg-canvas text-[#3F3F46]"
                }`}
              >
                Prognoz: {r.text}
              </span>
            </>
          );
          const cls = "rounded-2xl border border-line px-4 py-3.5 flex flex-col gap-1 h-full";
          return (
            <li key={r.name}>
              {r.href ? (
                <Link href={r.href} className={`${cls} hover:border-[#C4B5FD] transition-colors`}>
                  {body}
                </Link>
              ) : (
                <div className={cls}>{body}</div>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
