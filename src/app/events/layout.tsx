export const dynamic = 'force-dynamic'

export default function App({ children }: { children: React.ReactNode }) {
  return (
    <div className='min-h-screen bg-neutral-950'>
      <div className='container mx-auto px-6 py-8 flex flex-col items-center w-full max-w-[1232px]'>
        <main className='bg-neutral-950 w-full'>{children}</main>
      </div>
    </div>
  );
}
