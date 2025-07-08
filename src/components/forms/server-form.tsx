'use client';

import { useForm, FieldValues, DefaultValues, Path } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ZodSchema } from 'zod';
import React from 'react';
import { FormProvider } from 'react-hook-form';

export function ServerForm<T extends FieldValues>({
  formSchema,
  defaultValues,
  serverAction,
  children,
}: {
  formSchema: ZodSchema<T>;
  defaultValues: DefaultValues<T>;
  serverAction: (data: T) => Promise<{ success: boolean; data: T; errors: Partial<T> }>;
  children: React.ReactNode;
}) {
  const methods = useForm<T>({
    // @ts-expect-error - zodResolver is not typed correctly
    resolver: zodResolver(formSchema),
    defaultValues: defaultValues,
  });

  const onSubmit = methods.handleSubmit(async (data) => {
    const result = await serverAction(data);
    if (result.success) {
      console.log(result.data);
    } else {
      for (const [key, value] of Object.entries(result.errors)) {
        methods.setError(key as Path<T>, { message: value as string });
      }
      console.log(result.errors);
    }
  });

  return <FormProvider {...methods}><form onSubmit={onSubmit}>{children}</form></FormProvider>;
}
