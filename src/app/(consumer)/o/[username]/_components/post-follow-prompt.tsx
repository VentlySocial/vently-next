import { VentlyButton } from '@/components/vently-button';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { saveAttendeeDetails } from '../_actions/organization-actions';
import * as Dialog from '@radix-ui/react-dialog';

export function PostFollowPrompt({
  organizationId,
  isOpen,
  onSaved,
}: {
  organizationId: string;
  isOpen: boolean;
  onSaved: () => void;
}) {
  return (
    <Dialog.Root open={isOpen}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-black/50" />
        <Dialog.Content className="fixed top-1/2 left-1/2 w-full max-w-md p-6 bg-white rounded-lg shadow-lg transform -translate-x-1/2 -translate-y-1/2">
          <Dialog.Title className="text-lg font-medium text-center">
            Consent to Receive Updates
          </Dialog.Title>
          <Dialog.Description className="mt-2 text-sm text-center">
            The event organizer would like to send you occasional event updates,
            such as changes to the event, secret sets, future lineup drops, etc.
            via SMS. These messages will be sent via Vently.
          </Dialog.Description>
          <div className='flex flex-row gap-2 justify-center mt-4'>
            <VentlyButton
              onClick={() => {
                saveAttendeeDetails(organizationId, true).then((res) => {
                  if (res.success) {
                    onSaved();
                  }
                });
              }}>
              I consent
            </VentlyButton>
            <Button
              onClick={() => {
                saveAttendeeDetails(organizationId, false).then((res) => {
                  if (res.success) {
                    onSaved();
                  }
                });
              }}>
              I do not consent
            </Button>
          </div>
          <p className='text-xs text-muted-foreground text-center mt-4'>
            Please review our{' '}
            <Link
              target='_blank'
              href='/sms-terms'
              className='text-blue-500 underline'>
              terms{' '}
            </Link>
            and{' '}
            <Link
              target='_blank'
              href='/privacy'
              className='text-blue-500 underline'>
              privacy policy
            </Link>
            . Message and data rates may apply. Message frequency varies. Reply STOP
            to opt out of all messages from Vently. To opt out of messages from just
            this organizer, visit your profile settings. Reply HELP for additional
            info.
          </p>
          <Dialog.Close asChild>
            <Button className="absolute top-2 right-2" onClick={() => onSaved()}>Close</Button>
          </Dialog.Close>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
