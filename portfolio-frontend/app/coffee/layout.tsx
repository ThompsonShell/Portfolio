import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Qahva",
  description: "Bir piyola qahva ustida suhbat — online yoki Toshkentda.",
};

/** Supplies the page metadata, which the client-side page cannot export. */
export default function CoffeeLayout({ children }: { children: React.ReactNode }) {
  return children;
}
