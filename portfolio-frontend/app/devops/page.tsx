import type { Metadata } from "next";
import Link from "next/link";
import Container from "@/components/ui/Container";
import ActivityGrid from "@/components/devops/ActivityGrid";
import BurnUp from "@/components/devops/BurnUp";
import { Bar, Eyebrow, StatTile, StorySlot, panel } from "@/components/devops/ui";
import {
  SOL_LOG,
  SOL_STAGES,
  SOL_TOTAL,
  currentSol,
  dateOf,
  fmt,
  latestReportSol,
  loggedSols,
  stagesDone,
  totalHours,
} from "@/lib/sol";

export const metadata: Metadata = {
  title: "60 SOL: DevOps yo'li",
  description: "2 oylik DevOps kursidagi 60 kunlik yo'l: kunlik hisobotlar va tana holati.",
};

/** /devops — overview of the 60 SOL challenge. */
export default function DevOpsPage() {
  const today = currentSol();
  const last = latestReportSol();
  const lastEntry = SOL_LOG[last];

  return (
    <Container className="pt-10 md:pt-14 pb-20 flex flex-col gap-8 md:gap-10">
      <section aria-labelledby="page-title" className="flex flex-col lg:flex-row lg:items-end gap-6 lg:gap-10">
        <div className="flex-1 flex flex-col gap-4">
          <Eyebrow>DevOps kursi · 2 oy</Eyebrow>
          <h1 id="page-title" className="text-[40px] md:text-[60px] font-extrabold leading-[1.02] tracking-tight text-ink">
            60 SOL: DevOps yo&apos;li
          </h1>
          <p className="max-w-2xl text-[17px] leading-relaxed text-[#5F5F67]">
            2 oylik DevOps kursidagi 60 kunlik yo&apos;lim. &quot;Marsda yolg&apos;iz&quot; filmidagidek har kunni bitta SOL deb
            sanayman va har kuni o&apos;rganganlarim, tana holatim va kayfiyatimni hisobot qilaman.
          </p>
          <div className="flex flex-wrap gap-3 pt-1">
            <Link href="/devops/holat" className="inline-flex items-center min-h-[48px] px-5 rounded-xl bg-ink text-white text-[15px] font-semibold hover:bg-[#27272A]">
              Tana holati jurnali
            </Link>
          </div>
        </div>
        <Link
          href={`/devops/sol/${last}`}
          className={`${panel} !p-5 lg:w-[380px] shrink-0 flex gap-5 hover:border-[#C4B5FD] transition-colors`}
        >
          <StorySlot alt={`SOL ${last} storis rasmi`} caption="Storis rasmi (9:16)" className="w-[104px] shrink-0" />
          <div className="flex flex-col gap-2">
            <span className="text-[14px] font-semibold text-[#5F5F67]">Oxirgi hisobot</span>
            <h2 className="text-[32px] font-extrabold leading-none text-ink">SOL {last}</h2>
            <span className="font-mono text-[13px] text-[#5F5F67]">{dateOf(last)}</span>
            <dl className="mt-2 grid grid-cols-2 gap-3">
              <div><dt className="text-[13px] text-[#5F5F67]">Uyqu</dt><dd className="text-[18px] font-bold">{lastEntry.sleep ?? "—"} soat</dd></div>
              <div><dt className="text-[13px] text-[#5F5F67]">O&apos;qish</dt><dd className="text-[18px] font-bold">{fmt(lastEntry.hours)} soat</dd></div>
            </dl>
            <span className="mt-auto pt-2 text-[15px] font-semibold text-[#6D28D9]">Hisobotni ochish →</span>
          </div>
        </Link>
      </section>

      <section aria-label="Ko'rsatkichlar" className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
        <StatTile label="Joriy sol" value={today} unit={`/${SOL_TOTAL}`}>
          <Bar value={today} max={SOL_TOTAL} label="Joriy sol" />
        </StatTile>
        <StatTile label="O'qilgan vaqt" value={fmt(totalHours())} unit=" soat" />
        <StatTile label="Hisobotlar" value={loggedSols().length} />
        <StatTile label="Bosqichlar" value={stagesDone()} unit={`/${SOL_STAGES.length}`} />
      </section>

      <section aria-label="Faollik xaritasi" className={`${panel} flex flex-col gap-5`}>
        <div className="flex flex-col gap-1">
          <Eyebrow>Faollik</Eyebrow>
          <h2 className="text-[26px] md:text-[30px] font-extrabold text-ink">Har bosqich — bitta qator, har sol — bitta katak</h2>
          <p className="text-[15px] text-[#5F5F67]">Katak ichida sol raqami va o&apos;qilgan soat. Qancha to&apos;q bo&apos;lsa, shuncha ko&apos;p o&apos;qilgan.</p>
        </div>
        <ActivityGrid />
      </section>

      <section aria-labelledby="road-title" className={`${panel} flex flex-col gap-6`}>
        <div className="flex flex-col gap-1">
          <Eyebrow>Reja va haqiqat</Eyebrow>
          <h2 id="road-title" className="text-[26px] md:text-[30px] font-extrabold text-ink">
            {SOL_STAGES.reduce((s, st) => s + st.lessons, 0)} dars, 60 sol: ulguramanmi?
          </h2>
          <p className="text-[15px] text-[#5F5F67]">
            Kulrang chiziq — reja bo&apos;yicha o&apos;tilishi kerak bo&apos;lgan darslar. Binafsha — haqiqiy holat va tanlangan tezlikdagi prognoz.
          </p>
        </div>
        <BurnUp />
      </section>

      <Link href="/devops/holat" className={`${panel} flex flex-col md:flex-row md:items-center justify-between gap-4 hover:border-[#C4B5FD] transition-colors`}>
        <div>
          <h2 className="text-[24px] font-extrabold text-ink">Tana holati jurnali</h2>
          <p className="mt-1 text-[15px] text-[#5F5F67]">Uyqu, energiya va o&apos;qish soatlari har sol bo&apos;yicha yonma-yon.</p>
        </div>
        <span className="text-[15px] font-semibold text-[#6D28D9]">Jurnalni ochish →</span>
      </Link>
    </Container>
  );
}
