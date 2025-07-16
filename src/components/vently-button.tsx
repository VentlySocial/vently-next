'use client'

import React, { useEffect, useState } from 'react'
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface VentlyButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
  className?: string;
  triggerSave?: boolean;
  triggerSaveText?: string;
  onUnTriggerSave?: () => void;
}

function CheckmarkIcon({ className }: { className?: string }) {
  // Use a simple SVG checkmark, as Figma asset is not available in this context
  return (
    <svg
      className={className}
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M4 8.5L7 11.5L12 5.5"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function VentlyButton({
  children,
  className,
  triggerSave = false,
  triggerSaveText = 'Saved',
  onUnTriggerSave,
  ...props
}: VentlyButtonProps) {
  const [isSaved, setIsSaved] = useState(false);

  useEffect(function () {
    let timeout: NodeJS.Timeout | undefined;
    if (triggerSave) {
      setIsSaved(true);
      timeout = setTimeout(() => {
        setIsSaved(false);
        if (onUnTriggerSave) {
          onUnTriggerSave();
        }
      }, 5000);
    }
    return function cleanup() {
      if (timeout) clearTimeout(timeout);
    };
  }, [triggerSave, onUnTriggerSave]);

  return (
    <Button
      className={cn(
        "flex items-center justify-center gap-2 px-4 py-2 w-min-[76px] h-9 text-white shadow-sm rounded-lg pointer-events-auto cursor-pointer",
        isSaved
          ? "bg-gradient-to-r from-green-600 to-green-400 hover:from-green-700 hover:to-green-500"
          : "bg-gradient-to-r from-blue-700 to-purple-700 hover:from-blue-900 hover:to-purple-900",
        className
      )}
      {...props}
    >
      {isSaved ? (
        <>
          <CheckmarkIcon className="size-4" />
          {triggerSaveText}
        </>
      ) : (
        children
      )}
    </Button>
  );
}
