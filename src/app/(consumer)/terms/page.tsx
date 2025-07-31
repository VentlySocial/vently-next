import React from 'react';
import { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Terms of Service | Vently',
  description: 'Terms of Service for Vently',
};

export default function TermsPage() {
  return (
    <div className='container items-center mx-auto max-w-4xl py-12'>
      <div className='mb-8 flex items-center gap-4'>
        <Button variant='ghost' size='icon' asChild>
          <Link href='/'>
            <ArrowLeft className='h-4 w-4' /> Back
          </Link>
        </Button>
      </div>
      <h1 className='text-3xl font-bold mb-4'>Terms of Service</h1>
      <p className='text-sm text-gray-500 mb-10'>Last Updated: July 16, 2025</p>

      <section className='space-y-6'>
        <div>
          <h2 className='text-2xl font-semibold mb-2'>Welcome to Vently</h2>
          <p>
            Welcome to Vently (“Vently,” “we,” ”us” or “our”)! Please read these
            Terms of Service (“Terms”) carefully as they govern your use of the
            Vently platform, website, applications, and any related services
            (collectively, “Services”).
          </p>
          <p>
            By accessing or using Vently&apos;s Services, you are agreeing to
            these Terms, including our Privacy Policy. If you don&apos;t agree,
            don&apos;t use the Services.
          </p>
        </div>

        <div>
          <h2 className='text-xl font-semibold mt-6'>1. Acceptance of Terms</h2>
          <ul className='list-disc list-inside space-y-2'>
            <li>You agree to these Terms and our Privacy Policy.</li>
            <li>
              You are at least 18 years old or using the Services under
              supervision.
            </li>
            <li>
              You are legally allowed to use the Services in your jurisdiction.
            </li>
            <li>
              You have the authority to accept these Terms on behalf of an
              entity, if applicable.
            </li>
          </ul>
        </div>

        <div>
          <h2 className='text-xl font-semibold mt-6'>2. Changes to Terms</h2>
          <p>
            We may update these Terms at any time. Your continued use of the
            Services means you accept the new Terms. We&apos;ll update the
            &apos;Last Updated&apos; date when changes are made.
          </p>
        </div>

        <div>
          <h2 className='text-xl font-semibold mt-6'>3. Our Services</h2>
          <p>
            We do not create or own the events. We provide tools for organizers
            to promote and manage events. Payment is processed by third parties.
            We operate from the U.S., and you are responsible for local
            compliance.
          </p>
        </div>

        <div>
          <h2 className='text-xl font-semibold mt-6'>
            4. Third Party Services
          </h2>
          <p>
            We integrate with third-party platforms. Your use of those is
            subject to their terms. We don&apos;t endorse or control third-party
            content or services.
          </p>
        </div>

        <div>
          <h2 className='text-xl font-semibold mt-6'>5. Privacy & Cookies</h2>
          <p>
            We collect and handle data per our Privacy Policy. Cookies and
            tracking tools help us understand user behavior and improve the
            Service.
          </p>
        </div>

        <div>
          <h2 className='text-xl font-semibold mt-6'>6. Account Usage</h2>
          <p>
            You are responsible for your account security and accurate
            information. You must not share credentials or misuse the Services.
            We may suspend or terminate your account for violations.
          </p>
        </div>

        <div>
          <h2 className='text-xl font-semibold mt-6'>
            7. User Content & Licenses
          </h2>
          <p>
            You retain ownership of your content but grant Vently a license to
            use, display, and distribute it. You must have the rights to the
            content you post.
          </p>
        </div>

        <div>
          <h2 className='text-xl font-semibold mt-6'>8. DMCA Policy</h2>
          <p>
            Submit copyright claims to legal@vently.com. We may remove content
            or suspend users for repeated infringement.
          </p>
        </div>

        <div>
          <h2 className='text-xl font-semibold mt-6'>
            9. Release & Indemnification
          </h2>
          <p>
            You release Vently from disputes with third parties. You agree to
            indemnify us from claims related to your use, events, or content,
            except for our gross negligence.
          </p>
        </div>

        <div>
          <h2 className='text-xl font-semibold mt-6'>
            10. Disclaimers & Risks
          </h2>
          <p>
            Use the Services at your own risk. We don&apos;t guarantee event
            quality, accuracy, or safety. Some events have inherent risks; by
            attending, you assume them.
          </p>
        </div>

        <div>
          <h2 className='text-xl font-semibold mt-6'>
            11. Limitation of Liability
          </h2>
          <p>
            We are not liable for indirect damages. Total liability is capped at
            the greater of $100 or your payments to us in the past 6 months.
          </p>
        </div>

        <div>
          <h2 className='text-xl font-semibold mt-6'>
            12. SMS Terms of Service
          </h2>
          <p>
            Please refer to our <Link href='/sms-terms' className='text-blue-500 hover:underline'>SMS Terms of Service</Link> for additional terms and information related to SMS messaging.
          </p>
        </div>

        <div>
          <h2 className='text-xl font-semibold mt-6'>12. Governing Law</h2>
          <p>
            These Terms are governed by California law. All disputes must be
            resolved in California courts within 1 year of the incident.
          </p>
        </div>

        <div>
          <h2 className='text-xl font-semibold mt-6'>13. Contact</h2>
          <p>Reach us at: legal@vently.com</p>
        </div>
      </section>
    </div>
  );
}
