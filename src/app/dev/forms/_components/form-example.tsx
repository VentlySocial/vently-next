'use client'

import { useForm, FormProvider } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Button } from '@/components/ui/button'
import { FormInput } from '@/components/forms/form-input'
import { FormTextarea } from '@/components/forms/form-textarea'
import { FormSelect } from '@/components/forms/form-select'
import { VentlyButton } from '@/components/vently-button'

// Validation schema
const formSchema = z.object({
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

type FormData = z.infer<typeof formSchema>

const roleOptions = [
  { value: 'developer', label: 'Developer' },
  { value: 'designer', label: 'Designer' },
  { value: 'manager', label: 'Manager' },
  { value: 'other', label: 'Other' },
]

export function FormExample() {
  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      company: '',
      role: '',
      message: '',
    },
  })

  const onSubmit = async (data: FormData) => {
    console.log('Form data:', data)
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000))
    alert('Form submitted successfully!')
  }

  return (
    <div className="max-w-2xl mx-auto p-6 space-y-6">
      <div className="text-center space-y-2">
        <h1 className="text-2xl font-bold">Contact Form Example</h1>
        <p className="text-muted-foreground">
          This form demonstrates React Hook Form with error icons and validation
        </p>
      </div>

      <FormProvider {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <FormInput
              name="firstName"
              label="First Name"
              placeholder="Enter your first name"
              required
            />
            
            <FormInput
              name="lastName"
              label="Last Name"
              placeholder="Enter your last name"
              required
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <FormInput
              name="email"
              label="Email Address"
              type="email"
              placeholder="Enter your email"
              required
            />
            
            <FormInput
              name="phone"
              label="Phone Number"
              type="tel"
              placeholder="Enter your phone number"
              required
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <FormInput
              name="company"
              label="Company"
              placeholder="Enter your company name"
              required
            />
            
            <FormSelect
              name="role"
              label="Role"
              placeholder="Select your role"
              options={roleOptions}
              required
            />
          </div>

          <FormTextarea
            name="message"
            label="Message"
            placeholder="Tell us about your project..."
            rows={4}
            required
          />

          <div className="flex justify-end space-x-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => form.reset()}
            >
              Reset Form
            </Button>
            
            <VentlyButton
              type="submit"
              disabled={form.formState.isSubmitting}
            >
              {form.formState.isSubmitting ? 'Submitting...' : 'Submit Form'}
            </VentlyButton>
          </div>
        </form>
      </FormProvider>

      {/* Debug information */}
      {process.env.NODE_ENV === 'development' && (
        <div className="mt-8 p-4 bg-black/10 rounded-lg">
          <h3 className="font-semibold mb-2">Debug Info:</h3>
          <pre className="text-xs">
            {JSON.stringify(form.formState, null, 2)}
          </pre>
        </div>
      )}
    </div>
  )
} 