import { AdminNavbar } from './_components/admin-navbar';
import { getSession } from '@/lib/session';
import { Footer } from '../../components/footer';
import { redirect } from 'next/navigation';
import { userService } from '@/dal/services/user-service';

export default async function AdminLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const session = await getSession();

  if (!session) redirect('/login')

  const user = await userService.getUserById(session.userId)

  if (!user) redirect('/login')

  return (
    <div className='min-h-screen bg-neutral-950 flex flex-col'>
      <div className='container mx-auto px-6 py-8 flex flex-col items-center w-full max-w-[1232px] flex-1'>
        <AdminNavbar session={session || undefined} user={user} />
        <main className='bg-neutral-950 w-full flex-1'>{children}</main>
      </div>
      <Footer />
    </div>
  );
}
