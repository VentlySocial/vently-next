'use server'

import { organizationService } from '@/dal/services/organization-service';
import { OrganizationDTO, OrganizationStatus } from '@/dal/dto/organization.dto';
import { revalidatePath } from 'next/cache';

export async function toggleOrganizationStatus(organizationId: string, currentStatus: OrganizationStatus) {
  try {
    const organization = await organizationService.getOrganizationById(organizationId);
    if (!organization) {
      throw new Error('Organization not found');
    }

    const newStatus = currentStatus === OrganizationStatus.ACTIVE 
      ? OrganizationStatus.INACTIVE 
      : OrganizationStatus.ACTIVE;

    const updatedOrganization: OrganizationDTO = {
      ...organization,
      status: newStatus
    };

    await organizationService.updateOrganization(updatedOrganization);
    revalidatePath('/dev/organizations');
    
    return { success: true, message: `Organization status updated to ${newStatus}` };
  } catch (error) {
    console.error('Failed to toggle organization status:', error);
    return { success: false, message: 'Failed to update organization status' };
  }
}

export async function deleteOrganization(organizationId: string) {
  try {
    await organizationService.deleteOrganization(organizationId);
    revalidatePath('/dev/organizations');
    
    return { success: true, message: 'Organization deleted successfully' };
  } catch (error) {
    console.error('Failed to delete organization:', error);
    return { success: false, message: 'Failed to delete organization' };
  }
}

export async function getOrganizationStats() {
  try {
    const organizations = await organizationService.getAllOrganizationsForAdmin();
    
    const stats = {
      total: organizations.length,
      active: organizations.filter(org => org.status === OrganizationStatus.ACTIVE).length,
      inactive: organizations.filter(org => org.status === OrganizationStatus.INACTIVE).length,
      withStripe: organizations.filter(org => 
        org.stripe_integration_settings?.status === 'active'
      ).length,
      withLocation: organizations.filter(org => org.primary_location).length,
    };

    return { success: true, stats };
  } catch (error) {
    console.error('Failed to get organization stats:', error);
    return { success: false, stats: null };
  }
} 

export async function enableStripe(organizationId: string) {
  try {
    const organization = await organizationService.getOrganizationById(organizationId);
    if (!organization) {
      throw new Error('Organization not found');
    }

    await organizationService.updateOrganization({ id: organizationId, allow_stripe: true });
    revalidatePath('/dev/organizations');
  } catch (error) {
    console.error('Failed to enable stripe:', error);
    return { success: false, message: 'Failed to enable stripe' };
  }
}