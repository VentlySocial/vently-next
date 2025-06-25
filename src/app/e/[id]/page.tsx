export const dynamic = 'force-dynamic'

import { getSession } from '@/lib/session';
import { redirect, notFound } from 'next/navigation';
import { eventService, organizationService } from '@/dal/services';
import Image from 'next/image';

interface EventPageProps {
  params: Promise<{
    id: string;
  }>;
}

export default async function EventPage({ params }: EventPageProps) {
  const { id } = await params;
  const session = await getSession();
  if (!session) redirect('/login');
  if (!session.currentOrganization) redirect('/login');

  const event = await eventService.getEventById(id);
  if (!event) notFound();
  if (event.organization_id !== session.currentOrganization.organization_id) redirect('/events');

  // Fetch organization name
  const organization = await organizationService.getOrganizationById(event.organization_id);

  // Use first ticket tier for price/capacity
  const ticketTier = event.ticket_tiers && event.ticket_tiers.length > 0 ? event.ticket_tiers[0] : null;

  // Image URL (placeholder logic, update as needed)
  const imageUrl = event.flyer_image_id
    ? `/api/assets/images/${event.flyer_image_id}.webp`
    : undefined;

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white rounded-lg shadow-sm border">
          {/* Event Header */}
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold text-gray-900">{event.name}</h1>
                <p className="text-gray-600 mt-2">{event.description}</p>
              </div>
              <div className="text-right">
                {ticketTier && (
                  <div className="text-2xl font-bold text-green-600">
                    ${ticketTier.price ?? '0'}
                  </div>
                )}
                {ticketTier && (
                  <div className="text-sm text-gray-500">
                    {ticketTier.capacity ?? 'N/A'} spots available
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Event Details Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 p-6">
            {/* Main Content */}
            <div className="lg:col-span-2 space-y-6">
              {/* Event Image */}
              {imageUrl && (
                <div className="aspect-video bg-gray-200 rounded-lg overflow-hidden">
                  <Image 
                    src={imageUrl} 
                    alt={event.name}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}

              {/* Event Details */}
              <div className="bg-gray-50 rounded-lg p-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Event Details</h2>
                <div className="space-y-4">
                  <div className="flex items-start space-x-3">
                    <div className="w-5 h-5 text-gray-400 mt-0.5">📅</div>
                    <div>
                      <div className="font-medium text-gray-900">Date & Time</div>
                      <div className="text-gray-600">
                        {new Date(event.event_times.start_date).toLocaleDateString('en-US', {
                          weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
                        })}
                        {', '}
                        {new Date(event.event_times.start_date).toLocaleTimeString('en-US', {
                          hour: 'numeric', minute: '2-digit'
                        })}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-start space-x-3">
                    <div className="w-5 h-5 text-gray-400 mt-0.5">📍</div>
                    <div>
                      <div className="font-medium text-gray-900">Location</div>
                      <div className="text-gray-600">{event.location?.name ?? 'TBA'}</div>
                    </div>
                  </div>

                  {ticketTier && (
                    <div className="flex items-start space-x-3">
                      <div className="w-5 h-5 text-gray-400 mt-0.5">👥</div>
                      <div>
                        <div className="font-medium text-gray-900">Capacity</div>
                        <div className="text-gray-600">
                          {ticketTier.capacity ?? 'N/A'} people maximum
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              {/* Price Card */}
              {ticketTier && (
                <div className="bg-green-50 border border-green-200 rounded-lg p-6">
                  <div className="text-center">
                    <div className="text-3xl font-bold text-green-600">
                      ${ticketTier.price ?? '0'}
                    </div>
                    <div className="text-green-700 font-medium">per person</div>
                    <button className="w-full mt-4 bg-green-600 text-white py-3 px-4 rounded-lg font-medium hover:bg-green-700 transition-colors">
                      Book Now
                    </button>
                  </div>
                </div>
              )}

              {/* Event Status */}
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
                <h3 className="font-semibold text-blue-900 mb-3">Event Status</h3>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-blue-700">Status:</span>
                    <span className="font-medium text-blue-900">
                      {new Date(event.event_times.start_date) > new Date() ? 'Upcoming' : 'Past'}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-blue-700">Created:</span>
                    <span className="text-blue-900">
                      {event.created_at ? new Date(event.created_at).toLocaleDateString() : ''}
                    </span>
                  </div>
                </div>
              </div>

              {/* Organization Info */}
              <div className="bg-gray-50 rounded-lg p-6">
                <h3 className="font-semibold text-gray-900 mb-3">Organizer</h3>
                <div className="text-gray-600">
                  {organization?.name ?? 'Unknown'}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
