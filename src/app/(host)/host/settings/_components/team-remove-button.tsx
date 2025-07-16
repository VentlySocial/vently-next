'use client';

import { removeTeamMember } from '../_actions/team-settings';
import { Button } from '@/components/ui/button';
import { Trash2 } from 'lucide-react';

export function TeamRemoveButton({ userId, organizationId }: { userId: string, organizationId: string }) {
  async function handleRemove() {
    await removeTeamMember(organizationId, userId);
  }

  return (
    <Button size='sm' className='bg-red-400 hover:bg-red-500' onClick={handleRemove}>
      <Trash2 className='h-4 w-4 text-white' />
    </Button>
  );
}
