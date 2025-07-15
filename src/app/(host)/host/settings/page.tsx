import { organizationService } from '@/dal/services/organization-service'
import { getSession } from '@/lib/session'
import { redirect } from 'next/navigation'
import { SettingsContainer } from './_components/settings-container'
import { config } from '@/configs/config'
import { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Vently :: Organization Settings',
};

export default async function HostSettingsPage() {
  
  const session = await getSession()
  if (!session || !session.currentHostOrganizationId) redirect('/login')

  const organization = await organizationService.getOrganizationById(session.currentHostOrganizationId!)

  if (!organization) redirect('/login')

  return (
    <main className="flex flex-col items-center w-full max-w-[1232px] mx-auto py-10 px-4">
      <section className="flex flex-col items-start w-full gap-6">
        <SettingsContainer organization={organization} mapApiKey={config.googleMaps.apiKey} />
      </section>
    </main>
  )
}
