import type { Metadata } from "next";
import Link from "next/link";
import Container from "@/components/ui/Container";
import { BackLink, Bar, Pill, panel } from "@/components/devops/ui";

export const metadata: Metadata = {
  title: "Poydevor quramiz",
  description: "60 SOL DevOps yo'lining 1-bosqichi: Linux, bash, protsesslar va tarmoq.",
};

const LESSONS = [
  { title: "Linux - shell bor joyda, yo'l bor", progress: 0 },
  { title: "Protsesslar, bash skript va systemd", progress: 0 },
  { title: "Muloqot - IP, port va protokollar", progress: 0 },
];

const MISSION_STEPS = [
  { tool: "ssh", text: "serverga kirish" },
  { tool: "bash", text: "disk tekshiruv skripti" },
  { tool: "systemd", text: "skriptni yurgizish" },
];

const LABS = [
  { name: "linux-asoslari", text: "Fayl tizimi, asosiy buyruqlar va ruxsatlar." },
  { name: "terminal-muharrirlari", text: "Fayllarni to'g'ridan-to'g'ri terminalda tahrirlash." },
  { name: "bash-asoslari", text: "O'zgaruvchilar, shartlar, sikllar va birinchi skriptlar." },
  { name: "tarmoq", text: "IP manzil, port va protokollar amalda." },
  { name: "http-asoslari", text: "So'rov va javob, metodlar, status kodlar." },
  { name: "ssh-asoslari", text: "Masofadagi serverga xavfsiz ulanish." },
];

const ORDER = [
  { range: "SOL 1–5", labs: ["linux-asoslari"] },
  { range: "SOL 6–8", labs: ["terminal-muharrirlari", "bash-asoslari"] },
  { range: "SOL 9–10", labs: ["tarmoq", "http-asoslari"] },
  { range: "SOL 11–12", labs: ["ssh-asoslari"], mission: true },
];

const code = "font-mono text-[14px] rounded-lg bg-canvas border border-line px-2 py-0.5 text-ink";

/** /devops/poydevor — stage 1 of the course: lessons, mission and labs. */
export default function PoydevorPage() {
  const avg = LESSONS.reduce((s, l) => s + l.progress, 0) / LESSONS.length;

  return (
    <Container className="pt-8 md:pt-12 pb-20 flex flex-col gap-6 md:gap-8">
      <section aria-labelledby="page-title" className="flex flex-col gap-3">
        <BackLink />
        <div className="flex flex-wrap gap-2">
          <Pill>1-bosqich</Pill>
          <Pill tone="plain">SOL 1–12</Pill>
        </div>
        <h1 id="page-title" className="text-[40px] md:text-[56px] font-extrabold leading-[1.02] tracking-tight text-ink">
          Poydevor quramiz
        </h1>
        <p className="max-w-2xl text-[17px] leading-relaxed text-[#5F5F67]">
          Keyingi barcha bosqichlar shu asosga quriladi: Linux, bash, protsesslar va tarmoq.
        </p>
        <div className="flex flex-wrap gap-2">
          {["Linux", "bash", "Protsesslar", "Tarmoq"].map((t) => (
            <Pill key={t} tone="plain">{t}</Pill>
          ))}
        </div>
      </section>

      <section aria-labelledby="lessons-title" className={`${panel} flex flex-col gap-4`}>
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="lessons-title" className="text-[26px] font-extrabold text-ink">Darslar</h2>
          <span className="text-[14px] font-semibold text-[#5F5F67]">{LESSONS.length} dars · {Math.round(avg)}% bajarildi</span>
        </div>
        <ol className="flex flex-col gap-3">
          {LESSONS.map((l, i) => (
            <li key={l.title} className="rounded-2xl border border-line p-4 md:p-5 flex flex-col md:flex-row md:items-center gap-3 md:gap-5">
              <span className="font-mono text-[14px] font-bold text-[#6D28D9]">{String(i + 1).padStart(2, "0")}</span>
              <h3 className="flex-1 text-[18px] font-bold text-ink">{l.title}</h3>
              <div className="flex items-center gap-3 md:w-[220px]">
                <div className="flex-1"><Bar value={l.progress} max={100} label={`${i + 1}-dars`} /></div>
                <span className="text-[14px] font-semibold text-[#5F5F67] w-10 text-right">{l.progress}%</span>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="mission-title" className="rounded-[28px] bg-ink text-white p-6 md:p-10 flex flex-col gap-5">
        <div className="flex flex-wrap items-center gap-3">
          <span className="rounded-full bg-accent px-3 py-1 font-mono text-[12px] font-bold tracking-[0.1em]">MISSIYA</span>
          <span className="text-[14px] text-[#D4D4D8]">SOL 11–12 da bajariladi</span>
        </div>
        <h2 id="mission-title" className="max-w-3xl text-[26px] md:text-[34px] font-extrabold leading-tight">
          SSH bilan serverga kiring va disk holatini tekshiradigan bash skriptni systemd orqali yurgizing.
        </h2>
        <ol aria-label="Missiya qadamlari" className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {MISSION_STEPS.map((s, i) => (
            <li key={s.tool} className="rounded-2xl border border-white/15 p-4 flex items-center gap-3">
              <span className="w-8 h-8 rounded-full bg-white text-ink grid place-items-center text-[14px] font-black">{i + 1}</span>
              <span className="flex flex-col">
                <code className="font-mono text-[15px] font-bold text-[#C4B5FD]">{s.tool}</code>
                <span className="text-[14px] text-[#D4D4D8]">{s.text}</span>
              </span>
            </li>
          ))}
        </ol>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-2 lg:items-start gap-4 md:gap-5">
        <section aria-labelledby="labs-title" className={`${panel} flex flex-col gap-4`}>
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 id="labs-title" className="text-[26px] font-extrabold text-ink">Lablar</h2>
            <span className="text-[14px] font-semibold text-[#5F5F67]">{LABS.length} ta amaliy lab</span>
          </div>
          <ul className="flex flex-col divide-y divide-line">
            {LABS.map((l) => (
              <li key={l.name} className="py-3 flex flex-col gap-1">
                <code className={`${code} self-start`}>{l.name}</code>
                <span className="text-[15px] text-[#5F5F67]">{l.text}</span>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="order-title" className={`${panel} flex flex-col gap-4`}>
          <h2 id="order-title" className="text-[26px] font-extrabold text-ink">Taklif etilgan tartib</h2>
          <ol className="flex flex-col gap-3">
            {ORDER.map((o) => (
              <li key={o.range} className="flex gap-4 items-start">
                <span className="shrink-0 w-[92px] rounded-lg bg-accent-soft text-[#6D28D9] px-2 py-1 text-center font-mono text-[13px] font-bold">{o.range}</span>
                <span className="flex flex-wrap gap-2 pt-0.5">
                  {o.labs.map((l) => (
                    <code key={l} className={code}>{l}</code>
                  ))}
                  {o.mission && <span className="text-[14px] font-bold text-ink">+ Missiya</span>}
                </span>
              </li>
            ))}
          </ol>
        </section>
      </div>

      <section aria-labelledby="deep-title" className={`${panel} flex flex-col md:flex-row md:items-center justify-between gap-4`}>
        <div>
          <h2 id="deep-title" className="text-[24px] font-extrabold text-ink">Chuqurroq o&apos;rganish</h2>
          <p className="mt-1 text-[15px] text-[#5F5F67]">[Manbalar ro&apos;yxati]</p>
        </div>
        <Link href="/devops" className="inline-flex items-center min-h-[48px] px-5 rounded-xl border border-line text-[15px] font-semibold text-ink hover:border-ink">
          Barcha bosqichlar
        </Link>
      </section>
    </Container>
  );
}
