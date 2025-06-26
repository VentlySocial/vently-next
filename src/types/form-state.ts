export interface FormState {
  success: boolean;
  message: string;
  errors?: Record<string, string[]>;
}

export type FormAction = (prevState: FormState, formData: FormData) => Promise<FormState>;
