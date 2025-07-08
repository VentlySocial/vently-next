// "use client"

// import { useForm } from "react-hook-form"
// import { zodResolver } from "@hookform/resolvers/zod"
// import { z } from "zod"
// import { FormAction } from "@/types/form-state"
// import { VentlyButton } from "@/components/vently-button"
// import { Calendar, Clock, MapIcon, MapPin, TextIcon } from "lucide-react"
// import { TimezonePicker } from "@/components/timezone-picker"
// import StaticMap from "@/components/static-map"
// import { useActionState } from "react"
// import { useRouter } from "next/navigation"
// import { useEffect, startTransition } from "react"
// import { EventFormState } from "@/types/event-form-state"
// import { FormInput } from "@/components/forms/form-input"
// import { FormDatePicker, FormTimePicker, FormLocationPicker, FormTextareaWithIcon } from "@/components/forms/form"

// export interface EventFormProps {
//   apiKey: string;
//   apiMapsKey: string;
//   initialData?: {
//     name?: string;
//     description?: string;
//     startDate?: Date;
//     endDate?: Date;
//     timezone?: string;
//     address?: string;
//     latitude?: number;
//     longitude?: number;
//     featured?: boolean;
//     flyerImageId?: string | null;
//   };
//   onSubmit: FormAction;
//   submitButtonText?: string;
//   flyerImageId?: string | null;
// }

// const formSchema = z.object({
//   eventName: z.string().min(1, { message: "Event name is required" }).max(50, { message: "Event name must be less than 50 characters" }),
//   eventDate: z.date(),
//   eventStartTime: z.date(),
//   eventEndTime: z.date().optional().nullable(),
//   timezone: z.string(),
//   address: z.string(),
//   latitude: z.number(),
//   longitude: z.number(),
//   eventDescription: z.string().min(1, { message: "Event description is required" }).max(500, { message: "Event description must be less than 500 characters" }),
// }).superRefine((data, ctx) => {
//   // 1. End time must be after start time (if provided)
//   if (data.eventEndTime) {
//     const startDateTime = new Date(data.eventDate);
//     startDateTime.setHours(data.eventStartTime?.getHours() ?? 0, data.eventStartTime?.getMinutes() ?? 0, 0, 0);
//     const endDateTime = new Date(data.eventDate);
//     endDateTime.setHours(data.eventEndTime.getHours(), data.eventEndTime.getMinutes(), 0, 0);
//     if (endDateTime <= startDateTime) {
//       ctx.addIssue({
//         code: z.ZodIssueCode.custom,
//         message: "End time must be after start time",
//         path: ["eventEndTime"],
//       });
//     }
//   }

//   // 2. Address and coordinates must be valid
//   if (!data.address || data.address.trim() === "" || (data.latitude === 0 && data.longitude === 0)) {
//     ctx.addIssue({
//       code: z.ZodIssueCode.custom,
//       message: "Select a valid address from the dropdown",
//       path: ["address"],
//     });
//   }

//   // 3. Event date must be today or in the future
//   if (!data.eventDate) {
//     ctx.addIssue({
//       code: z.ZodIssueCode.custom,
//       message: "Event date must be today or in the future",
//       path: ["eventDate"],
//     });
//   } else {
//     const today = new Date();
//     today.setHours(0, 0, 0, 0);
//     const selectedDate = new Date(data.eventDate);
//     selectedDate.setHours(0, 0, 0, 0);
//     if (selectedDate < today) {
//       ctx.addIssue({
//         code: z.ZodIssueCode.custom,
//         message: "Event date must be today or in the future",
//         path: ["eventDate"],
//       });
//     }
//   }

//   // 4. Start time must be in the future
//   if (!data.eventStartTime) {
//     ctx.addIssue({
//       code: z.ZodIssueCode.custom,
//       message: "Start time must be in the future",
//       path: ["eventStartTime"],
//     });
//   } else {
//     const now = new Date();
//     const startDateTime = new Date(data.eventDate);
//     startDateTime.setHours(data.eventStartTime.getHours(), data.eventStartTime.getMinutes(), 0, 0);
//     if (startDateTime <= now) {
//       ctx.addIssue({
//         code: z.ZodIssueCode.custom,
//         message: "Start time must be in the future",
//         path: ["eventStartTime"],
//       });
//     }
//   }
// });

// export default function EventForm({apiKey, apiMapsKey, initialData, onSubmit, submitButtonText, flyerImageId}: EventFormProps) {

//   const [state, formAction, isPending] = useActionState<EventFormState, FormData>(onSubmit, { success: false, message: '' });
//   const router = useRouter();
  
//   // Handle redirects and success/error messages
//   useEffect(() => {
//     if (state.success) {
//       //toast.success(state.message || "Event saved successfully!");
      
//       // Redirect after a short delay to show the success message
//       setTimeout(() => {
//         router.push("/events");
//       }, 1500);
//     } else if (state.message && !state.success) {
//       //toast.error(state.message);
//     }
//   }, [state, router]);

//   // Handle form submission with validation
//   const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
//     e.preventDefault();
    
//     // Validate the form
//     const isValid = await form.trigger();
    
//     if (!isValid) {
//       //toast.error("Please fix the validation errors before submitting.");
//       return;
//     }
    
//     // If valid, submit the form
//     const formValues = form.getValues();
//     const formData = new FormData();
    
//     // Map form fields to server action expected fields
//     const startDateTime = new Date(formValues.eventDate);
//     startDateTime.setHours(formValues.eventStartTime.getHours(), formValues.eventStartTime.getMinutes(), 0, 0);
    
//     formData.append("eventName", formValues.eventName);
//     formData.append("eventDescription", formValues.eventDescription);
//     formData.append("startDate", startDateTime.toISOString());
//     formData.append("timezone", formValues.timezone);
//     formData.append("address", formValues.address);
//     formData.append("latitude", String(formValues.latitude));
//     formData.append("longitude", String(formValues.longitude));
//     formData.append("imageId", flyerImageId || "");

//     if (formValues.eventEndTime) {
//       const endDateTime = new Date(formValues.eventDate);
//       endDateTime.setHours(formValues.eventEndTime.getHours(), formValues.eventEndTime.getMinutes(), 0, 0);
//       formData.append("endDate", endDateTime.toISOString());
//     }

//     console.log(formData);
    
//     startTransition(() => {
//       formAction(formData);
//     });
//   };

//   useEffect(() => {
//     if (state.eventId) {
//       router.push(`/e/${state.eventId}`);
//     }
//   }, [state.eventId, router]);
  
//   const form = useForm<z.infer<typeof formSchema>>({
//     resolver: zodResolver(formSchema),
//     mode: 'onSubmit', // Only validate on submit
//     defaultValues: {
//       eventName: initialData?.name || "",
//       eventDescription: initialData?.description || "",
//       eventDate: initialData?.startDate || new Date(),
//       eventStartTime: initialData?.startDate || new Date(),
//       eventEndTime: initialData?.endDate || new Date(),
//       timezone: initialData?.timezone || "PST",
//       address: initialData?.address || "",
//       latitude: initialData?.latitude || 0,
//       longitude: initialData?.longitude || 0,
//     },
//   })



//   return (
//     <Form {...form}>
//       <form onSubmit={handleSubmit} className="flex flex-col min-h-[60vh] justify-center">
//         <div className="flex flex-col gap-6">
//           {/* Event Name */}
//           <FormInput
//             name="eventName"
//             //placeholder="Event Name"
//             //className="h-10 border-0 bg-transparent px-0 text-4xl font-semibold placeholder:text-muted-foreground focus-visible:ring-0 focus-visible:ring-offset-0 lg:h-14 lg:text-4xl lg:font-normal"
//             //type="text"
//             //required={true}
//           /> 
//           <div className="space-y-4">
//             {/* Date, Time, and Timezone Pickers */}
//             {/* First row on mobile: Date and Timezone */}
//             <div className="flex gap-4 min-w-0">
//               <div className="flex-1 min-w-0">
//                 <FormDatePicker
//                   name="eventDate"
//                   icon={<Calendar className="h-5 w-5 flex-shrink-0 text-muted-foreground" />}
//                 />
//               </div>
//               <div className="flex-shrink-0 w-[100px]">
//                 <FormField
//                   control={form.control}
//                   name="timezone"
//                   render={({ field }) => (
//                     <FormItem>
//                       <FormControl>
//                         <TimezonePicker 
//                           value={field.value} 
//                           setValue={(timezone) => field.onChange(timezone)}
//                         />
//                       </FormControl>
//                     </FormItem>
//                   )}
//                 />
//               </div>
//             </div>
            
//             {/* Second row on mobile: Start and End Time */}
//             <div className="flex gap-4 md:col-span-3 items-center">
//               <div className="flex-shrink-0 flex items-center justify-center w-5 h-5">
//                 <Clock className="h-5 w-5 text-muted-foreground" />
//               </div> 
//               <div className="flex-1 flex items-center">
//                 <FormTimePicker
//                   name="eventStartTime"
//                   placeholder="Start"
//                   className="w-full"
//                 />
//               </div>
//               <div className="flex-1">
//                 <FormTimePicker
//                   name="eventEndTime"
//                   placeholder="End"
//                   className="w-full"
//                 />
//               </div>
//             </div>


//             {/* Location Picker */}
//             <FormLocationPicker
//               name="address"
//               apiKey={apiKey}
//               icon={<MapPin className="h-5 w-5 text-muted-foreground" />}
//             />

//             {/* Map Preview */}
//             {(() => {
//               const latitude = form.watch("latitude");
//               const longitude = form.watch("longitude");
//               return latitude !== 0 && longitude !== 0 ? (
//                 <div className="flex gap-4">
//                   <div className="flex-shrink-0 flex items-start justify-center w-5 h-full pt-2">
//                     <MapIcon className="h-5 w-5 text-muted-foreground" />
//                   </div>
//                   <div className="flex-1">
//                     <StaticMap 
//                       lat={latitude} 
//                       long={longitude} 
//                       mapsApiKey={apiMapsKey} 
//                     />
//                   </div>
//                 </div>
//               ) : null;
//             })()}

//             {/* Description */}
//             <FormTextareaWithIcon
//               name="eventDescription"
//               //placeholder="Description"
//               //rows={3}
//               icon={<TextIcon className="h-5 w-5 text-muted-foreground" />}
//             />
//           </div>
//           <VentlyButton type="submit"> {isPending ? "Saving..." : submitButtonText} </VentlyButton>
//         </div>
//       </form>
//     </Form>
//   )
// }