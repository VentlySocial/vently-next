
import { getSession } from '@/lib/session/web-session'
import { redirect } from 'next/navigation'
import { ConsumerSettingsContainer } from './_components/consumer-settings-container'
import { userService } from '@/dal/services/user-service'
import { Metadata } from "next";
import { attendeeService } from '@/dal/services/attendee-service';
import { organizationService } from '@/dal/services/organization-service';

export const metadata: Metadata = {
  title: "Vently :: Settings",
  description: "Manage your Vently account settings and profile.",
};

export interface SmsOptIn {
  organizationName: string;
  organizationId: string;
  organizationLogoUrl?: string;
  smsOptIn: boolean;
  isVently: boolean;
}

export default async function ConsumerSettingsPage() {
  const session = await getSession()
  if (!session) redirect('/login')

  const user = await userService.getUserById(session.userId)

  const attendees = await attendeeService.getAttendeesByUserId(session.userId)
  const smsOptIns: SmsOptIn[] = []

  const ventlyOrg = await organizationService.getVentlyOrganization()

  let hasVentlyAttendee = false
  for (const attendee of attendees) {
    const organization = await organizationService.getOrganizationById(attendee.organization_id)
    smsOptIns.push({ organizationName: organization?.name ?? '', organizationId: attendee.organization_id, organizationLogoUrl: organization?.logo_url, smsOptIn: attendee.sms_opt_in, isVently: attendee.organization_id === ventlyOrg?.id })
    if (attendee.organization_id === ventlyOrg?.id) {
      hasVentlyAttendee = true
    }
  }

  if (!hasVentlyAttendee) {
    smsOptIns.push({ organizationName: ventlyOrg?.name ?? '', organizationId: ventlyOrg?.id ?? '', organizationLogoUrl: ventlyOrg?.logo_url, smsOptIn: true, isVently: true  })
  }

  if (!user) redirect('/login')

  return (
    <main className="flex flex-col items-center w-full max-w-[1232px] mx-auto py-10 px-4">
      <section className="flex flex-col items-start w-full gap-6">
        <ConsumerSettingsContainer smsOptIns={smsOptIns} />
      </section>
    </main>
  )
}
