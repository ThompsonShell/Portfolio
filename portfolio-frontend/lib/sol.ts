/** 60 SOL DevOps log. Add one entry a day: study hours, sleep, energy and pain. */
export const SOL_START = "2026-12-05"; // SOL 0
export const SOL_TOTAL = 60;

export type SolEntry = {
  /** Study hours. */
  hours: number;
  /** Sleep hours. */
  sleep?: number;
  /** Energy, 0–100. */
  energy?: number;
  /** Where it hurt. [] means no pain; undefined means not entered yet. */
  pain?: string[];
  /** Short note shown in the activity map tooltip. */
  note?: string;
};

export const SOL_LOG: Record<number, SolEntry> = {
  0: { hours: 0, sleep: 8, energy: 0, pain: [] },
  1: { hours: 5.5, sleep: 6, energy: 26, pain: ["Ko'z"] },
  2: { hours: 2, sleep: 6, energy: 10, pain: ["Tish", "Oyoq panjalari"] },
  3: { hours: 0, sleep: 9, energy: 0 },
};

export type SolStage = {
  from: number;
  to: number;
  name: string;
  /** Number of lessons in the stage. */
  lessons: number;
  /** Lessons finished so far. */
  done: number;
  /** Topics covered, from the original course plan. */
  topics: string;
  /** Page for the stage, when it has one. */
  href?: string;
};

export const SOL_STAGES: SolStage[] = [
  { from: 1, to: 12, name: "Poydevor", lessons: 3, done: 0, topics: "Linux, bash, tarmoq", href: "/devops/poydevor" },
  { from: 13, to: 24, name: "VM ijaraga olish", lessons: 7, done: 0, topics: "VM, Nginx, DNS, deploy, backup, baza" },
  { from: 25, to: 33, name: "Konteynerlar", lessons: 6, done: 0, topics: "Docker va Compose" },
  { from: 34, to: 42, name: "Kubernetes", lessons: 3, done: 0, topics: "Kubernetes va Helm" },
  { from: 43, to: 48, name: "CI/CD", lessons: 4, done: 0, topics: "CI/CD va Ansible" },
  { from: 49, to: 53, name: "AWS va GCP", lessons: 3, done: 0, topics: "AWS, GCP, Terraform" },
  { from: 54, to: 56, name: "Kuzatuv", lessons: 2, done: 0, topics: "Loglar va monitoring" },
  { from: 57, to: 60, name: "Xavfsizlik", lessons: 3, done: 0, topics: "Xavfsizlik va final loyiha" },
];

export const TOTAL_LESSONS = SOL_STAGES.reduce((s, st) => s + st.lessons, 0);

/** Logged sols, in order. */
export const loggedSols = () =>
  Object.keys(SOL_LOG)
    .map(Number)
    .sort((a, b) => a - b);

/** The current sol is the latest one with an entry. */
export const currentSol = () => Math.max(0, ...loggedSols());

/** The latest sol with a complete report (pain entered). */
export const latestReportSol = () =>
  [...loggedSols()].reverse().find((s) => SOL_LOG[s].pain !== undefined) ?? 0;

/** Calendar date (YYYY-MM-DD) of a sol. */
export const dateOf = (sol: number) =>
  new Date(Date.parse(SOL_START) + sol * 86400000).toISOString().slice(0, 10);

/** Study hours logged so far. */
export const totalHours = () =>
  Object.values(SOL_LOG).reduce((s, d) => s + d.hours, 0);

/** Number of stages with every lesson finished. */
export const stagesDone = () =>
  SOL_STAGES.filter((st) => st.done >= st.lessons).length;

/** Lessons finished across all stages. */
export const lessonsDone = () => SOL_STAGES.reduce((s, st) => s + st.done, 0);

/** Share of a stage the plan expects to be finished on a given sol (0–1). */
export const plannedFraction = (st: SolStage, sol: number) =>
  sol < st.from ? 0 : sol >= st.to ? 1 : (sol - st.from + 1) / (st.to - st.from + 1);

/** Lessons the plan expects to be finished by a given sol. */
export const plannedLessons = (sol: number) =>
  SOL_STAGES.reduce((s, st) => s + st.lessons * plannedFraction(st, sol), 0);

/** Rounds to two decimals and drops trailing zeros. */
export const fmt = (n: number) => String(Math.round(n * 100) / 100);
