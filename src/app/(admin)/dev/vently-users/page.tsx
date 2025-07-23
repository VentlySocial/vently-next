import { Metadata } from "next";
import { DevCreateUser } from '@/app/(admin)/dev/vently-users/_components/dev-create-user';
import { organizationService } from '@/dal/services/organization-service';
import { userService } from '@/dal/services/user-service';
import {
  Table,
  TableHeader,
  TableRow,
  TableHead,
  TableBody,
  TableCell,
} from '@/components/ui/table';
import { OrganizationRole } from '@/dal/dto/user.dto';
import { RemoveButton } from '@/app/(admin)/dev/vently-users/_components/remove-button';

export const metadata: Metadata = {
  title: "Vently :: Dev Users",
  description: "Manage and view development users for Vently.",
};

export default async function DevUsersPage() {
  const ventlyOrg = await organizationService.getVentlyOrganization();
  const users = await userService.getUsersByOrganization(ventlyOrg!.id!);

  return (
    <div className='container mx-auto p-6'>
      <div className='flex items-center justify-between mb-6'>
        <h1 className='text-3xl font-bold'>Dev Users</h1>
        <DevCreateUser />
      </div>

      <div className='bg-black text-white rounded-lg shadow p-6'>
        <h2 className='text-xl font-semibold mb-4'>User Management</h2>
        <Table className='text-white text-sm'>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Phone</TableHead>
              <TableHead>Role</TableHead>
              <TableHead></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {users.map((user) => (
              <TableRow key={user.id}>
                <TableCell>
                  {user.first_name} {user.last_name}
                </TableCell>
                <TableCell>{user.phone_number}</TableCell>
                <TableCell>
                  {
                    user.organizations?.find(
                      (o) => o.organization_id === ventlyOrg!.id
                    )?.role
                  }
                </TableCell>
                <TableCell>
                  {user.organizations?.find(
                    (o) => o.organization_id === ventlyOrg!.id
                  )?.role !== OrganizationRole.OWNER && (
                    <RemoveButton userId={user.id!} />
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
