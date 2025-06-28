'use client';

import { useEffect } from 'react';
import { initMixpanel } from '@/lib/mixpanel';
import mixpanel from 'mixpanel-browser';  

export default function MixpanelInitializer() {

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const currentDomain = window.location.origin;
      initMixpanel();
      mixpanel.register({
        environment: currentDomain.includes('dev.vently.com') ? 'dev' : 'prod',
      });
      mixpanel.track('Page Loaded');
    }
  }, []);

  return null;
}