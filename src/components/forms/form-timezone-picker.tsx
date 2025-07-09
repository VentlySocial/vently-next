'use client';

import * as React from 'react';
import {
    useController,
    UseControllerProps,
    FieldValues,
    useFormContext,
} from 'react-hook-form';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '../ui/select';
import { FormField } from './form-field';
import { cn } from '@/lib/utils';
import { TimezonePicker } from '../timezone-picker';

const timezones = [
    { value: 'PST', label: 'Pacific Time (PT)' },
    { value: 'MST', label: 'Mountain Time (MT)' },
    { value: 'CST', label: 'Central Time (CT)' },
    { value: 'EST', label: 'Eastern Time (ET)' },
    { value: 'AKST', label: 'Alaska Time (AKT)' },
    { value: 'HST', label: 'Hawaii Time (HT)' }
];
export function FormTimezonePicker<T extends FieldValues>(
    props: UseControllerProps<T> & {
        className?: string;
        includeLabel?: boolean;
    }
) {
    const { field, fieldState } = useController(props);
    const { control } = useFormContext();        

    return (
        <FormField
            error={fieldState.error?.message}
            label={props.includeLabel ? props.name : undefined}
            className={props.className}>
            <TimezonePicker
                {...field}
                {...control.register(props.name)}
                value={field.value}
                setValue={field.onChange}
                className={cn(
                    fieldState.error && 'border-red-500 focus-visible:border-red-500 focus-visible:ring-red-500/50',
                    props.className
                )}
                aria-invalid={fieldState.error ? 'true' : 'false'}
            />
        </FormField>
    );
}
