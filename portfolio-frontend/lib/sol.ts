/** 60 SOL DevOps log. Add one line a day: study hours and, optionally, a note. */
export const SOL_START = "2026-12-05"; // SOL 0

export const SOL_LOG: Record<number, { hours: number; note?: string }> = {
  0: { hours: 0 },
};

export const SOL_STAGES = [
  { from: 1, to: 12, name: "Linux, bash, tarmoq" },
  { from: 13, to: 24, name: "VM, Nginx, DNS, deploy, backup, baza" },
  { from: 25, to: 33, name: "Docker va Compose" },
  { from: 34, to: 42, name: "Kubernetes va Helm" },
  { from: 43, to: 48, name: "CI/CD va Ansible" },
  { from: 49, to: 53, name: "AWS, GCP, Terraform" },
  { from: 54, to: 56, name: "Loglar va monitoring" },
  { from: 57, to: 60, name: "Xavfsizlik va final loyiha" },
];
