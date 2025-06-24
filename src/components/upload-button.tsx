'use client';
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Input } from "./ui/input";
import React from "react";

interface UploadButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children?: React.ReactNode;
  className?: string;
  onFileSelect?: (file: File) => void;
}

export function UploadButton({ children, className, onFileSelect, ...props }: UploadButtonProps) {
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const handleButtonClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file && onFileSelect) {
      onFileSelect(file);
    }
  };

  return (
    <>
      <Input
        type="file"
        className="hidden"
        ref={fileInputRef}
        onChange={handleFileChange}
      />
      <Button
        onClick={handleButtonClick}
        className={cn(
          "flex items-center justify-center gap-2 px-4 py-4 w-min-[76px]",
          "bg-white/20 border border-white/20 text-white",
          "hover:bg-white/10 hover:border-white/30",
          "shadow-sm rounded-lg",
          className
        )}
        {...props}
      >
        {children || 'Upload'}
      </Button>
    </>
  );
}
