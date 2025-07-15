
import { getSession } from '@/lib/session'
import { redirect } from 'next/navigation'
import { ConsumerSettingsContainer } from './_components/consumer-settings-container'
import { userService } from '@/dal/services/user-service'
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Vently :: Settings",
  description: "Manage your Vently account settings and profile.",
};

export default async function ConsumerSettingsPage() {
  const session = await getSession()
  if (!session) redirect('/login')

  const user = await userService.getUserById(session.userId)

  if (!user) redirect('/login')

  return (
    <main className="flex flex-col items-center w-full max-w-[1232px] mx-auto py-10 px-4">
      <section className="flex flex-col items-start w-full gap-6">
        <ConsumerSettingsContainer user={user} />
      </section>
    </main>
  )
}
