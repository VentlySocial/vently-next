export default async function AuthLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className='min-h-screen bg-neutral-950 flex flex-col'>
      <div className='flex-1 container mx-auto px-6 py-0 flex mb-12 flex-col items-center w-full max-w-[1232px] flex-1'>
        <main className='bg-neutral-950 w-full flex-1'>{children}</main>
      </div>
    </div>
  );
}
