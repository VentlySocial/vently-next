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
import { useEffect, startTransition, useState } from "react";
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
  ...props
}: EventFormProps) {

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
      serverAction={(formData) => submitForm(formData, props.onSubmit, {success: false, message: ""})}
    >
      <EventFormContent 
        apiKey={apiKey}
        apiMapsKey={apiMapsKey}
        initialData={initialData}
      />
    </ServerForm>
  );
}

// Child component that can access form context
function EventFormContent({ 
  apiKey, 
  apiMapsKey,
  initialData
}: { 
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
}) {
  const form = useFormContext<EventFormShape>();
  const [edit, setEdit] = useState(false);
  const router = useRouter();

  useEffect(() => {
    if (initialData) {
      setEdit(true);
    }
  }, [initialData]);

  // useEffect(() => {
  //   if (form.formState.isSubmitSuccessful) {
  //     router.push(`/events/${form.getValues("eventId")}`);
  //   }
  // }, [form.formState.isSubmitSuccessful, router]);
  
  return (
    <div className="flex flex-col gap-6">
      {/* Event Name */}
      <FormInput
        name="eventName"
        className="h-10 border-0 bg-transparent px-0 text-4xl font-semibold placeholder:text-muted-foreground focus-visible:ring-0 focus-visible:ring-offset-0 lg:h-14 lg:text-4xl lg:font-normal pt-2"
        placeholder="Event Name"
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
            lat: form.watch("latitude") || 0,
            long: form.watch("longitude") || 0,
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
        {edit ? "Update Event" : "Create Event"}
      </VentlyButton>
    </div>
  );
}
