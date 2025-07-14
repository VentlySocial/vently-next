import { HostNavbar } from './_components/host-navbar';
import { getSession } from '@/lib/session';
import { Footer } from '../../components/footer';
import { redirect } from 'next/navigation';
import { userService } from '@/dal/services/user-service';
import { organizationService } from '@/dal/services/organization-service';

export default async function HostLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const session = await getSession();

  if (!session) redirect('/login')

  const user = await userService.getUserById(session.userId)

  if (!user) redirect('/login')

  const organizations = await organizationService.getOrganizationsByIds(session.hostOrganizations.map(org => org.organization_id))
  const currentOrganization = organizations.find(org => org.id === session.currentHostOrganizationId)
  const currentRole = session.hostOrganizations.find(org => org.organization_id === session.currentHostOrganizationId)?.role

  return (
    <div className='min-h-screen bg-neutral-950 flex flex-col'>
      <div className='container mx-auto px-6 py-8 flex flex-col items-center w-full max-w-[1232px] flex-1'>
        <HostNavbar session={session || undefined} user={user!} currentOrganization={currentOrganization!} currentRole={currentRole!} organizations={organizations} />
        <main className='bg-neutral-950 w-full flex-1'>{children}</main>
      </div>
      <Footer />
    </div>
  );
}
