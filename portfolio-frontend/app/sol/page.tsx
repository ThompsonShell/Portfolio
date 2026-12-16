import { redirect } from "next/navigation";

/** The tracker moved to /devops; keep old links working. */
export default function SolPage() {
  redirect("/devops");
}
