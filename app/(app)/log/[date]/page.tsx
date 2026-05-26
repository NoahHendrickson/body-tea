import { redirect } from "next/navigation";

interface LogPageProps {
  params: Promise<{ date: string }>;
}

export default async function LogPage({ params }: LogPageProps) {
  const { date } = await params;
  redirect(`/today#log-${date}`);
}
