import { useForm, UseFormProps, FieldValues, Path } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { sanitizeText, sanitizeEmail, sanitizePhoneNumber } from '@/lib/text-sanitization'

// Common validation patterns with sanitization
export const validationPatterns =  {
  email: z.string()
    .email('Please enter a valid email address')
    .transform(sanitizeEmail),
  phone: z.string()
    .regex(/^[\+]?[1-9][\d]{0,15}$/, 'Please enter a valid phone number')
    .transform(sanitizePhoneNumber),
  url: z.string().url('Please enter a valid URL'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  required: (fieldName: string) => z.string()
    .min(1, `${fieldName} is required`)
    .transform(sanitizeText),
  minLength: (min: number, fieldName: string) => 
    z.string()
      .min(min, `${fieldName} must be at least ${min} characters`)
      .transform(sanitizeText),
  maxLength: (max: number, fieldName: string) => 
    z.string()
      .max(max, `${fieldName} must be less than ${max} characters`)
      .transform(sanitizeText),
}

// Custom hook for form validation
export function useFormValidation<T extends FieldValues>(
  schema: z.ZodSchema<T>,
  options?: Omit<UseFormProps<T>, 'resolver'>
) {
  return useForm<T>({
    // @ts-expect-error - zodResolver is not typed correctly
    resolver: zodResolver(schema),
    mode: 'onBlur', // Validate on blur for better UX
    ...options,
  })
}

// Utility function to get field error
export function getFieldError<T extends FieldValues>(
  form: ReturnType<typeof useForm<T>>,
  fieldName: Path<T>
): string | undefined {
  return form.formState.errors[fieldName]?.message as string | undefined
}

// Utility function to check if form is valid
export function isFormValid<T extends FieldValues>(
  form: ReturnType<typeof useForm<T>>
): boolean {
  return form.formState.isValid && !form.formState.isSubmitting
}

// Common form schemas
export const commonSchemas = {
  contact: z.object({
    firstName: validationPatterns.required('First name').pipe(
      validationPatterns.minLength(2, 'First name')
    ),
    lastName: validationPatterns.required('Last name').pipe(
      validationPatterns.minLength(2, 'Last name')
    ),
    email: validationPatterns.required('Email').pipe(validationPatterns.email),
    phone: validationPatterns.required('Phone number').pipe(validationPatterns.phone),
    message: validationPatterns.required('Message').pipe(
      validationPatterns.minLength(10, 'Message')
    ),
  }),

  login: z.object({
    email: validationPatterns.required('Email').pipe(validationPatterns.email),
    password: validationPatterns.required('Password').pipe(validationPatterns.password),
  }),

  signup: z.object({
    firstName: validationPatterns.required('First name').pipe(
      validationPatterns.minLength(2, 'First name')
    ),
    lastName: validationPatterns.required('Last name').pipe(
      validationPatterns.minLength(2, 'Last name')
    ),
    email: validationPatterns.required('Email').pipe(validationPatterns.email),
    password: validationPatterns.required('Password').pipe(validationPatterns.password),
    confirmPassword: validationPatterns.required('Confirm password'),
  }).refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ["confirmPassword"],
  }),
} 