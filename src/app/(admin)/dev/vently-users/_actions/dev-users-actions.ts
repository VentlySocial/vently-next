'use server';

import { getSession } from '@/lib/session/web-session';
import { userService } from '@/dal/services/user-service';
import { revalidatePath } from 'next/cache';
import { organizationService } from '@/dal/services/organization-service';
import { OrganizationRole, ProfileVisibility, UserStatus } from '@/dal/dto/user.dto';
import { normalizePhoneNumber } from '@/lib/phoneNumber';

export async function createUser(firstName: string, lastName: string, phoneNumber: string) {
  try {
    const session = await getSession();
    if (!session) {
        throw new Error('User not authenticated');
    }

    if (!session?.isVentlyAdmin) {
      throw new Error('Unauthorized');
    }

    if (!firstName || !lastName || !phoneNumber) {
      throw new Error('All fields are required');
    }

    const ventlyOrg = await organizationService.getVentlyOrganization();

    // Check if attendee already exists
    const userExists = await userService.getUserByPhoneNumber(normalizePhoneNumber(phoneNumber));
    if (userExists) {
        const ventlyOrgMembership = userExists.organizations?.find(o => o.organization_id === ventlyOrg?.id)
        if (ventlyOrgMembership) {
            throw new Error('User already has Vently organization membership');
        } else {
            await userService.addOrganization(userExists.id!, ventlyOrg!.id!, OrganizationRole.ADMIN);
        }
    } else {
        await userService.createUser({
            first_name: firstName,
            last_name: lastName,
            phone_number: normalizePhoneNumber(phoneNumber),
            organizations: [{
                organization_id: ventlyOrg!.id!,
                role: OrganizationRole.ADMIN,
            }],
            date_created: new Date(),
            status: UserStatus.ACTIVE,
            profile_visibility: ProfileVisibility.PRIVATE,
            has_logged_in: true,
            notify_of_nearby_plans: true
        });
    }
    revalidatePath('/dev/users');
    
    return { success: true };
  } catch (error) {
    console.error('Error creating user:', error);
    return { 
      success: false, 
      error: error instanceof Error ? error.message : 'Failed to create user' 
    };
  }
}

export async function removeUser(userId: string) {
  try {
    const session = await getSession();
    
    if (!session?.isVentlyAdmin) {
      throw new Error('Unauthorized');
    }

    if (!userId) {
      throw new Error('User ID is required');
    }

    const ventlyOrg = await organizationService.getVentlyOrganization();
    
    // Get the user to check their current organization memberships
    const user = await userService.getUserById(userId);
    if (!user) {
      throw new Error('User not found');
    }

    // Remove the user from the Vently organization
    await userService.removeOrganization(userId, ventlyOrg!.id!);
    
    revalidatePath('/dev/users');
    revalidatePath('/host/settings');
    
    return { success: true };
  } catch (error) {
    console.error('Error removing user:', error);
    return { 
      success: false, 
      error: error instanceof Error ? error.message : 'Failed to remove user' 
    };
  }
}
