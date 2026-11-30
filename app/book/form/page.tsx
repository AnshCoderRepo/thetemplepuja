import { redirect, RedirectType } from "next/navigation";

export default function BookFormPage() {
  redirect("/book", RedirectType.replace);
}
