'use client'

import { useEffect } from 'react';
import { CheckCircle, XCircle, X } from 'lucide-react';

interface NotificationProps {
  message: string;
  type: 'success' | 'error';
  onClose: () => void;
}

export function OrganizationNotification({ message, type, onClose }: NotificationProps) {
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose();
    }, 5000);

    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <div className={`fixed top-4 right-4 z-50 w-96 p-4 rounded-lg border shadow-lg ${type === 'success' ? 'border-green-200 bg-green-50' : 'border-red-200 bg-red-50'}`}>
      <div className="flex items-start space-x-2">
        {type === 'success' ? (
          <CheckCircle className="h-4 w-4 text-green-600 mt-0.5" />
        ) : (
          <XCircle className="h-4 w-4 text-red-600 mt-0.5" />
        )}
        <div className={`flex-1 ${type === 'success' ? 'text-green-800' : 'text-red-800'}`}>
          {message}
        </div>
        <button
          onClick={onClose}
          className={`p-1 rounded hover:bg-opacity-20 ${type === 'success' ? 'hover:bg-green-600' : 'hover:bg-red-600'}`}
        >
          <X className="h-3 w-3" />
        </button>
      </div>
    </div>
  );
} 