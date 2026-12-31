import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Ustozlar",
  description: "Menga yo'l ko'rsatgan, ilhom bergan va o'sishimga yordam bergan insonlar.",
};

/** Supplies the page metadata, which the client-side page cannot export. */
export default function MentorsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
