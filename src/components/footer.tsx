import Link from 'next/link';
import Image from 'next/image';
import { isLaunched, isMvp } from '@/configs/client-flags';
import { TZDate } from '@/lib/tz-date';

export function Footer() {
  return (
    <footer className='bg-neutral-900 border-t border-neutral-800'>
      <div className='container mx-auto px-6 py-8 max-w-[1232px]'>
        <div className='flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0'>
          {/* Logo and Company Name */}
          <div className='flex items-center space-x-3'>
            <Image
              src='/logo.png'
              alt='Vently Logo'
              width={32}
              height={32}
              className='w-8 h-8'
            />
            <span className='text-white font-semibold text-lg'>Vently</span>
          </div>

          {/* Navigation Links */}
          <nav className='flex items-center space-x-6'>
            <Link
              href='https://about.vently.com/'
              className='text-neutral-400 hover:text-white transition-colors duration-200'>
              About
            </Link>
            <Link
              href='/privacy'
              className='text-neutral-400 hover:text-white transition-colors duration-200'>
              Privacy
            </Link>
            <Link
              href='/terms'
              className='text-neutral-400 hover:text-white transition-colors duration-200'>
              Terms
            </Link>
            <Link
              href='mailto:contact@vently.com'
              className='text-neutral-400 hover:text-white transition-colors duration-200'>
              Contact
            </Link>
          </nav>
          {isLaunched() && (
            <nav className='flex items-center space-x-6'>
              { !isMvp() && <Link
                href='/tickets'
                className='text-neutral-400 hover:text-white transition-colors duration-200'>
                My Tickets
              </Link>
              }
              { isLaunched() && <Link
                href='/events'
                className='text-neutral-400 hover:text-white transition-colors duration-200'>
                Host Dashboard
              </Link>
              }
            </nav>
          )}
          {/* Copyright */}
          <div className='text-neutral-500 text-sm'>
            © {TZDate.now().toDate().getFullYear()} Vently. All rights reserved.
          </div>
        </div>
      </div>
    </footer>
  );
}
