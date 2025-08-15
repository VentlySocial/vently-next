import { organizationService } from '@/dal/services/organization-service';
import { redirect } from 'next/navigation';
import { SettingsContainer } from './_components/settings-container';
import { Metadata } from 'next';
import { OrganizationRole } from '@/dal/dto/user.dto';
import { getSession } from '@/lib/session/web-session';

export const metadata: Metadata = {
  title: 'Vently :: Organization Settings',
};

export default async function HostSettingsPage() {
  const session = await getSession();
  if (!session || !session.currentHostOrganizationId) redirect('/login');
  const organization = await organizationService.getOrganizationById(
    session.currentHostOrganizationId!
  );
  if (!organization) redirect('/login');
  const organizationRole = session.hostOrganizations.find(
    (o) => o.organization_id === organization?.id
  )?.role;

  if (!organizationRole) redirect('/login');

  const canDelete =
    session.isVentlyAdmin || organizationRole === OrganizationRole.OWNER;

  return (
    <main className='flex flex-col items-center w-full max-w-[1232px] mx-auto py-10 px-4'>
      <section className='flex flex-col items-start w-full gap-6'>
        <SettingsContainer organization={organization} canDelete={canDelete} />
      </section>
    </main>
  );
}
