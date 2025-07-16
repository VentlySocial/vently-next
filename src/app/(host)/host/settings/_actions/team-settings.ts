"use server"

import { OrganizationRole } from "@/dal/dto/user.dto";
import { userService } from "@/dal/services/user-service";
import { revalidatePath } from "next/cache";

export async function removeTeamMember(organizationId: string, userId: string) {
    try {
      
      await userService.removeOrganization(userId, organizationId);
      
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
  
  export async function addTeamMember(organizationId: string, phoneNumber: string, role: OrganizationRole) : Promise<boolean> {
    try {
        const user = await userService.getUserByPhoneNumber(phoneNumber);
        if (!user || !user.id) {
            return false;
        }
        await userService.addOrganization(user.id, organizationId, role);
        revalidatePath('/host/settings');
        return true;
    } catch (error) {
        console.error('Error adding team member:', error);
        return false;
    }
  }
