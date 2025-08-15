import { HostNavbar } from './_components/host-navbar';
import { getSession } from '@/lib/session/web-session';
import { Footer } from '../../components/footer';
import { redirect } from 'next/navigation';
import { userService } from '@/dal/services/user-service';
import { organizationService } from '@/dal/services/organization-service';
import { SessionProvider } from '@/components/session-provider';

export default async function HostLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const session = await getSession();
  
  if (!session) {
    redirect('/login?forHost=true')
  }

  const user = await userService.getUserById(session.userId)
  
  if (!user) {
    redirect('/login?forHost=true')
  }

  const organizations = await organizationService.getOrganizationsByIds(session.hostOrganizations.map(org => org.organization_id))
  const currentOrganization = organizations.find(org => org.id === session.currentHostOrganizationId)
  const currentRole = session.hostOrganizations.find(org => org.organization_id === session.currentHostOrganizationId)?.role

  return (
    <div className='min-h-screen bg-neutral-950 flex flex-col'>
      <SessionProvider initialSession={session} initialUser={user} initialOrganization={currentOrganization} initialOrganizationRole={currentRole}>
        <div className='bg-transparent w-full mb-4'>
          <div className='py-0 px-4 lg:px-6 mt-2 mb-1 flex flex-col items-center w-full flex-1 justify-between'>
            <HostNavbar organizations={organizations} />
          </div>
        </div>
        <div className='container mx-auto px-6 py-0 flex mb-12 flex-col items-center w-full max-w-[1232px] flex-1'>
          <main className='bg-neutral-950 w-full flex-1'>{children}</main>
        </div>
      </SessionProvider>
      <Footer />
    </div>
  );
}
