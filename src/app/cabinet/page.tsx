import { redirect } from 'next/navigation';
import { cookies } from 'next/headers';
import { CabinetClient } from '@/components/cabinet/CabinetClient';
import { CabinetOverview } from '@/types';

async function getCabinetOverview(): Promise<CabinetOverview | null> {
  try {
    const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';
    const cookieStore = await cookies();
    const accessToken = cookieStore.get('access_token');

    if (!accessToken) {
      return null;
    }

    const res = await fetch(`${baseUrl}/api/cabinet/overview`, {
      headers: {
        Cookie: `access_token=${accessToken.value}`,
      },
      cache: 'no-store',
    });

    if (!res.ok) {
      if (res.status === 401) {
        return null;
      }
      throw new Error('Failed to fetch cabinet overview');
    }

    return res.json();
  } catch (error) {
    console.error('Error fetching cabinet overview:', error);
    return null;
  }
}

export default async function CabinetPage() {
  const data = await getCabinetOverview();

  if (!data) {
    redirect('/?login=true&callbackUrl=/cabinet');
  }

  return <CabinetClient initialData={data} />;
}
