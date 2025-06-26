"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { Calendar, Clock, MapPin } from "lucide-react";
import { EventDTO } from "@/dal/dto/event.dto";
import { VentlyImage } from "@/components/vently-image";

export function ConsumerEventCard({evt}: {evt: EventDTO}) {
  const isTodayOrTomorrow = (() => {
    const eventDate = new Date(evt.event_times.start_date);
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(today.getDate() + 1);
    
    return eventDate.toLocaleDateString() === today.toLocaleDateString() || 
           eventDate.toLocaleDateString() === tomorrow.toLocaleDateString();
  })();


  return (
    <Card className="relative py-0 w-full rounded-2xl border bg-neutral-900 text-card-foreground shadow-sm overflow-hidden transition-all duration-200 hover:shadow-[0_0_3px_rgba(255,255,255,0.3)] hover:bg-neutral-800">
      <div className="relative h-[435px]">
        <VentlyImage
          id={evt.flyer_image_id || ''}
          alt="Event Image"
          fill
          className="object-cover h-[435px]"
        />
        <div className="absolute top-4 left-4 flex flex-col gap-2">
          {evt.featured ? (
            <Badge variant="outline" className="bg-yellow-400/80 text-black h-7 px-2.5  text-lg font-large">
              Vently Pick
            </Badge>
          ) : null}
          {isTodayOrTomorrow && (
            <Badge variant="outline" className="bg-black text-white h-7 px-2.5 text-lg font-large">
              Upcoming Soon
            </Badge>
          )}
        </div>
      </div>
      <CardContent className="p-6">
        <div className="flex flex-col gap-2">
          <h3 className="text-base font-semibold text-card-foreground leading-tight">
            {evt.name}
          </h3>
          <Separator />
          <div className="flex flex-col gap-2 pt-2">
            <div className="flex w-full justify-between items-start">
              <div className="flex items-start gap-2">
                <Calendar className="h-4 w-4 text-muted-foreground mt-0.5 flex-shrink-0" />
                <p className="text-sm text-muted-foreground">
                  {evt.event_times.start_date.toLocaleDateString()}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                <p className="text-sm text-muted-foreground">{evt.event_times.start_date.toLocaleTimeString()}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-muted-foreground flex-shrink-0" />
              <p className="text-sm text-muted-foreground">1015 Folsom</p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
