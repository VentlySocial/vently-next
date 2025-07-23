'use client';

import { Button } from '@/components/ui/button';
import { Trash2 } from 'lucide-react';

export function TeamRemoveButton({ setIsDialogOpen }: { setIsDialogOpen: (isOpen: boolean) => void }) {

  return (
    <Button size='sm' className='bg-red-400 hover:bg-red-500' onClick={() => setIsDialogOpen(true)}>
      <Trash2 className='h-4 w-4 text-white' />
    </Button>
  );
}
