import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Container from "@/components/ui/Container";
import { BackLink, Bar, StorySlot, panel } from "@/components/devops/ui";
import { SOL_LOG, dateOf, fmt, loggedSols } from "@/lib/sol";

export const dynamicParams = false;

/** Prerenders a page for every logged sol; any other number is a 404. */
export function generateStaticParams() {
  return loggedSols().map((n) => ({ n: String(n) }));
}

/** Puts the sol number in the page title. */
export function generateMetadata({ params }: { params: { n: string } }): Metadata {
  return { title: `SOL ${params.n} hisoboti` };
}

/** Tile with one large number. */
function Metric({ label, value, unit, children }: { label: string; value: React.ReactNode; unit?: string; children?: React.ReactNode }) {
  return (
    <div className="bg-surface border border-line rounded-3xl p-5 flex flex-col gap-1.5">
      <span className="text-[14px] font-medium text-[#5F5F67]">{label}</span>
      <span className="text-[32px] font-extrabold leading-none text-ink">
        {value}
        {unit && <span className="text-[16px] font-semibold text-[#5F5F67]">{unit}</span>}
      </span>
      {children}
    </div>
  );
}

/** Link to the previous or next logged sol. */
function NavCard({ sol, dir }: { sol: number; dir: "prev" | "next" }) {
  const arrow =
    dir === "prev" ? <path d="m15 18-6-6 6-6" /> : <path d="m9 18 6-6-6-6" />;
  return (
    <Link
      href={`/devops/sol/${sol}`}
      className={`${panel} !p-5 flex items-center gap-3 min-h-[72px] hover:border-[#C4B5FD] transition-colors ${dir === "next" ? "justify-end text-right" : ""}`}
    >
      {dir === "prev" && <svg aria-hidden width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">{arrow}</svg>}
      <span className="flex flex-col">
        <span className="text-[13px] text-[#5F5F67]">{dir === "prev" ? "Oldingi kun" : "Keyingi kun"}</span>
        <span className="text-[18px] font-extrabold text-ink">SOL {sol}</span>
      </span>
      {dir === "next" && <svg aria-hidden width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">{arrow}</svg>}
    </Link>
  );
}

/** /devops/sol/<n> — the report of a single day. */
export default function SolReportPage({ params }: { params: { n: string } }) {
  const n = Number(params.n);
  const d = SOL_LOG[n];
  if (!d) notFound();
  const sols = loggedSols();
  const prev = sols.filter((s) => s < n).pop();
  const next = sols.find((s) => s > n);

  return (
    <Container className="pt-8 md:pt-12 pb-20 flex flex-col gap-6 md:gap-8">
      <div className="flex flex-col gap-2">
        <BackLink />
        <span className="font-mono text-[14px] text-[#5F5F67]">SOL {n} · {dateOf(n)}</span>
        <h1 className="text-[40px] md:text-[56px] font-extrabold leading-[1.02] tracking-tight text-ink">SOL {n} hisoboti</h1>
      </div>

      <section aria-label="Kun holati" className="flex flex-col md:flex-row gap-5">
        <StorySlot
          alt={`SOL ${n} storis rasmi`}
          caption="Storis rasmi (9:16) — qora fonda oq to'rsimon tana, og'rigan joylar qizil"
          className="w-full max-w-[300px] mx-auto md:mx-0 md:w-[280px] shrink-0"
        />
        <div className="flex-1 flex flex-col gap-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Metric label="Uyqu" value={d.sleep ?? "—"} unit={d.sleep !== undefined ? " soat" : undefined} />
            <Metric label="Energiya" value={d.energy ?? "—"} unit={d.energy !== undefined ? "/100" : undefined}>
              {d.energy !== undefined && <Bar value={d.energy} max={100} label="Energiya" />}
            </Metric>
            <Metric label="O'qish" value={fmt(d.hours)} unit=" soat" />
          </div>

          <section aria-labelledby="pain-title" className={`${panel} !p-5 md:!p-6 flex flex-col gap-3`}>
            <div className="flex items-center justify-between gap-3">
              <h2 id="pain-title" className="flex items-center gap-2 text-[22px] font-extrabold text-ink">
                <svg aria-hidden width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 9v4" /><path d="M12 17h.01" /><path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" /></svg>
                Og&apos;riq
              </h2>
              {d.pain && <span className="text-[14px] font-semibold text-[#5F5F67]">{d.pain.length} ta joy</span>}
            </div>
            {d.pain === undefined ? (
              <p className="text-[16px] text-[#5F5F67]">Kiritilmagan</p>
            ) : d.pain.length === 0 ? (
              <p className="text-[16px] text-ink">Yo&apos;q</p>
            ) : (
              <ul className="flex flex-col gap-2">
                {d.pain.map((p, i) => (
                  <li key={p} className="flex items-center gap-3 rounded-xl border border-line px-4 py-3 text-[17px] font-semibold text-ink">
                    <span aria-hidden className="w-7 h-7 rounded-full bg-ink text-white grid place-items-center text-[13px]">{i + 1}</span>
                    {p}
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section aria-labelledby="video-title" className={`${panel} !p-5 md:!p-6 flex items-center gap-4`}>
            <span aria-hidden className="w-12 h-12 rounded-full bg-accent-soft grid place-items-center shrink-0">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="#0A0A0A"><path d="M8 5v14l11-7Z" /></svg>
            </span>
            <div>
              <h2 id="video-title" className="text-[18px] font-extrabold text-ink">Kechki video</h2>
              <p className="text-[15px] text-[#5F5F67]">[Kechki video havolasi]</p>
            </div>
          </section>
        </div>
      </section>

      <section aria-label="Kun xulosasi" className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className={`${panel} flex flex-col gap-3`}>
          <h2 className="flex items-center gap-2 text-[22px] font-extrabold text-ink">
            <span aria-hidden className="w-7 h-7 rounded-full bg-accent text-white grid place-items-center">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6 9 17l-5-5" /></svg>
            </span>
            Bugun o&apos;rgandim
          </h2>
          <ul className="list-disc pl-5 text-[16px] leading-relaxed text-[#5F5F67]">
            <li>[O&apos;rganilgan mavzu 1]</li>
            <li>[O&apos;rganilgan mavzu 2]</li>
            <li>[O&apos;rganilgan mavzu 3]</li>
          </ul>
        </div>
        <div className={`${panel} flex flex-col gap-3`}>
          <h2 className="flex items-center gap-2 text-[22px] font-extrabold text-ink">
            <span aria-hidden className="w-7 h-7 rounded-full border-2 border-ink grid place-items-center text-[14px] font-black">?</span>
            Tushunarsiz qoldi
          </h2>
          <ul className="list-disc pl-5 text-[16px] leading-relaxed text-[#5F5F67]">
            <li>[Savol yoki mavzu 1]</li>
            <li>[Savol yoki mavzu 2]</li>
          </ul>
        </div>
      </section>

      <nav aria-label="Sollar bo'yicha" className="grid grid-cols-2 gap-3">
        <div>{prev !== undefined && <NavCard sol={prev} dir="prev" />}</div>
        <div>{next !== undefined && <NavCard sol={next} dir="next" />}</div>
      </nav>
    </Container>
  );
}
