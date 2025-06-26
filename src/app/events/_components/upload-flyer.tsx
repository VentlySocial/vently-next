'use client';

import { useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Upload, X } from 'lucide-react';
import Image from 'next/image';

export function UploadFlyer() {
  const [preview, setPreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemove = () => {
    setPreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="flex flex-col items-center justify-center w-full h-full">
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        accept="image/*"
        className="hidden"
        id="flyer-upload"
      />
      
      {preview ? (
        <div className="relative w-full max-w-md">
          <Image
            src={preview}
            alt="Flyer preview"
            className="w-full h-auto rounded-lg shadow-lg"
          />
          <Button
            type="button"
            variant="destructive"
            size="icon"
            className="absolute -top-2 -right-2 rounded-full w-6 h-6"
            onClick={handleRemove}
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      ) : (
        <label
          htmlFor="flyer-upload"
          className="flex flex-col items-center justify-center w-full max-w-md p-8 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:bg-gray-50/10 transition-colors"
        >
          <Upload className="h-12 w-12 text-gray-400 mb-4" />
          <p className="text-center text-gray-400">
            <span className="font-medium text-primary">Click to upload</span> or drag and drop
            <br />
            <span className="text-sm">PNG, JPG, GIF (max. 10MB)</span>
          </p>
        </label>
      )}
    </div>
  );
}
