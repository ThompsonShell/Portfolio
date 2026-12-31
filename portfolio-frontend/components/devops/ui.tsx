import Link from "next/link";

/** Shared building blocks for the /devops pages. */

export const panel = "bg-surface border border-line rounded-[28px] p-6 md:p-8";

/** Link back to the parent page. */
export function BackLink({ href = "/devops", label = "60 SOL: DevOps yo'li" }: { href?: string; label?: string }) {
  return (
    <Link
      href={href}
      className="inline-flex items-center gap-1.5 min-h-[44px] text-[15px] font-semibold text-[#6D28D9] hover:text-[#4C1D95]"
    >
      <svg aria-hidden width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="m15 18-6-6 6-6" />
      </svg>
      {label}
    </Link>
  );
}

/** Small label above a heading. */
export function Eyebrow({ children }: { children: React.ReactNode }) {
  return (
    <span className="font-mono text-[12px] font-semibold uppercase tracking-[0.08em] text-[#6D28D9]">
      {children}
    </span>
  );
}

/** Rounded tag. */
export function Pill({ children, tone = "soft" }: { children: React.ReactNode; tone?: "soft" | "plain" | "dark" }) {
  const tones = {
    soft: "bg-accent-soft text-[#6D28D9]",
    plain: "bg-canvas text-ink border border-line",
    dark: "bg-ink text-white",
  } as const;
  return (
    <span className={`inline-flex items-center rounded-full px-3 py-1 text-[13px] font-semibold ${tones[tone]}`}>
      {children}
    </span>
  );
}

/** Accessible progress bar; the fill is clamped to 0–100%. */
export function Bar({ value, max, label }: { value: number; max: number; label: string }) {
  const pct = Math.max(0, Math.min(100, (value / max) * 100));
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={value}
      className="h-2 rounded-full bg-[#EEEDEB] overflow-hidden"
    >
      <div className="h-full rounded-full bg-accent" style={{ width: `${pct}%` }} />
    </div>
  );
}

/** Tile with a label, a large number and optional extra content. */
export function StatTile({
  label,
  value,
  unit,
  children,
}: {
  label: string;
  value: React.ReactNode;
  unit?: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="bg-surface border border-line rounded-3xl p-5 md:p-6 flex flex-col gap-2">
      <span className="text-[14px] font-medium text-[#5F5F67]">{label}</span>
      <span className="text-[34px] md:text-[40px] font-extrabold leading-none tracking-tight text-ink">
        {value}
        {unit && <span className="text-[18px] font-semibold text-[#5F5F67]">{unit}</span>}
      </span>
      {children}
    </div>
  );
}

/** 9:16 slot for a story image; shows a caption until a picture is supplied. */
export function StorySlot({ src, alt, caption, className = "" }: { src?: string; alt: string; caption: string; className?: string }) {
  return (
    <div className={`aspect-[9/16] rounded-2xl overflow-hidden bg-ink text-white/70 grid place-items-center text-center ${className}`}>
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt={alt} className="w-full h-full object-cover" />
      ) : (
        <span className="px-3 text-[12px] leading-snug">{caption}</span>
      )}
    </div>
  );
}
