'use client';

import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { AlertTriangle } from 'lucide-react';

interface BadScanDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  message?: string;
}

export function BadScanDialog({ open, onOpenChange, message }: BadScanDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="max-w-sm mx-auto bg-red-800 border-border"
        // Add shake animation when dialog opens
        data-shake={open ? 'true' : undefined}
      >
        <style>
          {`
            [data-shake="true"] {
              animation: shake-badscan 0.4s cubic-bezier(.36,.07,.19,.97) both;
            }
            @keyframes shake-badscan {
              10%, 90% { transform: translateX(-2px); }
              20%, 80% { transform: translateX(4px); }
              30%, 50%, 70% { transform: translateX(-8px); }
              40%, 60% { transform: translateX(8px); }
              100% { transform: translateX(0); }
            }
          `}
        </style>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-white">
            <AlertTriangle className="size-5 text-white" />
            Bad Scan
          </DialogTitle>
        </DialogHeader>
        <div className="py-4 text-center text-sm text-white">
          {message ?? 'The scanned QR code is not valid for this event, has already been checked in, or is not a valid ticket. Please try again or check the code.'}
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
