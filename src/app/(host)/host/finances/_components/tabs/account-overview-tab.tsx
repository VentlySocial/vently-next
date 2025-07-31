import { StripeConnectTab } from './stripe-connect-tab';
import { getOnboardingSession } from '../../_actions/finances-actions';
import { ConnectAccountManagement } from '@stripe/react-connect-js';

export function OnboardingTab({ publishableKey }: { publishableKey: string }) {
  return (
    <StripeConnectTab
      publishableKey={publishableKey}
      sessionLoader={getOnboardingSession}>
      <ConnectAccountManagement />
    </StripeConnectTab>
  );
}