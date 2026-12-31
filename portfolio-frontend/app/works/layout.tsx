import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Ishlar",
  description: "Real loyihalar, real natijalar — web, mobile, API va open source ishlari.",
};

/** Supplies the page metadata, which the client-side page cannot export. */
export default function WorksLayout({ children }: { children: React.ReactNode }) {
  return children;
}
