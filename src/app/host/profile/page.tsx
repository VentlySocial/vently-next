import { organizationService } from '@/dal/services/organization-service'
import { userService } from '@/dal/services/user-service'
import { getSession } from '@/lib/session'
import { redirect } from 'next/navigation'
import Image from 'next/image'
import { getImageUrl } from '@/lib/images'
import { VentlyImage } from '@/components/vently-image'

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
        
        {/* Organization Section */}
        <div className="w-full mt-6 space-y-4">
          <h2 className="text-lg font-semibold text-neutral-200 mb-2">Organization</h2>
          
          {/* Cover Image */}
          {organization?.cover_image_id && (
            <div className="w-full h-48 rounded-lg overflow-hidden">
              <VentlyImage
                id={organization.cover_image_id}
                alt={`${organization.name} cover image`}
                className="w-full h-full object-cover"
              />
            </div>
          )}
          
          {/* Organization Info */}
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              {organization?.logo_url && (
                <VentlyImage
                  id={organization.logo_url}
                  alt={organization.name}
                  className="w-12 h-12 rounded-full object-cover"
                />
              )}
              <div>
                <h3 className="text-xl font-semibold text-neutral-100">
                  {organization?.name ?? 'No organization linked.'}
                </h3>
                {organization?.username && (
                  <p className="text-neutral-400 text-sm">@{organization.username}</p>
                )}
              </div>
            </div>
            
            {/* Bio */}
            {organization?.bio && (
              <div>
                <h4 className="text-sm font-medium text-neutral-300 mb-1">About</h4>
                <p className="text-neutral-400 text-sm leading-relaxed">
                  {organization.bio}
                </p>
              </div>
            )}
          </div>
        </div>
      </section>
    </main>
  )
}
