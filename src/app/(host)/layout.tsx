import { HostNavbar } from './_components/host-navbar';
import { getSession } from '@/lib/session';
import { Footer } from '../../components/footer';

export default async function HostLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const session = await getSession();

  return (
    <div className='min-h-screen bg-neutral-950 flex flex-col'>
      <div className='container mx-auto px-6 py-8 flex flex-col items-center w-full max-w-[1232px] flex-1'>
        <HostNavbar session={session || undefined} />
        <main className='bg-neutral-950 w-full flex-1'>{children}</main>
      </div>
      <Footer />
    </div>
  );
}
