import { ConsumerNavbar } from './_components/consumer-navbar';
import { getSession } from '@/lib/session';
import { Footer } from '../../components/footer';

import { userService } from '@/dal/services/user-service';
import { UserDTO } from '@/dal/dto/user.dto';
import { SessionProvider } from '@/components/session-provider';

export default async function ConsumerLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const session = await getSession();

  let user: UserDTO | null = null;

  if (session) {
    user = await userService.getUserById(session.userId);
  }

  return (
    <div className='min-h-screen bg-neutral-950 flex flex-col'>
      <SessionProvider initialSession={session} initialUser={user}>
        <div className='bg-neutral-900 w-full mb-4'>
          <div className='container mx-auto px-6 py-0 flex flex-col items-center w-full max-w-[1232px] flex-1'>
            <ConsumerNavbar />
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
