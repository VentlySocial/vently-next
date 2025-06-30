'use client'

import { UploadButton } from "@/components/upload-button";
import { SignedUploadRequest } from "@/lib/images";
import { useCallback, useState } from "react";

export const UploadFlyer = ({ onImageUpload, defaultImageUrl }: { onImageUpload: (uploadData: SignedUploadRequest, imageBlob: Blob) => void, defaultImageUrl: string }) => {
  const [imageUrl, setImageUrl] = useState<string>(defaultImageUrl);


  const onImageUploaded = useCallback((uploadData: SignedUploadRequest, imageBlob: Blob) => {
    setImageUrl(URL.createObjectURL(imageBlob));
    onImageUpload(uploadData, imageBlob);
  }, [onImageUpload]);

  return (
  <div 
              className={`items-center justify-center flex order-1 min-h-[60vh] w-full h-full rounded-b-2xl bg-zinc-900/80 p-6 lg:order-2 lg:w-1/2 lg:rounded-xl lg:p-12 bg-cover bg-center bg-no-repeat bg-blend-overlay`}
              style={{ backgroundImage: `url(${imageUrl})` }}
            >
  
  <div 
      className="flex h-full flex-col items-center justify-center space-y-4 text-center"
    >
      <div className="flex h-full w-full flex-col items-center justify-center space-y-4 p-6">
        <h2 className="text-3xl font-semibold text-white">Upload flyer</h2>
        <div className="flex flex-col items-center gap-2 lg:gap-4">
          
          <div>
            <UploadButton className="text-lg" onImageUpload={onImageUploaded} />
          </div>
          <p className="text-sm text-muted-foreground">
            Recommended aspect ratio: 3:4 for best results
          </p>
        </div>
      </div>
    </div>
  </div>
  );
}