'use client'

import { ServerForm } from '@/components/forms/server-form'
import { VentlyButton } from '@/components/vently-button'
import { FormInput } from '@/components/forms/form-input'
import { formSchema, FormData } from '../_types/form-state'
import { submitForm } from '../_actions/submit-actions'

export function FormExample() {
  return (
    <div className="max-w-2xl bg-white mx-auto p-6 space-y-6">
      <div className="text-center space-y-2">
        <h1 className="text-2xl font-bold">Contact Form Example</h1>
        <p className="text-muted-foreground">
          This form demonstrates React Hook Form with error icons and validation
        </p>
      </div>
      <ServerForm<FormData>
        formSchema={formSchema}
        defaultValues={{
          firstName: '',
          lastName: '',
          email: '',
          phone: '',
          company: '',
          role: '',
          message: '',
        }}
        serverAction={submitForm}
      >
        <div className="space-y-6">
          <FormInput name="firstName" />
          <FormInput name="lastName" />
          <FormInput name="email" />
          <FormInput name="phone" />
          <FormInput name="company" />
          <FormInput name="role" />
          <FormInput name="message" />
          <div className="flex justify-end space-x-4">
            <VentlyButton type="submit">
              Submit Form
            </VentlyButton>
          </div>
        </div>
      </ServerForm>
    </div>
  )
}