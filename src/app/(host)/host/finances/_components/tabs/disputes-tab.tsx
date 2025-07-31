import { StripeConnectTab } from './stripe-connect-tab';
import { getDisputesSession } from '../../_actions/finances-actions';
import { ConnectDisputesList } from '@stripe/react-connect-js';

export function DisputesTab({ publishableKey }: { publishableKey: string }) {
  return (
    <StripeConnectTab
      publishableKey={publishableKey}
      sessionLoader={getDisputesSession}>
      <ConnectDisputesList />
    </StripeConnectTab>
  );
}