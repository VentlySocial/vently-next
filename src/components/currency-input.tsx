'use client';

import { forwardRef, useState } from 'react';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

interface CurrencyInputProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'value' | 'onChange'> {
  value?: number | null;
  onChange?: (value: number | null) => void;
  currency?: string;
  locale?: string;
}

const CurrencyInput = forwardRef<HTMLInputElement, CurrencyInputProps>(
  ({ className, value, onChange, currency = 'USD', locale = 'en-US', ...props }, ref) => {
    const [displayValue, setDisplayValue] = useState(() => {
      if (value === null || value === undefined) return '';
      return formatCurrency(value, currency, locale);
    });

    function formatCurrency(amount: number, currencyCode: string, localeCode: string): string {
      return new Intl.NumberFormat(localeCode, {
        style: 'currency',
        currency: currencyCode,
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }).format(amount);
    }

    function parseCurrency(str: string): number | null {
      // Remove currency symbols, spaces, and commas
      const cleanStr = str.replace(/[^\d.-]/g, '');
      const parsed = parseFloat(cleanStr);
      return isNaN(parsed) ? null : parsed;
    }

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const inputValue = e.target.value;
      setDisplayValue(inputValue);

      // Parse the input and call onChange with the numeric value
      const numericValue = parseCurrency(inputValue);
      onChange?.(numericValue);
    };

    const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
      const numericValue = parseCurrency(displayValue);
      if (numericValue !== null) {
        setDisplayValue(formatCurrency(numericValue, currency, locale));
      } else {
        setDisplayValue('');
      }
      props.onBlur?.(e);
    };

    const handleFocus = (e: React.FocusEvent<HTMLInputElement>) => {
      // Show raw number when focused for easier editing
      const numericValue = parseCurrency(displayValue);
      if (numericValue !== null) {
        setDisplayValue(numericValue.toString());
      }
      props.onFocus?.(e);
    };

    return (
      <Input
        ref={ref}
        className={cn(className)}
        value={displayValue}
        onChange={handleChange}
        onBlur={handleBlur}
        onFocus={handleFocus}
        {...props}
      />
    );
  }
);

CurrencyInput.displayName = 'CurrencyInput';

export { CurrencyInput };
