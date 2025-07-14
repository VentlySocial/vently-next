"use server";

import { revalidatePath } from 'next/cache';
import { adLandingPageService } from '@/dal/services/ad-landing-page-service';

export async function deleteLanding(id: string) {
  await adLandingPageService.deleteById(id);
  revalidatePath('/dev/landings');
}

export async function bulkAddLandings(landings: Array<{ keyword: string; path: string; title: string; description: string }>) {
  await Promise.all(
    landings.map((landing) =>
      adLandingPageService.createAdLandingPage({ ...landing })
    )
  );
  revalidatePath('/dev/landings');
} 