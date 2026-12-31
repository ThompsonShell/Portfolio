"use client";

import Link from "next/link";
import { useLanguage } from "@/components/i18n/LanguageProvider";
import { SOL_STAGES, SOL_TOTAL, currentSol, fmt, loggedSols, stagesDone, totalHours } from "@/lib/sol";

/** "Now" card: the live 60 SOL DevOps progress, linking to /devops. */
function NowCard() {
  const { t } = useLanguage();
  const sol = currentSol();
  const pct = (sol / SOL_TOTAL) * 100;

  return (
    <Link
      href="/devops"
      className="group rounded-[28px] bg-ink text-white p-7 md:p-8 flex flex-col gap-6 transition-transform hover:-translate-y-0.5"
    >
      <div className="flex items-center justify-between gap-3">
        <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-[13px] font-semibold">
          <span className="w-2 h-2 rounded-full bg-[#A78BFA]" />
          {t.home.now}
        </span>
        <span className="font-mono text-[13px] text-white/70">
          SOL {sol} / {SOL_TOTAL}
        </span>
      </div>
      <div>
        <h2 className="text-[26px] md:text-[30px] font-extrabold leading-tight">{t.home.devopsTitle}</h2>
        <p className="mt-2 text-[15px] leading-relaxed text-white/70">{t.home.devopsLede}</p>
      </div>
      <div>
        <div className="flex justify-between text-[13px] text-white/70 mb-2">
          <span>{t.home.devopsPath}</span>
          <span>
            {sol} / {SOL_TOTAL} {t.home.devopsSols}
          </span>
        </div>
        <div
          role="progressbar"
          aria-label={t.home.devopsTitle}
          aria-valuemin={0}
          aria-valuemax={SOL_TOTAL}
          aria-valuenow={sol}
          className="h-2 rounded-full bg-white/15 overflow-hidden"
        >
          <div className="h-full rounded-full bg-[#A78BFA]" style={{ width: `${pct}%` }} />
        </div>
      </div>
      <div className="grid grid-cols-3 gap-3">
        {[
          { v: fmt(totalHours()), l: t.home.devopsHours },
          { v: loggedSols().length, l: t.home.devopsReports },
          { v: `${stagesDone()}/${SOL_STAGES.length}`, l: t.home.devopsStages },
        ].map((s) => (
          <div key={s.l} className="rounded-2xl bg-white/[0.06] px-3 py-3">
            <div className="text-[22px] font-extrabold leading-none">{s.v}</div>
            <div className="mt-1.5 text-[12px] text-white/70">{s.l}</div>
          </div>
        ))}
      </div>
      <span className="mt-auto text-[15px] font-semibold text-[#C4B5FD]">
        {t.home.devopsCta} <span className="inline-block transition-transform group-hover:translate-x-1">→</span>
      </span>
    </Link>
  );
}

/** Opening section of the home page. */
export default function Hero() {
  const { t } = useLanguage();

  return (
    <section className="px-5 md:px-7 pt-6">
      <div className="max-w-[1330px] mx-auto grid lg:grid-cols-[1.35fr_1fr] gap-5">
        <div className="rounded-[28px] bg-surface border border-line px-7 md:px-12 py-12 md:py-14 flex flex-col justify-center">
          <p className="inline-flex self-start items-center gap-2.5 rounded-full bg-canvas border border-line px-3.5 py-1.5 text-[13px] font-semibold text-ink mb-8">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            {t.home.available}
          </p>

          <h1 className="text-[52px] md:text-[76px] font-extrabold text-ink leading-[0.95] tracking-tight">
            Asilbek
            <br />
            <span className="text-accent">Rajabov.</span>
          </h1>

          <p className="mt-6 text-[17px] md:text-[18px] leading-relaxed text-[#5F5F67] max-w-md">{t.home.role}</p>
          <p className="mt-3 text-[14px] italic text-[#5F5F67] max-w-md">{t.home.quote}</p>

          <div className="mt-9 flex flex-wrap items-center gap-3">
            <Link
              href="/works"
              className="inline-flex items-center min-h-[48px] px-6 rounded-xl bg-ink text-white text-[15px] font-semibold hover:bg-[#27272A] transition-colors"
            >
              {t.home.ctaWorks}
            </Link>
            <Link
              href="/lectures"
              className="inline-flex items-center min-h-[48px] px-6 rounded-xl border border-line text-ink text-[15px] font-semibold hover:border-ink transition-colors"
            >
              {t.home.ctaLectures} →
            </Link>
          </div>
        </div>

        <NowCard />
      </div>
    </section>
  );
}
