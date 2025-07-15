import { Metadata } from "next";
import { adLandingPageService } from '@/dal/services/ad-landing-page-service';
import { AdLandingPageDTO } from '@/dal/dto/ad-landing-page.dto';
import { Suspense } from 'react';
import LandingsTable from './_components/landings-table';
import CsvUpload from './_components/csv-upload';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: "Vently :: Ad Landing Pages",
  description: "Manage and upload ad landing pages for Vently.",
};

async function getLandings(): Promise<AdLandingPageDTO[]> {
  return adLandingPageService.findAll();
}

export default async function LandingsPage() {
  const landings = await getLandings();
  return (
    <main className="max-w-4xl mx-auto p-4">
      <h1 className="text-2xl font-bold mb-4">Ad Landing Pages</h1>
      <div className="mb-6">
        <Suspense fallback={<div>Loading CSV upload...</div>}>
          <CsvUpload />
        </Suspense>
      </div>
      <Suspense fallback={<div>Loading landing pages...</div>}>
        <LandingsTable landings={landings} />
      </Suspense>
    </main>
  );
} 