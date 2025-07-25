'use client';

import { useState, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { QrCode } from 'lucide-react';
import { IDetectedBarcode, Scanner } from '@yudiel/react-qr-scanner';

interface QrScannerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onResult: (result: string) => void;
}

export function QrScanner({ open, onOpenChange, onResult }: QrScannerProps) {
  const [hasError, setHasError] = useState(false);
  const [scanResult, setScanResult] = useState<string | null>(null);

  const handleScan = useCallback(
    (detectedCodes: IDetectedBarcode[]) => {
      if (detectedCodes && !scanResult) {
        setScanResult(detectedCodes[0].rawValue);
        onResult(detectedCodes[0].rawValue);
        onOpenChange(false);
      }
    },
    [onResult, onOpenChange, scanResult]
  );

  const handleError = useCallback(() => {
    setHasError(true);
  }, []);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md mx-auto bg-background border-border">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <QrCode className="size-5" />
            Scan QR Code
          </DialogTitle>
        </DialogHeader>
        <div className="flex flex-col items-center justify-center py-6 gap-4">
          {hasError ? (
            <div className="text-red-500 text-center">
              Camera access denied or not available.
            </div>
          ) : (
            <div className="w-full flex flex-col items-center">
              <div className="rounded-lg overflow-hidden border border-border bg-black">
                <Scanner
                  onScan={handleScan}
                  onError={handleError}
                  styles={{
                    container: {
                      width: 280,
                      height: 280,
                      borderRadius: 12,
                    },
                  }}
                />
              </div>
              <div className="text-sm text-muted-foreground mt-2">
                Align the QR code within the frame
              </div>
            </div>
          )}
          <Button
            variant="outline"
            className="mt-4"
            onClick={() => onOpenChange(false)}
          >
            Cancel
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

