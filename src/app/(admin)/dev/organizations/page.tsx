import { Metadata } from "next";
import { organizationService } from '@/dal/services/organization-service';
import {
  Table,
  TableHeader,
  TableRow,
  TableHead,
  TableBody,
  TableCell,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { OrganizationStats } from './_components/organization-stats';
import { OrganizationActions } from './_components/organization-actions';
import { OrganizationNotificationWrapper } from './_components/organization-notification-wrapper';
import { VentlyImage } from "@/components/vently-image";
import { eventService } from "@/dal/services/event-service";
import { EventDTO, EventStatus } from "@/dal/dto/event.dto";
import { OrganizationDTO } from "@/dal/dto/organization.dto";

export const metadata: Metadata = {
  title: "Vently :: Dev Organizations",
  description: "Manage and view organizations for Vently.",
};

export default async function DevOrganizationsPage() {
      const organizations = await organizationService.getAllOrganizationsForAdmin();
      const orgEvents: { organization: OrganizationDTO, events: EventDTO[], eventCount: number, activeEventCount: number, upcomingEventCount: number }[] = [];
  for (const org of organizations) {
    const events = await eventService.getOrganizationEvents(org.id!);
    orgEvents.push({
      organization: org,
      events: events,
      eventCount: events.length,
      activeEventCount: events.filter(e => e.status === EventStatus.ACTIVE).length,
      upcomingEventCount: events.filter(e => e.event_times.start_date > new Date()).length
    });
  }

  return (
    <div className='container mx-auto p-6'>
      <OrganizationNotificationWrapper />
      <div className='flex items-center justify-between mb-6'>
        <h1 className='text-3xl font-bold'>Dev Organizations</h1>
      </div>

      <OrganizationStats />

      <Card>
        <CardHeader>
          <CardTitle>Organization Management</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Username</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Created</TableHead>
                <TableHead>Stripe Status</TableHead>
                <TableHead>Events (Active / Total / Upcoming)</TableHead>
                <TableHead className="w-[50px]">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {organizations.map((org) => (
                <TableRow key={org.id}>
                  <TableCell className="font-medium">
                    <div className="flex items-center space-x-2">
                      {org.logo_url && (
                        <VentlyImage 
                          id={org.logo_url} 
                          alt={`${org.name} logo`}
                          className="w-8 h-8 rounded-full object-cover"
                        />
                      )}
                      <span>{org.name}</span>
                    </div>
                  </TableCell>
                  <TableCell className="font-mono text-sm">@{org.username}</TableCell>
                  <TableCell>
                    <Badge 
                      variant={org.status === 'active' ? 'default' : 'secondary'}
                    >
                      {org.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-sm text-gray-600">
                    {org.date_created ? new Date(org.date_created).toLocaleDateString() : 'N/A'}
                  </TableCell>
                  <TableCell>
                    {org.allow_stripe === false ? (
                      <Badge variant='outline'>STRIPE DISABLED</Badge>
                    ) : org.stripe_integration_settings ? (
                      <Badge 
                        variant={
                          org.stripe_integration_settings.status === 'active' 
                            ? 'default' 
                            : 'outline'
                        }
                      >
                        {org.stripe_integration_settings.status}
                      </Badge>
                    ) : (
                      <span className="text-gray-400 text-sm">Not integrated</span>
                    )}
                  </TableCell>
                  <TableCell className="text-sm text-gray-600">
                    {orgEvents.find(oe => oe.organization.id === org.id)?.activeEventCount} / {orgEvents.find(oe => oe.organization.id === org.id)?.eventCount} / {orgEvents.find(oe => oe.organization.id === org.id)?.upcomingEventCount}
                  </TableCell>
                  <TableCell>
                    <OrganizationActions 
                      organizationId={org.id!}
                      status={org.status}
                      name={org.name}
                    />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {organizations.length === 0 && (
        <Card className="mt-6">
          <CardContent className="flex items-center justify-center py-12">
            <div className="text-center">
              <div className="text-4xl mb-4">🏢</div>
              <h3 className="text-lg font-semibold mb-2">No Organizations Found</h3>
              <p className="text-gray-600">There are no organizations in the system yet.</p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
} 