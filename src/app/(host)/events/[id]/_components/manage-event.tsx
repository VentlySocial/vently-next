"use client"

import { UnderlinedTabs, UnderlinedTabsTrigger, UnderlinedTabsList, UnderlinedTabsContent } from "@/components/underlined-tabs";
import { ArrowLeft } from "lucide-react";
import { EventActionButtons } from "./event-action-buttons";
import EventDetailsTab from "./event-details/event-details-tab";
import { useState } from "react";
import { EventDTO, EventStatus } from "@/dal/dto/event.dto";
import Link from "next/link";
import { PublishedDialog } from "./published";
import { publishEvent } from "../_actions/event-actions";

export function ManageEvent({evt}: {evt: EventDTO}) {
  const [isDraft, setIsDraft] = useState(evt.status === EventStatus.DRAFT);
  
  const [isPublishedOpen, setIsPublishedOpen] = useState(false);

  const onPublish = async () => {
    const success = await publishEvent(evt.id!);
    if (success) {
      setIsDraft(false);
      setIsPublishedOpen(true);
    }
  }

  return (
    <div className='w-full max-w-[1232px] space-y-2'>
      <UnderlinedTabs defaultValue='details'>
        <div className='flex flex-row justify-between'>
          <UnderlinedTabsList>
            <Link
              href='/events'
              className='inline-flex items-center gap-2 text-neutral-400 hover:text-neutral-100 text-sm font-medium transition-colors mr-8'
              aria-label='Back to events'>
              <ArrowLeft className='size-4' />
              Back
            </Link>
            <UnderlinedTabsTrigger value='details'>
              Details
            </UnderlinedTabsTrigger>
          </UnderlinedTabsList>
          <EventActionButtons
            showSaveButton={false}
            showPublishButton={isDraft}
            onSave={() => {}}
            onPublish={onPublish}
          />
        </div>
        <UnderlinedTabsContent value='details'>
          <div className='flex flex-col gap-[12px]'>
            <EventDetailsTab evt={evt} />
          </div>
        </UnderlinedTabsContent>
      </UnderlinedTabs>
      <PublishedDialog open={isPublishedOpen} onOpenChange={setIsPublishedOpen} />
    </div>
  );
}