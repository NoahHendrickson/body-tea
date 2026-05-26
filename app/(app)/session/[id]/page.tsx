import { redirect } from "next/navigation";

interface SessionPageProps {
  params: Promise<{ id: string }>;
}

export default async function SessionPage({ params }: SessionPageProps) {
  await params;
  redirect("/today");
}
