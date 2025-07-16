'use client'

import * as React from 'react'
import { AlertCircle, CheckCircle } from 'lucide-react'
import { cn } from '@/lib/utils'

interface FormFieldProps {
  children: React.ReactNode
  error?: string
  className?: string
  label?: string
  required?: boolean
  success?: boolean
}

export function FormField({ 
  children, 
  error, 
  className,
  label,
  required = false,
  success = false
}: FormFieldProps) {
  return (
    <div className={cn('space-y-2 w-full', className)}>
      {label && (
        <label className="text-sm text-neutral-400 leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </label>
      )}
      <div className="relative pt-2">
        {children}
        {error && (
          <div className="absolute right-3 top-2/3 -translate-y-1/2">
            <div className="group relative">
              <AlertCircle className="my-auto text-red-500" />
              <div className="absolute bottom-full right-0 mb-2 hidden group-hover:block z-50">
                <div className="bg-gray-900 text-white text-sm rounded px-2 py-1 whitespace-nowrap">
                  {error}
                  <div className="absolute top-full right-2 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-gray-900"></div>
                </div>
              </div>
            </div>
          </div>
        )}
        {success && (
          <div className="absolute right-3 top-1/2 -translate-y-1/2">
            <div className="group relative">
              <CheckCircle className="h-4 w-4 text-green-500" />
            </div>
          </div>
        )}
      </div>
    </div>
  )
} 