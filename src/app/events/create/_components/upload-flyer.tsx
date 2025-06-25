'use client'

import { Input } from "@/components/ui/input";
import { UploadButton } from "@/components/upload-button";

export const UploadFlyer = () => (
    <div 
      className="flex h-full flex-col items-center justify-center space-y-4 text-center"
    >
      <div className="flex h-full w-full flex-col items-center justify-center space-y-4 p-6">
        <h2 className="text-3xl font-semibold text-white">Upload flyer</h2>
        <div className="flex flex-col items-center gap-2 lg:gap-4">
          
          <div>
            <UploadButton className="text-lg" onImageUpload={() => {}} />
          </div>
          <p className="text-sm text-muted-foreground">
            Recommended aspect ratio: 3:4 for best results
          </p>
        </div>
      </div>
    </div>
  );