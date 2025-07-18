'use client';

import { Card, CardContent } from '@/components/ui/card';
import { useState } from 'react';
import {
  DeleteOrganization,
} from '../_actions/general-settings-actions';
import { useSession } from '@/components/session-provider';
import { Button } from '@/components/ui/button';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';

export function GeneralSettingsTab() {

  const { organization } = useSession();

  const [isDeleting, setIsDeleting] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const handleDeleteOrganization = async () => {
    if (organization) {
      setIsDialogOpen(false);
      setIsDeleting(true);
      await DeleteOrganization(organization.id!);
      setIsDeleting(false);
    }
  }

  return (
    <div className='w-full'>
      <h2 className='text-2xl mt-4 mb-4'>General</h2>
      <Card className='w-full bg-neutral-900 border-none'>
        <CardContent>
          <div className='space-y-4'>
            <div className='grid grid-cols-1 gap-4 sm:grid-cols-2'>
              <div className='flex flex-col'>
                <AlertDialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                  <AlertDialogTrigger asChild>
                    {!isDeleting ? <Button variant='destructive' className='w-full'>Delete Organization</Button> : <Button variant='destructive' className='w-full' disabled>Deleting...</Button>}
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Delete Organization</AlertDialogTitle>
                      <AlertDialogDescription>
                        Are you sure you want to delete this organization? All events will be unpublished and all users will be removed from the organization. This action cannot be undone.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction className="bg-destructive text-white hover:bg-destructive/90" onClick={handleDeleteOrganization}>Delete
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
