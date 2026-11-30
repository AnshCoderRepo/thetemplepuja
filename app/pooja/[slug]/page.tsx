import { redirect } from "next/navigation";

interface Params {
  params: Promise<{ slug: string }>;
}

export default async function PoojaRedirectPage({ params }: Params) {
  const { slug } = await params;
  redirect(`/puja/${slug}`);
}
