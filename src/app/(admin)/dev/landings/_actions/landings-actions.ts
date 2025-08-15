"use server";

import { revalidatePath } from 'next/cache';
import { adLandingPageService } from '@/dal/services/ad-landing-page-service';
import { getSession } from '@/lib/session/web-session';

export async function deleteLanding(id: string) {
  const session = await getSession();
  if (!session) {
    throw new Error('User not authenticated');
  }

  if (!session.isVentlyAdmin) {
    throw new Error('User does not have access to this action');
  }

  await adLandingPageService.deleteById(id);
  revalidatePath('/dev/landings');
}

export async function bulkAddLandings(landings: Array<{ keyword: string; path: string; title: string; description: string }>) {
  const session = await getSession();
  if (!session) {
    throw new Error('User not authenticated');
  }

  if (!session.isVentlyAdmin) {
    throw new Error('User does not have access to this action');
  }
  
  await Promise.all(
    landings.map((landing) =>
      adLandingPageService.createAdLandingPage({ ...landing })
    )
  );
  revalidatePath('/dev/landings');
} 