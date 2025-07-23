'use client';

import { removeUser } from '@/app/(admin)/dev/vently-users/_actions/dev-users-actions';
import { Button } from '@/components/ui/button';
import { Trash2 } from 'lucide-react';

export function RemoveButton({ userId }: { userId: string }) {
  async function handleRemove() {
    await removeUser(userId);
    window.location.reload();
  }

  return (
    <Button size='sm' onClick={handleRemove}>
      <Trash2 className='h-4 w-4 text-red-500' />
    </Button>
  );
}
