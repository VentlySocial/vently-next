// components/analytics/MixpanelInitializer.tsx
'use client';

import { useEffect } from 'react';
import { initMixpanel } from '@/lib/mixpanel';

export default function MixpanelInitializer() {
  useEffect(() => {
    initMixpanel();
    // Optionally track initial page load
    // mixpanel.track("Page Loaded");
  }, []);

  return null;
}