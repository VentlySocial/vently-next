'use client';
import { cn } from "@/lib/utils";
import React from "react";
import { ImageUpload } from "./image-upload";

interface UploadButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  className?: string;
  onImageUpload: (imageId: string, imageBlob: Blob) => void;
  onUploadingChanged?: (isUploading: boolean) => void; 
  buttonClassName?: string;
}

export function UploadButton({ className, onImageUpload, onUploadingChanged, buttonClassName }: UploadButtonProps) {
  return (
    <ImageUpload
      onImageUpload={onImageUpload}
      onUploadingChanged={onUploadingChanged}
      buttonClassName={buttonClassName}
      className={cn(
        "flex items-center justify-center gap-2  w-min-[76px] shadow-sm rounded-lg",
        className
      )}
    >
    </ImageUpload>
  );
}
