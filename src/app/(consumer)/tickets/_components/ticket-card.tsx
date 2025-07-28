'use client';

import { Card, CardContent } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { Calendar, DownloadIcon, MapPin, QrCodeIcon } from 'lucide-react';
import { VentlyImage } from '@/components/vently-image';
import moment from 'moment';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
//import { useSession } from '@/components/session-provider';
//import { PhoneIcon } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { TicketInfo } from '@/app/(consumer)/tickets/page';
import TicketQrCode from '@/components/ticket-qr-code';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
//import { sendAppleWalletPass } from '../_actions/apple-wallet-actions';

export function ConsumerEventCardDateTime({ datetime }: { datetime: Date }) {
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  return (
    <>
      {isMounted && (
        <p className='text-sm text-muted-foreground'>
          {moment(datetime).calendar()} @ {moment(datetime).format('h:mm A')}
        </p>
      )}
    </>
  );
}

export function TicketCard({
  ticketInfo,
  open,
}: {
  ticketInfo: TicketInfo;
  open: boolean;
}) {
  const [isDialogOpen, setIsDialogOpen] = useState(open);
  //const session = useSession();

  moment.updateLocale('en', {
    calendar: {
      sameDay: '[Today]',
      nextDay: '[Tomorrow]',
      nextWeek: 'dddd',
      lastDay: '[Yesterday]',
      lastWeek: '[Last] dddd',
      sameElse: 'MMM D',
    },
  });

  const getTicketIds = () => {
    return ticketInfo.tiers.map((tier) => tier.tickets.map((t) => t.id)).flat();
  };

  return (
    <Card className='relative py-0 w-full rounded-2xl no-shadow border-1 border-white/5 bg-neutral-900 text-card-foreground shadow-sm overflow-hidden transition-all duration-200 box-shadow-none'>
      <div className='relative'>
        <VentlyImage
          id={ticketInfo.flyerImageId}
          alt='Event Image'
          keepAspectRatio={true}
          height={378}
          width={284}
          className='object-cover aspect-[3/4] w-full'
        />
        <div className='absolute bottom-4 left-4 flex flex-col gap-2'>
          {ticketInfo.tiers.map((tier) => (
            <div key={tier.id} className='flex flex-row gap-2'>
              <Badge
                variant='outline'
                className='bg-gray-200 text-black h-7 px-2.5 border-gray-400 text-sm font-large'>
                {tier.name} x{tier.tickets.length}
              </Badge>
            </div>
          ))}
        </div>
      </div>
      <CardContent className='p-3'>
        <div className='flex flex-col gap-4'>
          <h3 className='text-base font-semibold text-card-foreground leading-tight truncate'>
            {ticketInfo.eventName}
          </h3>
          <Separator />
          <div className='flex flex-col gap-2'>
            <div className='flex w-full justify-between items-start'>
              <div className='flex items-start gap-2'>
                <Calendar className='h-4 w-4 text-muted-foreground mt-0.5 flex-shrink-0' />
                <ConsumerEventCardDateTime datetime={ticketInfo.eventDate} />
              </div>
            </div>
            <div className='flex items-center gap-2'>
              <MapPin className='h-4 w-4 text-muted-foreground flex-shrink-0' />
              <p className='text-sm text-muted-foreground truncate'>
                {ticketInfo.eventLocation}
              </p>
            </div>
          </div>
          <div className='flex flex-row gap-2'>
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <Button
                  variant='outline'
                  className='flex-grow bg-neutral-700 h-12'>
                  <QrCodeIcon /> QR Codes
                </Button>
              </DialogTrigger>
              <DialogContent className='max-w-lg w-full p-6 bg-neutral-900 border-neutral-800'>
                <DialogTitle className='text-2xl font-bold text-white'>
                  Tickets
                </DialogTitle>
                <Accordion
                  type='single'
                  className='flex flex-col gap-2'
                  defaultValue={ticketInfo.tiers[0]?.id}>
                  {ticketInfo.tiers.map((tier) => (
                    <AccordionItem key={tier.id} value={tier.id}>
                      {ticketInfo.tiers.length > 1 && (
                        <AccordionTrigger className='font-medium text-base flex items-center gap-2 p-4'>
                          <span className='text-muted-foreground text-sm font-bold'>
                            {tier.name}
                          </span>
                        </AccordionTrigger>
                      )}
                      <AccordionContent>
                        <div className='mt-4 max-h-[500px] overflow-y-auto scrollbar-thin scrollbar-thumb-gray-400 scrollbar-track-gray-800'>
                          <div className='grid grid-cols-3 sm:grid-cols-3 md:grid-cols-3 lg:grid-cols-3 gap-4'>
                            {tier.tickets.map((entry) => (
                              <div
                                key={entry.id}
                                className='flex flex-col items-center gap-1'>
                                <TicketQrCode
                                  data={entry.qrCodeData}
                                  voided={entry.voided}
                                  checkedIn={entry.checkedIn}
                                />
                              </div>
                            ))}
                          </div>
                        </div>
                      </AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
              </DialogContent>
            </Dialog>
            <a 
              href={`/api/apple-wallet-pass?ids=${getTicketIds()}`}
              download='vently-passes.pkpasses'>
              <Button
                variant='outline'
                className='flex-grow bg-neutral-700 h-12'>
                <DownloadIcon className='h-4 w-4' />
              </Button>
            </a>
            {/*<Button variant='outline' className='flex-grow bg-neutral-700 h-12' onClick={() => sendAppleWalletPass(ticketInfo.eventName, ticketInfo.eventId, ticketInfo.attendeeId, session?.user?.phone_number ?? '')}><PhoneIcon className='h-4 w-4' /></Button>*/}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
