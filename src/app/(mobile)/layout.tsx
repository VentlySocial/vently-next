import { getSession } from '@/lib/session/web-session';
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
    <div className='min-h-screen flex flex-col'>
      <SessionProvider initialSession={session} initialUser={user}>
        <div className='container mx-auto px-6 py-0 flex mb-12 flex-col items-center w-full max-w-[1232px] flex-1'>
          <main className='bg-neutral-950 w-full flex-1'>{children}</main>
        </div>
      </SessionProvider>
      <Footer />
    </div>
  );
}
