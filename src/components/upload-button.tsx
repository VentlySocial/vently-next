'use client';
import { cn } from "@/lib/utils";
import React from "react";
import { ImageUpload } from "./image-upload";

interface UploadButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  className?: string;
  onImageUpload: (imageId: string) => void;
}

export function UploadButton({ className, onImageUpload }: UploadButtonProps) {
  return (
    <ImageUpload
      onImageUpload={onImageUpload}
      className={cn(
        "flex items-center justify-center gap-2 px-4 py-4 w-min-[76px]",
        "bg-white/20 border border-white/20 text-white",
        "hover:bg-white/10 hover:border-white/30",
        "shadow-sm rounded-lg",
        className
      )}
    >
    </ImageUpload>
  );
}
