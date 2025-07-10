"use client";

import { FormAction } from "@/types/form-state";
import { VentlyButton } from "@/components/vently-button";
import { Calendar, Clock, MapPin, TextIcon } from "lucide-react";
import { useEffect, useState } from "react";
import { FormInput } from "@/components/forms/form-input";
import { FormDatePicker } from "@/components/forms/form-date-picker";
import { FormTimePicker } from "@/components/forms/form-time-picker";
import { FormLocationPicker } from "@/components/forms/form-location-picker";
import { FormTextareaWithIcon } from "@/components/forms/form-textarea-with-icon";
import { formSchema, EventFormShape } from "./event-form-schema";
import { ServerForm } from "@/components/forms/server-form";
import { submitForm } from "../_actions/submit-event";
import { VentlyMap } from "@/components/ui/map";
import { useFormContext } from "react-hook-form";
import { useRouter } from "next/navigation";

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
  const router = useRouter()
  const [isSubmitting, setIsSubmitting] = useState(false);

  const onSubmit = async (formData: EventFormShape): Promise<{ success: boolean, data: EventFormShape, errors: Partial<EventFormShape> }> => {
    try {
      setIsSubmitting(true);
      const response = await submitForm(formData, props.onSubmit, { success: false, message: "" })
      if (response.success) {
        router.push(`/events`)
        return { success: true, data: response.data, errors: {} }
      } else {
        setIsSubmitting(false);
        return { success: false, data: response.data, errors: response.errors }
      }
    } catch (error) {
      console.log(error)
      setIsSubmitting(false);
      return { success: false, data: formData, errors: {} }
    }
  }

  return (
    <ServerForm<EventFormShape>
      formSchema={formSchema}
      defaultValues={{
        eventName: initialData?.name || "",
        eventDescription: initialData?.description || "",
        eventDate: initialData?.startDate || new Date(),
        eventStartTime: initialData?.startDate || undefined,
        eventEndTime: initialData?.endDate || undefined,
        timezone: initialData?.timezone || "PST",
        address: initialData?.address || "",
        latitude: initialData?.latitude || 360,
        longitude: initialData?.longitude || 360,
      }}
      serverAction={(formData) => onSubmit(formData)}
    >
      <EventFormContent
        apiKey={apiKey}
        apiMapsKey={apiMapsKey}
        initialData={initialData}
        isSubmitting={isSubmitting}
      />
    </ServerForm>
  );
}

// Child component that can access form context
function EventFormContent({
  apiKey,
  apiMapsKey,
  initialData,
  isSubmitting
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
  isSubmitting: boolean;
}) {
  const form = useFormContext<EventFormShape>();
  const [edit, setEdit] = useState(false);

  useEffect(() => {
    if (initialData) {
      setEdit(true);
    }
  }, [initialData]);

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
          {/* TODO: Add timezone picker back in when supporting multiple timezones*/}
          {/* <div className="flex-shrink-0 w-[100px]">
            <FormTimezonePicker
              name="timezone"
            />
          </div> */}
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
            lat: form.watch("latitude") || 360,
            long: form.watch("longitude") || 360,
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
      <VentlyButton type="submit" disabled={isSubmitting}>
        {edit ? "Update Event" : "Create Event"}
      </VentlyButton>
    </div>
  );
}
