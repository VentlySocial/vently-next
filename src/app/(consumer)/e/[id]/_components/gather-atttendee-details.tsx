import { VentlyButton } from '@/components/vently-button';
import { saveAttendeeDetails } from '../_actions/checkout';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

export function GatherAttendeeDetails({
  eventId,
  onSaved,
}: {
  eventId: string;
  onSaved: () => void;
}) {
  return (
    <div className='flex flex-col gap-4 items-center justify-center'>
      <div className='flex flex-col gap-2 items-center justify-center'>
        <p className='text-sm text-center'>
          The event organizer would like to send you occasional event updates,
          such as changes to the event, secret sets, future lineup drops, etc.
          via SMS. These messages will be sent via Vently.
        </p>
      </div>
      <div className='flex flex-row gap-2'>
        <VentlyButton
          onClick={() => {
            saveAttendeeDetails(eventId, true).then((res) => {
              if (res.success) {
                onSaved();
              }
            });
          }}>
          I consent
        </VentlyButton>
        <Button
          onClick={() => {
            saveAttendeeDetails(eventId, false).then((res) => {
              if (res.success) {
                onSaved();
              }
            });
          }}>
          I do not consent
        </Button>
      </div>
      <p className='text-xs text-muted-foreground text-center'>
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
    </div>
  );
}
