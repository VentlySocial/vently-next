import { StripeConnectTab } from './stripe-connect-tab';
import { getOnboardingSession } from '../../_actions/finances-actions';
import { ConnectAccountManagement, ConnectAccountOnboarding } from '@stripe/react-connect-js';
import { useState } from 'react';

export function OnboardingTab({ publishableKey, actManagement }: { publishableKey: string, actManagement: boolean }) {
  const [showAccountManagement, setShowAccountManagement] = useState(actManagement);

  return (
    <StripeConnectTab
      publishableKey={publishableKey}
      sessionLoader={getOnboardingSession}>
      {showAccountManagement ? (
        <ConnectAccountManagement />
      ) : (
        <ConnectAccountOnboarding onExit={() => setShowAccountManagement(true)} />
      )}
    </StripeConnectTab>
  );
}