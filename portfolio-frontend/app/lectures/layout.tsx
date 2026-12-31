import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Darslar",
  description: "Bosqichma-bosqich video darsliklar — real loyihalar bilan.",
};

/** Supplies the page metadata, which the client-side page cannot export. */
export default function LecturesLayout({ children }: { children: React.ReactNode }) {
  return children;
}
