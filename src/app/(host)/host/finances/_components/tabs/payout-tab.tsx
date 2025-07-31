import { ConnectPayouts } from '@stripe/react-connect-js';
import { StripeConnectTab } from './stripe-connect-tab';
import { getPayoutsSession } from '../../_actions/finances-actions';

export function PayoutTab({ publishableKey }: { publishableKey: string }) {
  return (
    <StripeConnectTab
      publishableKey={publishableKey}
      sessionLoader={getPayoutsSession}>
      <ConnectPayouts />
    </StripeConnectTab>
  );
}
