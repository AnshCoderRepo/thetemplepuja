import { redirect, RedirectType } from "next/navigation";

export default function PrivacyRedirect() {
  redirect("/privacy-policy", RedirectType.replace);
}
