"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { FormAction } from "@/types/form-state";
import { VentlyButton } from "@/components/vently-button";
import { Calendar, Clock, MapIcon, MapPin, TextIcon } from "lucide-react";
import { TimezonePicker } from "@/components/timezone-picker";
import StaticMap from "@/components/static-map";
import { useActionState } from "react";
import { useRouter } from "next/navigation";
import { useEffect, startTransition } from "react";
import { EventFormState } from "@/types/event-form-state";
import { FormInput } from "@/components/forms/form-input";
import { FormDatePicker } from "@/components/forms/form-date-picker";
import { FormField } from "@/components/ui/form";
import { FormItem } from "@/components/ui/form";
import { FormControl } from "@/components/ui/form";
import { FormTimePicker } from "@/components/forms/form-time-picker";
import { FormLocationPicker } from "@/components/forms/form-location-picker";
import { FormTextareaWithIcon } from "@/components/forms/form-textarea-with-icon";
import { formSchema, EventFormShape  } from "./event-form-schema";
import { ServerForm } from "@/components/forms/server-form";
import { submitForm } from "../_actions/submit-event";
import { FormTimezonePicker } from "@/components/forms/form-timezone-picker";
import { VentlyMap } from "@/components/ui/map";
import { useFormContext } from "react-hook-form";

export interface EventFormProps {
  apiKey: string;
  apiMapsKey: string;
  initialData?: {
    name?: string;
    description?: string;
    startDate?: Date;
    endDate?: Date;
    timezone?: string;
    address?: string;
    latitude?: number;
    longitude?: number;
    featured?: boolean;
    flyerImageId?: string | null;
  };
  onSubmit: FormAction;
  submitButtonText?: string;
  flyerImageId?: string | null;
}

export default function EventForm({
  apiKey,
  apiMapsKey,
  initialData,
  onSubmit,
  submitButtonText,
  flyerImageId,
}: EventFormProps) {
  const router = useRouter();
  const form = useFormContext<EventFormShape>();
  //TODO: handle the process after the form is submitted
  // // Handle redirects and success/error messages
  // useEffect(() => {
  //   if (state.success) {
  //     //toast.success(state.message || "Event saved successfully!");

  //     // Redirect after a short delay to show the success message
  //     setTimeout(() => {
  //       router.push("/events");
  //     }, 1500);
  //   } else if (state.message && !state.success) {
  //     //toast.error(state.message);
  //   }
  // }, [state, router]);

  // useEffect(() => {
  //   if (state.eventId) {
  //     router.push(`/e/${state.eventId}`);
  //   }
  // }, [state.eventId, router]);

  // const form = useForm<z.infer<typeof formSchema>>({
  //   resolver: zodResolver(formSchema),
  //   mode: "onSubmit", // Only validate on submit
  //   defaultValues: {
  //     eventName: initialData?.name || "",
  //     eventDescription: initialData?.description || "",
  //     eventDate: initialData?.startDate || new Date(),
  //     eventStartTime: initialData?.startDate || new Date(),
  //     eventEndTime: initialData?.endDate || new Date(),
  //     timezone: initialData?.timezone || "PST",
  //     address: initialData?.address || "",
  //     latitude: initialData?.latitude || 0,
  //     longitude: initialData?.longitude || 0,
  //   },
  // });

  return (
    <ServerForm<EventFormShape>
      formSchema={formSchema}
      defaultValues={{
        eventName: initialData?.name || "",
        eventDescription: initialData?.description || "",
        eventDate: initialData?.startDate || new Date(),
        eventStartTime: initialData?.startDate || new Date(),
        eventEndTime: initialData?.endDate || new Date(),
        timezone: initialData?.timezone || "PST",
        address: initialData?.address || "",
        latitude: initialData?.latitude || 0,
        longitude: initialData?.longitude || 0,
      }}
      serverAction={submitForm}
    >
        <div className="flex flex-col gap-6">
          {/* Event Name */}
          <FormInput
            name="eventName"
          />
          <div className="space-y-4">
            {/* Date, Time, and Timezone Pickers */}
            {/* First row on mobile: Date and Timezone */}
            <div className="flex gap-4 min-w-0">
              <div className="flex-1 min-w-0">
                <FormDatePicker
                  name="eventDate"
                  icon={
                    <Calendar className="h-5 w-5 flex-shrink-0 text-muted-foreground" />
                  }
                />
              </div>
              <div className="flex-shrink-0 w-[100px]">
                <FormTimezonePicker
                  name="timezone"
                />
              </div>
            </div>

            {/* Second row on mobile: Start and End Time */}
            <div className="flex gap-4 md:col-span-3 items-center">
              <div className="flex-shrink-0 flex items-center justify-center w-5 h-5">
                <Clock className="h-5 w-5 text-muted-foreground" />
              </div>
              <div className="flex-1 flex items-center">
                <FormTimePicker
                  name="eventStartTime"
                  placeholder="Start"
                  className="w-full"
                />
              </div>
              <div className="flex-1">
                <FormTimePicker
                  name="eventEndTime"
                  placeholder="End"
                  className="w-full"
                />
              </div>
            </div>

            {/* Location Picker */}
            <FormLocationPicker
              name="address"
              apiKey={apiKey}
              icon={<MapPin className="h-5 w-5 text-muted-foreground" />}
            />

            {/* Map Preview */}
            <VentlyMap
              props={{
                lat: form.getValues("latitude"),
                long: form.getValues("longitude"),
                mapsApiKey: apiMapsKey,
              }}
            />

            {/* Description */}
            <FormTextareaWithIcon
              name="eventDescription"
              rows={3}
              icon={<TextIcon className="h-5 w-5 text-muted-foreground" />}
            />
          </div>
          <VentlyButton type="submit">
            Submit Form
          </VentlyButton>
        </div>
    </ServerForm>
  );
}
