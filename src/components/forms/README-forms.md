# React Hook Form Components with Error Icons

This directory contains reusable form components that integrate React Hook Form with error display using icons positioned to the right of form fields.

## Components

### FormField
A wrapper component that displays error icons and messages for any form field.

```tsx
import { FormField } from '@/components/ui/form-field'

<FormField 
  label="Email Address" 
  error="Please enter a valid email"
  required
>
  <Input type="email" placeholder="Enter your email" />
</FormField>
```

### FormInput
A pre-configured input field with React Hook Form integration and error handling.

```tsx
import { FormInput } from '@/components/ui/form-input'

<FormInput
  name="email"
  label="Email Address"
  type="email"
  placeholder="Enter your email"
  required
/>
```

### FormTextarea
A pre-configured textarea field with React Hook Form integration and error handling.

```tsx
import { FormTextarea } from '@/components/ui/form-textarea'

<FormTextarea
  name="message"
  label="Message"
  placeholder="Tell us about your project..."
  rows={4}
  required
/>
```

### FormSelect
A pre-configured select field with React Hook Form integration and error handling.

```tsx
import { FormSelect } from '@/components/ui/form-select'

<FormSelect
  name="role"
  label="Role"
  placeholder="Select your role"
  options={[
    { value: 'developer', label: 'Developer' },
    { value: 'designer', label: 'Designer' },
  ]}
  required
/>
```

## Usage Example

```tsx
'use client'

import { useForm, FormProvider } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { FormInput, FormTextarea, FormSelect } from '@/components/ui/form'

// Define validation schema
const formSchema = z.object({
  firstName: z.string().min(1, 'First name is required'),
  email: z.string().email('Please enter a valid email'),
  role: z.string().min(1, 'Please select a role'),
  message: z.string().min(10, 'Message must be at least 10 characters'),
})

type FormData = z.infer<typeof formSchema>

export function MyForm() {
  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      firstName: '',
      email: '',
      role: '',
      message: '',
    },
  })

  const onSubmit = (data: FormData) => {
    console.log(data)
  }

  return (
    <FormProvider {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)}>
        <FormInput
          name="firstName"
          label="First Name"
          placeholder="Enter your first name"
          required
        />
        
        <FormInput
          name="email"
          label="Email"
          type="email"
          placeholder="Enter your email"
          required
        />
        
        <FormSelect
          name="role"
          label="Role"
          placeholder="Select your role"
          options={[
            { value: 'developer', label: 'Developer' },
            { value: 'designer', label: 'Designer' },
          ]}
          required
        />
        
        <FormTextarea
          name="message"
          label="Message"
          placeholder="Tell us about your project..."
          required
        />
        
        <button type="submit">Submit</button>
      </form>
    </FormProvider>
  )
}
```

## Features

- **Error Icons**: Red AlertCircle icons appear to the right of fields with validation errors
- **Real-time Validation**: Fields are validated on blur for better UX
- **Accessibility**: Proper ARIA attributes for screen readers
- **TypeScript Support**: Full type safety with Zod schema validation
- **Responsive Design**: Works well on all screen sizes
- **Customizable**: All components accept standard HTML attributes and className

## Validation Patterns

Use the validation patterns from `@/lib/hooks/use-form-validation` for common validation rules:

```tsx
import { validationPatterns } from '@/lib/hooks/use-form-validation'

const schema = z.object({
  email: validationPatterns.email,
  phone: validationPatterns.phone,
  password: validationPatterns.password,
})
```

## Styling

The error icons and messages use Tailwind CSS classes:
- Error icon: `text-destructive`
- Error message: `text-sm text-destructive`
- Error border: `border-destructive focus-visible:border-destructive focus-visible:ring-destructive/50`

You can customize these by modifying the component styles or using the `className` prop. 