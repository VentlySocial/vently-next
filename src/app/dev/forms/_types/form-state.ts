import { z } from "zod"

export const formSchema = z.object({
    firstName: z
      .string()
      .min(1, 'First name is required')
      .min(2, 'First name must be at least 2 characters'),
    lastName: z
      .string()
      .min(1, 'Last name is required')
      .min(2, 'Last name must be at least 2 characters'),
    email: z
      .string()
      .min(1, 'Email is required')
      .email('Please enter a valid email address'),
    phone: z
      .string()
      .min(1, 'Phone number is required')
      .regex(/^[\+]?[1-9][\d]{0,15}$/, 'Please enter a valid phone number'),
    company: z
      .string()
      .min(1, 'Company is required'),
    role: z
      .string()
      .min(1, 'Please select a role'),
    message: z
      .string()
      .min(10, 'Message must be at least 10 characters')
      .max(500, 'Message must be less than 500 characters'),
  })
  
  export type FormData = z.infer<typeof formSchema>