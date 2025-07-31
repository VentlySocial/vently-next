'use client'

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from '@/components/ui/dropdown-menu';
import { 
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { MoreHorizontal, Power, Trash2, DollarSign } from 'lucide-react';
import { OrganizationStatus } from '@/dal/dto/organization.dto';
import { toggleOrganizationStatus, deleteOrganization, enableStripe } from '../_actions/dev-organizations-actions';
interface OrganizationActionsProps {
  organizationId: string;
  status: OrganizationStatus;
  name: string;
}

export function OrganizationActions({ organizationId, status, name }: OrganizationActionsProps) {
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const showNotification = (message: string, type: 'success' | 'error') => {
    if (typeof window !== 'undefined' && (window).showOrganizationNotification) {
      (window).showOrganizationNotification(message, type);
    }
  };

  const handleToggleStatus = async () => {
    setIsLoading(true);
    try {
      const result = await toggleOrganizationStatus(organizationId, status);
      if (result.success) {
        showNotification(result.message, 'success');
      } else {
        showNotification(result.message, 'error');
      }
    } catch {
      showNotification('Failed to update organization status', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async () => {
    setIsLoading(true);
    try {
      const result = await deleteOrganization(organizationId);
      if (result.success) {
        showNotification(result.message, 'success');
        setIsDeleteDialogOpen(false);
      } else {
        showNotification(result.message, 'error');
      }
    } catch {
      showNotification('Failed to delete organization', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" className="h-8 w-8 p-0">
            <span className="sr-only">Open menu</span>
            <MoreHorizontal className="h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onClick={() => enableStripe(organizationId)} disabled={isLoading}>
           <DollarSign className="mr-2 h-4 w-4" /> Enable Stripe
          </DropdownMenuItem>
          <DropdownMenuItem onClick={handleToggleStatus} disabled={isLoading}>
            <Power className="mr-2 h-4 w-4" />
            {status === OrganizationStatus.ACTIVE ? 'Deactivate' : 'Activate'}
          </DropdownMenuItem>
          <DropdownMenuItem 
            onClick={() => setIsDeleteDialogOpen(true)}
            disabled={isLoading}
            className="text-red-600"
          >
            <Trash2 className="mr-2 h-4 w-4" />
            Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the organization &quot;{name}&quot; and all associated data.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction 
              onClick={handleDelete}
              disabled={isLoading}
              className="bg-red-600 hover:bg-red-700"
            >
              {isLoading ? 'Deleting...' : 'Delete'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
} 