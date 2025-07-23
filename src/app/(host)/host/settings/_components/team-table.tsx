import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { OrganizationDTO } from '@/dal/dto/organization.dto';
import { OrganizationRole, UserDTO } from '@/dal/dto/user.dto';
import { Badge } from '@/components/ui/badge';
import { useState } from 'react';
import { removeTeamMember } from '../_actions/team-settings';
import { VentlyButton } from '@/components/vently-button';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { Trash2 } from 'lucide-react';

export function TeamTable({
  users,
  organization,
}: {
  users: UserDTO[];
  organization: OrganizationDTO;
}) {

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleMemberRemove = async (userId: string) => {
    //TODO: Add confirmation modal
    if (organization) {
      setIsDialogOpen(false);
      setIsDeleting(true);
      await removeTeamMember(organization.id!, userId);
      setIsDeleting(false);
    }
  }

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
                  className={`${user.organizations?.find(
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
              <TableCell className='flex justify-end pr-'>
                {user.organizations?.find(
                  (o) => o.organization_id === organization.id
                )?.role !== OrganizationRole.OWNER && (
                    <AlertDialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                      <AlertDialogTrigger asChild>
                        {!isDeleting ? <VentlyButton className='h-9 py-2 px-4 bg-red-400 hover:bg-[var(--card)] hover:text-red-400 rounded-md border-radius'><Trash2 className='h-4 w-4 text-white' /></VentlyButton> : <VentlyButton className='h-9 py-2 px-4 bg-red-400 hover:bg-[var(--card)] hover:text-red-400 rounded-md border-radius' disabled><Trash2 className='h-4 w-4 text-white' /></VentlyButton>}
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Remove Member</AlertDialogTitle>
                          <AlertDialogDescription>
                            Are you sure you want to remove this member from the organization? This action cannot be undone.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction className="bg-destructive text-white hover:bg-destructive/90" onClick={() => handleMemberRemove(user.id!)}>Remove
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  )}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
