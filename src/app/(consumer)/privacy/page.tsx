import React from 'react';
import { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';

export const metadata: Metadata = {
  title: 'Privacy Policy | Vently',
  description: 'Privacy Policy for Vently',
};

export const dynamic = 'force-dynamic';

export default function PrivacyPage() {
  return (
    <div className='container items-center mx-auto max-w-4xl py-12'>
      <div className='mb-8 flex items-center gap-4'>
        <Button variant='ghost' size='icon' asChild>
          <Link href='/'>
            <ArrowLeft className='h-4 w-4' / > Back
          </Link>
        </Button>
      </div>
      <h1 className='text-3xl font-bold mb-4'>Privacy Policy</h1>
      <p className='text-sm text-gray-500 mb-10'>Last Updated: July 16, 2025</p>

      <section className='space-y-8'>
        <div>
          <h2 className='text-xl font-semibold'>About This Policy</h2>
          <p>
            This Privacy Policy explains how Vently collects, uses, and
            safeguards personal data linked to individuals who use our Services.
            It also applies to data collected from customers and sales
            prospects.
          </p>
        </div>

        <div>
          <h2 className='text-xl font-semibold'>Personal Data We Collect</h2>
          <ul className='list-disc list-inside space-y-2'>
            <li>
              From Users: Name, email, IP, device/browser info, cookies, and
              site activity.
            </li>
            <li>From Organizers: Payment info, tax data, marketing sources.</li>
            <li>
              From Consumers: Financial details during ticket purchase, event
              forms.
            </li>
            <li>From Sales Leads: Contact and meeting information.</li>
          </ul>
        </div>

        <div>
          <h2 className='text-xl font-semibold'>
            How We Use Your Personal Data
          </h2>
          <ul className='list-disc list-inside space-y-2'>
            <li>
              To provide Services, verify access, and improve functionality.
            </li>
            <li>To respond to inquiries and communicate with you.</li>
            <li>
              For internal operations like fraud prevention and customer
              support.
            </li>
            <li>For marketing and personalized recommendations.</li>
            <li>To facilitate communications from event Organizers.</li>
            <li>To meet legal obligations or enforce our Terms.</li>
          </ul>
        </div>

        <div>
          <h2 className='text-xl font-semibold'>Data Sharing & Transfers</h2>
          <p>We do not sell your Personal Data. We may share it with:</p>
          <ul className='list-disc list-inside space-y-2'>
            <li>Affiliates, in case of a merger or acquisition.</li>
            <li>Vendors for hosting, support, analytics, and marketing.</li>
            <li>
              Event Organizers and their partners for event-related activities.
            </li>
            <li>Social platforms via integrations or plugins.</li>
            <li>Authorities, when legally required.</li>
          </ul>
        </div>

        <div>
          <h2 className='text-xl font-semibold'>Your Data Rights</h2>
          <p>
            You may request to access, correct, or delete your data by emailing{' '}
            <a
              href='mailto:privacy@vently.com'
              className='text-blue-600 hover:underline'>
              privacy@vently.com
            </a>
            .
          </p>
          <p>
            Consumers can request deletion, but Organizers may retain copies of
            previously shared data in their own systems.
          </p>
        </div>

        <div>
          <h2 className='text-xl font-semibold'>Retention</h2>
          <p>
            We keep your data only as long as needed to fulfill the purpose for
            which it was collected, and to comply with legal or operational
            obligations.
          </p>
        </div>

        <div>
          <h2 className='text-xl font-semibold'>Your Choices</h2>
          <ul className='list-disc list-inside space-y-2'>
            <li>
              Opt out of Vently marketing emails or Organizer messages via
              unsubscribe links.
            </li>
            <li>
              Disconnect social media notifications through account settings.
            </li>
            <li>
              Essential service emails will still be sent unless you deactivate
              your account.
            </li>
          </ul>
        </div>

        <div>
          <h2 className='text-xl font-semibold'>
            Exclusions & Third-Party Links
          </h2>
          <p>
            This policy doesn&apos;t cover information you provide directly to
            Organizers or on public areas of the site. It also doesn&apos;t
            apply to third-party websites linked from our platform.
          </p>
        </div>

        <div>
          <h2 className='text-xl font-semibold'>International Users</h2>
          <p>
            If you access Vently from outside the U.S., your data will be
            processed and stored in the U.S., subject to U.S. laws and this
            policy.
          </p>
        </div>

        <div>
          <h2 className='text-xl font-semibold'>Children&apos;s Privacy</h2>
          <p>
            We do not knowingly collect data from children under 13. If you
            believe we have, please contact us and we will delete the data.
          </p>
        </div>

        <div>
          <h2 className='text-xl font-semibold'>Changes to This Policy</h2>
          <p>
            We may modify this Privacy Policy and will update the date above.
            Continued use of our Services after changes indicates acceptance.
          </p>
        </div>

        <div>
          <h2 className='text-xl font-semibold'>Contact</h2>
          <p>
            Email:{' '}
            <a
              href='mailto:privacy@vently.com'
              className='text-blue-600 hover:underline'>
              privacy@vently.com
            </a>
          </p>
        </div>
      </section>
    </div>
  );
}
