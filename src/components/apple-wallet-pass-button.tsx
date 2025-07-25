'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Download  } from 'lucide-react';
import { toast } from 'sonner';

interface AppleWalletPassButtonProps {
  ticketIds: string[];
  className?: string;
  variant?: 'default' | 'destructive' | 'outline' | 'secondary' | 'ghost' | 'link';
  size?: 'default' | 'sm' | 'lg' | 'icon';
  disabled?: boolean;
  children?: React.ReactNode;
}

/**
 * Button component for downloading Apple Wallet passes
 */
export function AppleWalletPassButton({
  ticketIds,
  className,
  variant = 'default',
  size = 'default',
  disabled = false,
  children,
}: AppleWalletPassButtonProps) {
  const [isLoading, setIsLoading] = useState(false);

  const handleDownload = async () => {
    if (!ticketIds || ticketIds.length === 0) {
      toast.error('Ticket ID is required');
      return;
    }

    setIsLoading(true);

    try {
      // Make API request to generate and download the pass
      const ids = Array.isArray(ticketIds) ? ticketIds.join(',') : ticketIds;
      const response = await fetch(`/api/apple-wallet-pass?ids=${ids}`, {
        method: 'GET',
        headers: {
          'Accept': 'application/vnd.apple.pkpass',
        },
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
      }

      // Get the filename from the response headers
      const contentDisposition = response.headers.get('Content-Disposition');
      const filenameMatch = contentDisposition?.match(/filename="(.+)"/);
      const filename = filenameMatch?.[1] || `vently-passes.pkpasses`;

      // Create blob and download
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);

      toast.success('Apple Wallet pass downloaded successfully!');
    } catch (error) {
      console.error('Error downloading Apple Wallet pass:', error);
      toast.error(
        error instanceof Error 
          ? error.message 
          : 'Failed to download Apple Wallet pass'
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Button
      onClick={handleDownload}
      disabled={disabled || isLoading}
      variant={variant}
      size={size}
      className={className}
    >
      {isLoading ? (
        <div className="flex items-center gap-2">
          <div className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
          Generating...
        </div>
      ) : (
        <>
          {children || 'Add to Apple Wallet'}
        </>
      )}
    </Button>
  );
}

/**
 * Simple download button variant for Apple Wallet passes
 */
export function AppleWalletDownloadButton({
  ticketIds,
  className,
  children,
}: Omit<AppleWalletPassButtonProps, 'variant' | 'size'>) {
  return (
    <AppleWalletPassButton
      ticketIds={ticketIds}
      variant="outline"
      size="sm"
      className={className}
    >
      {children || (
        <>
          <Download className="h-4 w-4 mr-2" />
        </>
      )}
    </AppleWalletPassButton>
  );
} 