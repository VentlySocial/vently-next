"use client"

import { toast } from "sonner"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import {
  Input
} from "@/components/ui/input"
import { FormAction } from "@/types/form-state"
import { VentlyButton } from "@/components/vently-button"
import { DatePicker } from "@/components/date-picker"
import { Calendar, Clock, ArrowRightIcon, MapIcon, MapPin, TextIcon } from "lucide-react"
import { TimePicker } from "@/components/time-picker"
import { TimezonePicker } from "@/components/timezone-picker"
import StaticMap from "@/components/static-map"
import { LocationPicker } from "@/components/location-picker"
import { Textarea } from "@/components/ui/textarea"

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

const formSchema = z.object({
  eventName: z.string().min(1, { message: "Event name is required" }).max(50, { message: "Event name must be less than 50 characters" }),
  eventDate: z.date(),
  eventStartTime: z.date(),
  eventEndTime: z.date(),
  eventTimezone: z.string(),
  address: z.string(),
  coordinates: z.object({
    lat: z.number(),
    lng: z.number(),
  }),
  eventDescription: z.string().min(0).max(500, { message: "Event description must be less than 500 characters" }),
}).refine((data) => {
  // Combine date with times for comparison
  const startDateTime = new Date(data.eventDate);
  startDateTime.setHours(data.eventStartTime.getHours(), data.eventStartTime.getMinutes(), 0, 0);
  
  const endDateTime = new Date(data.eventDate);
  endDateTime.setHours(data.eventEndTime.getHours(), data.eventEndTime.getMinutes(), 0, 0);
  
  // End time must be after start time on the same day
  return endDateTime > startDateTime;
}, {
  message: "End time must be after start time",
  path: ["eventEndTime"], // This will show the error on the end time field
}).refine((data) => {
  return data.address !== "";
}, {
  message: "Please input an address",
  path: ["address"],
}).refine((data) => {
  return data.coordinates.lat !== 0 && data.coordinates.lng !== 0;
}, {
  message: "Please select a valid address from the dropdown",
  path: ["address"],
});

export default function EventForm({apiKey, apiMapsKey, initialData, onSubmit, submitButtonText, flyerImageId}: EventFormProps) {

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      eventName: initialData?.name || "",
      eventDate: initialData?.startDate || new Date(),
      eventStartTime: initialData?.startDate || new Date(),
      eventEndTime: initialData?.endDate || new Date(),
      eventTimezone: initialData?.timezone || "PST",
      address: initialData?.address || "",
      coordinates: initialData?.latitude && initialData?.longitude 
        ? { lat: initialData.latitude, lng: initialData.longitude }
        : { lat: 0, lng: 0 },
      eventDescription: initialData?.description || "",
    },
  })

  function onSubmitForm(values: z.infer<typeof formSchema>) {
    try {
        toast(
          <pre className="mt-2 w-[340px] rounded-md bg-slate-950 p-4">
            <code className="text-white">{JSON.stringify(values, null, 2)}</code>
          </pre>
        );
        console.log("submitted successfully")
    } catch (error) {
      console.error("Form submission error", error);
      toast.error("Failed to submit the form. Please try again.");
    }
  }
  //talk to call about styling for errors

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmitForm)} className="flex flex-col gap-16 lg:gap-10 min-h-[60vh] justify-center">
        
        <div className="flex flex-col gap-4">

          <FormField
            control={form.control}
            name="eventName"
            render={({ field }) => (
              <FormItem>
                <FormControl>
                  <Input 
                  placeholder="Event Name"
                  className="h-auto border-0 bg-transparent px-0 text-4xl font-semibold placeholder:text-muted-foreground focus-visible:ring-0 focus-visible:ring-offset-0 lg:h-9 lg:text-4xl lg:font-normal mb-10"
                  type="text"
                  {...field} />
                </FormControl>
                {/**TODO: change to be conditional and only show up */}
                <FormMessage />
              </FormItem>
            )}
          />

          <div className="space-y-6">
            {/* Date Picker */}
            <FormField
              control={form.control}
              name="eventDate"
              render={({ field }) => (
                <FormItem>
                  <FormControl>
                    <div className="flex items-center gap-4">
                      <div className="flex-shrink-0 flex items-center justify-center w-5 h-5">
                        <Calendar className="h-4 w-4 text-muted-foreground" />
                      </div>
                      <div className="flex-1">
                        <DatePicker 
                          date={field.value} 
                          setDate={(date) => field.onChange(date || new Date())} 
                          className="w-full" 
                        />
                      </div>
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Time Pickers */}
            <div className="flex flex-col">
            <div className="flex items-center gap-4">
              <div className="flex-shrink-0 flex items-center justify-center w-5 h-10">
                <Clock className="h-4 w-4 text-muted-foreground" />
              </div>
              
              <FormField
                control={form.control}
                name="eventStartTime"
                render={({ field }) => (
                  <FormItem className="flex-1 min-w-0">
                    <FormControl>
                      <TimePicker
                        className="w-full" 
                        placeholder="Start" 
                        date={field.value} 
                        setDate={(date) => field.onChange(date || new Date())} 
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <div className="flex-shrink-0 flex items-center justify-center h-10 w-6">
                <ArrowRightIcon className="h-4 w-4 text-muted-foreground" />
              </div>
              
              <FormField
                control={form.control}
                name="eventEndTime"
                render={({ field }) => (
                  <FormItem className="flex-1 min-w-0">
                    <FormControl>
                      <TimePicker 
                        className="w-full"
                        placeholder="End" 
                        date={field.value} 
                        setDate={(date) => field.onChange(date || new Date())} 
                      />
                    </FormControl>
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="eventTimezone"
                render={({ field }) => (
                  <FormItem className="flex-1 min-w-0">
                    <FormControl>
                      <TimezonePicker 
                        value={field.value} 
                        setValue={(timezone) => field.onChange(timezone)}
                        className="w-full"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
                />
                </div>

              {/* Time validation error message */}
              <FormField
                control={form.control}
                name="eventEndTime"
                render={() => (
                  <FormItem>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>


            {/* Location Picker */}
            <FormField
              control={form.control}
              name="address"
              render={({ field }) => (
                <FormItem>
                  <FormControl>
                    <div className="flex items-center gap-4">
                      <div className="flex-shrink-0 flex items-center justify-center w-5 h-5">
                        <MapPin className="h-4 w-4 text-muted-foreground" />
                      </div>
                      <div className="flex-1">
                        <LocationPicker 
                          apiKey={apiKey} 
                          address={field.value} 
                          setAddress={(address) => {
                            field.onChange(address);
                            form.setValue("coordinates", { lat: 0, lng: 0 }, {
                              shouldValidate: true,
                              shouldDirty: true,
                              shouldTouch: true
                            });
                          }} 
                          setCoordinates={(coordinates) => {
                            if (coordinates) {
                              // Use form.setValue to ensure immediate update
                              form.setValue("coordinates", coordinates, { 
                                shouldValidate: true,
                                shouldDirty: true,
                                shouldTouch: true
                              });
                              // Trigger validation to clear any existing errors
                              form.trigger("address");
                            }
                          }} 
                        />
                      </div>
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Map Preview */}
            {(() => {
              const coordinates = form.watch("coordinates");
              return coordinates && coordinates.lat !== 0 && coordinates.lng !== 0 ? (
                <div className="flex gap-4">
                  <div className="flex-shrink-0 flex items-start justify-center w-5 h-full pt-2">
                    <MapIcon className="h-4 w-4 text-muted-foreground" />
                  </div>
                  <div className="flex-1">
                    <StaticMap 
                      lat={coordinates.lat} 
                      long={coordinates.lng} 
                      mapsApiKey={apiMapsKey} 
                    />
                  </div>
                </div>
              ) : null;
            })()}

            {/* Description */}
            <FormField
              control={form.control}
              name="eventDescription"
              render={({ field }) => (
                <FormItem>
                  <FormControl>
                    <div className="flex gap-4">
                      <div className="flex-shrink-0 flex items-start justify-center w-5 h-full pt-2">
                        <TextIcon className="h-4 w-4 text-muted-foreground" />
                      </div>
                      <Textarea 
                        placeholder="Description" 
                        rows={3}
                        className="min-h-[100px] max-w-full"
                        {...field}
                      />
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        </div>
        <VentlyButton type="submit"> {submitButtonText} </VentlyButton>
      </form>
    </Form>
  )
}