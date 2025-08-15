import { AdminNavbar } from './_components/admin-navbar';
import { getSession } from '@/lib/session/web-session';
import { Footer } from '../../components/footer';
import { redirect } from 'next/navigation';
import { userService } from '@/dal/services/user-service';
import { SessionProvider } from '@/components/session-provider';

export default async function AdminLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const session = await getSession();

  if (!session) redirect('/login');

  const user = await userService.getUserById(session.userId);

  if (!user) redirect('/login');

  return (
    <div className='min-h-screen bg-neutral-950 flex flex-col'>
      <SessionProvider initialSession={session} initialUser={user}>
        <div className='bg-neutral-900 w-full mb-4'>
          <div className='container mx-auto px-6 py-0 mt-2 mb-1 flex flex-col items-center w-full max-w-[1232px] flex-1'>
            <AdminNavbar />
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
