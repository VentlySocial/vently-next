import { FormState } from "./form-state";

export interface EventFormState extends FormState {
    eventId?: string;
}

export type EventFormAction = (prevState: EventFormState, formData: FormData) => Promise<EventFormState>;