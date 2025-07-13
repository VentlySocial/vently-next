import { organizationService } from '@/dal/services/organization-service'
import { userService } from '@/dal/services/user-service'
import { getSession } from '@/lib/session'
import { redirect } from 'next/navigation'
import Image from 'next/image'
import { getImageUrl } from '@/lib/images'

export default async function HostProfilePage() {
  const session = await getSession()
  if (!session || !session.currentHostOrganizationId) redirect('/login')

  const user = await userService.getUserById(session.userId)
  const organization = await organizationService.getOrganizationById(session.currentHostOrganizationId!)

  return (
    <main className="flex flex-col items-center w-full max-w-2xl mx-auto py-10 px-4">
      <section className="flex flex-col items-center w-full gap-6">
        <div className="flex flex-col items-center gap-3">
          {user?.profile_photo_id ? (
            <Image
              src={getImageUrl(user.profile_photo_id)}
              alt={user.first_name ?? 'Profile picture'}
              className="rounded-full w-24 h-24 object-cover border border-neutral-800"
              width={96}
              height={96}
              loading="lazy"
            />
          ) : (
            <div className="rounded-full w-24 h-24 bg-neutral-800 flex items-center justify-center text-3xl font-semibold text-neutral-200">
              {user?.first_name?.[0] ?? 'U'}
            </div>
          )}
          <h1 className="text-2xl font-bold text-neutral-100">{user?.first_name ?? 'Host'}</h1>
          <p className="text-neutral-400">{user?.email}</p>
        </div>
        <div className="w-full mt-6">
          <h2 className="text-lg font-semibold text-neutral-200 mb-2">Organization</h2>
          <p className="text-neutral-400">
            {organization?.name ?? 'No organization linked.'}
          </p>
        </div>
      </section>
    </main>
  )
}
