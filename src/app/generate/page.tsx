import { redirect } from 'next/navigation';

export default async function GeneratePage({
  searchParams,
}: {
  searchParams: Promise<{ prompt?: string }>;
}) {
  const q = await searchParams;
  const prompt = q.prompt;
  if (prompt !== undefined && prompt !== '') {
    redirect(`/my-prompt?prompt=${encodeURIComponent(prompt)}`);
  }
  redirect('/my-prompt');
}
