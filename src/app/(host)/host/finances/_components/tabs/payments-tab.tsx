import { StripeConnectTab } from './stripe-connect-tab';
import { getPaymentsSession } from '../../_actions/finances-actions';
import { ConnectPayments } from '@stripe/react-connect-js';

export function PaymentsTab({ publishableKey }: { publishableKey: string }) {
  return (
    <StripeConnectTab
      publishableKey={publishableKey}
      sessionLoader={getPaymentsSession}>
      <ConnectPayments />
    </StripeConnectTab>
  );
}