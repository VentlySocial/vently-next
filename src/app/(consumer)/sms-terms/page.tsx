import React from 'react';
import { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'SMS Terms of Service | Vently',
  description: 'SMS Terms of Service for Vently',
};

export default function SmsTermsPage() {
  return (
    <div className='container items-center mx-auto max-w-4xl py-12'>
      <div className='mb-8 flex items-center gap-4'>
        <Button variant='ghost' size='icon' asChild>
          <Link href='/'>
            <ArrowLeft className='h-4 w-4' /> Back
          </Link>
        </Button>
      </div>
      <h1 className='text-3xl font-bold mb-4'>SMS Terms of Service</h1>
      <p className='text-sm text-gray-500 mb-10'>Last Updated: July 29, 2025</p>

      <section className='space-y-6'>
        <div>
          <h2 className='text-xl font-semibold mb-2'>1. Program Description</h2>
          <p>
            By opting in to the Vently SMS program, you agree to receive
            recurring messages about upcoming events, ticket drops, community
            updates, exclusive offers, and real-time event alerts. Message
            frequency may vary depending on your activity and preferences.
          </p>
        </div>

        <div>
          <h2 className='text-xl font-semibold mt-6'>
            2. Opt-Out Instructions
          </h2>
          <p>
            You can cancel the SMS service at any time. Just text{' '}
            <span className='font-semibold'>STOP</span> to our short code. After
            you send the message STOP, you&apos;ll receive a confirmation message
            that you&apos;ve been unsubscribed. You will no longer receive SMS
            messages from us. To rejoin, simply sign up again through our
            platform.
          </p>
        </div>

        <div>
          <h2 className='text-xl font-semibold mt-6'>3. Help &amp; Support</h2>
          <p>
            If youre experiencing issues with the messaging program, reply with
            the keyword <span className='font-semibold'>HELP</span> for more
            assistance, or contact us directly at{' '}
            <a
              href='mailto:contact@vently.com'
              className='text-blue-500 hover:underline'>
              contact@vently.com
            </a>
            .
          </p>
        </div>

        <div>
          <h2 className='text-xl font-semibold mt-6'>4. Carrier Disclaimer</h2>
          <p>Carriers are not liable for delayed or undelivered messages.</p>
        </div>

        <div>
          <h2 className='text-xl font-semibold mt-6'>
            5. Message &amp; Data Rates
          </h2>
          <p>
            Standard message and data rates may apply for messages sent to and
            from us. Message frequency: up to 4 messages per week. Contact your
            wireless provider for more details about your plan.
          </p>
        </div>

        <div>
          <h2 className='text-xl font-semibold mt-6'>6. Privacy</h2>
          <p>
            For information on how we collect and use your data, please review
            our{' '}
            <Link href='/privacy' className='text-blue-500 hover:underline'>
              Privacy Policy
            </Link>
            .
          </p>
        </div>
      </section>
    </div>
  );
}
