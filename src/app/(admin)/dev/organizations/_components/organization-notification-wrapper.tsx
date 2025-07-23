'use client'

import { useState } from 'react';
import { OrganizationNotification } from './organization-notification';

export function OrganizationNotificationWrapper() {
  const [notification, setNotification] = useState<{
    message: string;
    type: 'success' | 'error';
  } | null>(null);

  const showNotification = (message: string, type: 'success' | 'error') => {
    setNotification({ message, type });
  };

  const hideNotification = () => {
    setNotification(null);
  };

  // Expose the showNotification function globally for the actions component
  if (typeof window !== 'undefined') {
    (window).showOrganizationNotification = showNotification;
  }

  return (
    <>
      {notification && (
        <OrganizationNotification
          message={notification.message}
          type={notification.type}
          onClose={hideNotification}
        />
      )}
    </>
  );
} 