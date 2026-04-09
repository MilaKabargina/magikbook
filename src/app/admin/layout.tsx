import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';

/**
 * Только залогиненный админ. Иначе: нет cookie → логин; не админ → главная.
 */
export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const cookieStore = await cookies();
  const access = cookieStore.get('access_token');
  if (!access) {
    redirect('/?login=true&callbackUrl=/admin/moderation');
  }

  const cookieHeader = cookieStore.getAll().map((c) => `${c.name}=${c.value}`).join('; ');
  const backend = process.env.BACKEND_URL || 'http://localhost:8000';

  const r = await fetch(`${backend}/api/auth/me`, {
    headers: { Cookie: cookieHeader },
    cache: 'no-store',
  });

  if (!r.ok) {
    redirect('/?login=true&callbackUrl=/admin/moderation');
  }

  const me = (await r.json()) as { is_admin?: boolean };
  if (!me.is_admin) {
    redirect('/');
  }

  return <>{children}</>;
}
