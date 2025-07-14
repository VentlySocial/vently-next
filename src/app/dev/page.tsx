import { getSession } from '@/lib/session'
import Link from 'next/link'

export default async function DevPage() {

    const session = await getSession()

  const devPages = [
    {
      title: 'AWS Config',
      description: 'AWS configuration values',
      href: '/dev/aws',
      icon: '🎨'
    },
    {
      title: 'Data Dump',
      description: 'Data dump for debugging',
      href: '/dev/dump',
      icon: '🔧'
    },
    {
      title: 'Database Tools',
      description: 'Database status / mock data generation',
      href: '/dev/mongo',
      icon: '🗄️'
    },
    {
      title: 'Events Management',
      description: 'Manage events',
      href: '/dev/events',
      icon: '👥'
    },
    {
      title: 'Environment',
      description: 'Environment variables',
      href: '/dev/vars',
      icon: '🏢'
    },
    {
      title: 'Landings',
      description: 'Manage landing pages',
      href: '/dev/landings',
      icon: '🏠'
    },
    {
        title: 'Users',
        description: 'Manage users',
        href: '/dev/users',
        icon: '👤'
      },
      {
        title: 'Transactions (TEST)',
        description: 'Manage transactions',
        href: '/dev/transactions',
        icon: '�'
      },
      {
        title: 'Purchases (TEST)',
        description: 'Manage purchases',
        href: '/dev/purchases',
        icon: '🎫'
      },
      {
        title: 'Mobile Push (TEST)',
        description: 'Manage mobile push tokens',
        href: '/dev/mobile-push',
        icon: '�'
      },
  ]

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Development Tools
          </h1>
          <p className="text-gray-600">
            Welcome, {session?.phoneNumber}. Access development and debugging tools.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {devPages.map((page) => (
            <Link
              key={page.href}
              href={page.href}
              className="block p-6 bg-white rounded-lg border border-gray-200 hover:border-gray-300 hover:shadow-md transition-all duration-200"
            >
              <div className="flex items-start space-x-4">
                <div className="text-2xl">{page.icon}</div>
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-gray-900 mb-1">
                    {page.title}
                  </h3>
                  <p className="text-sm text-gray-600">
                    {page.description}
                  </p>
                </div>
              </div>
            </Link>
          ))}
        </div>

        <div className="mt-8 p-6 bg-white rounded-lg border border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">
            Session Information
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div>
              <span className="font-medium text-gray-700">User ID:</span>
              <span className="ml-2 text-gray-900">{session?.userId}</span>
            </div>
            <div>
              <span className="font-medium text-gray-700">Phone Number:</span>
              <span className="ml-2 text-gray-900">{session?.phoneNumber}</span>
            </div>
            <div>
              <span className="font-medium text-gray-700">Vently Admin:</span>
              <span className="ml-2 text-gray-900">{session?.isVentlyAdmin ? 'Yes' : 'No'}</span>
            </div>
            <div>
              <span className="font-medium text-gray-700">Organizations:</span>
              <span className="ml-2 text-gray-900">{session?.hostOrganizations?.length}</span>
            </div>
            <div>
              <span className="font-medium text-gray-700">Current Host Organization:</span>
              <span className="ml-2 text-gray-900">{session?.currentHostOrganizationId}</span>
            </div>
            <div></div>
            <div>
              <span className="font-medium text-gray-700">Organizations:</span>
              {session?.hostOrganizations.map((organization) => (
                  <div key={organization.organization_id} className="ml-2 text-gray-900">{organization.organization_id} - {organization.role}</div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
