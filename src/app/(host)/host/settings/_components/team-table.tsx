import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { OrganizationDTO } from '@/dal/dto/organization.dto';
import { TeamRemoveButton } from './team-remove-button';
import { OrganizationRole, UserDTO } from '@/dal/dto/user.dto';
import { Badge } from '@/components/ui/badge';

export function TeamTable({
  users,
  organization,
}: {
  users: UserDTO[];
  organization: OrganizationDTO;
}) {
  return (
    <div>
      <Table className='text-white text-sm border-1 border-neutral-800'>
        <TableHeader>
          <TableRow className='bg-neutral-800 hover:bg-neutral-800'>
            <TableHead>Name</TableHead>
            <TableHead className='hidden md:table-cell'>Phone</TableHead>
            <TableHead className='hidden md:table-cell'>Role</TableHead>
            <TableHead></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {users.map((user) => (
            <TableRow key={user.id}>
              <TableCell>
                {user.first_name} {user.last_name}{' '}
                <Badge
                  variant='secondary'
                  className={`${
                    user.organizations?.find(
                      (o) => o.organization_id === organization.id
                    )?.role === OrganizationRole.OWNER
                      ? `bg-blue-900`
                      : `bg-purple-900`
                  } inline-block md:hidden`}>
                  {
                    user.organizations?.find(
                      (o) => o.organization_id === organization.id
                    )?.role
                  }
                </Badge>
              </TableCell>
              <TableCell className='hidden md:table-cell'>
                {user.phone_number}
              </TableCell>
              <TableCell className='hidden md:table-cell'>
                <Badge
                  variant='secondary'
                  className={
                    user.organizations?.find(
                      (o) => o.organization_id === organization.id
                    )?.role === OrganizationRole.OWNER
                      ? 'bg-blue-900'
                      : 'bg-purple-900'
                  }>
                  {
                    user.organizations?.find(
                      (o) => o.organization_id === organization.id
                    )?.role
                  }
                </Badge>
              </TableCell>
              <TableCell>
                {user.organizations?.find(
                  (o) => o.organization_id === organization.id
                )?.role !== OrganizationRole.OWNER && (
                  <TeamRemoveButton
                    userId={user.id!}
                    organizationId={organization.id!}
                  />
                )}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
