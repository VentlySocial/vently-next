'use client';
import { cn } from "@/lib/utils";
import React from "react";
import { ImageUpload } from "./image-upload";
import { SignedUploadRequest } from "@/lib/images";

interface UploadButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  className?: string;
  onImageUpload: (uploadData: SignedUploadRequest, imageBlob: Blob) => void;
}

export function UploadButton({ className, onImageUpload }: UploadButtonProps) {
  return (
    <ImageUpload
      onImageUpload={onImageUpload}
      className={cn(
        "flex items-center justify-center gap-2  w-min-[76px]",

  
        "shadow-sm rounded-lg",
        className
      )}
    >
    </ImageUpload>
  );
}
