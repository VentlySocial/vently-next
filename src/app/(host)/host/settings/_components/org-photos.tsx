'use client';

import * as React from 'react';
import { VentlyImage } from '@/components/vently-image';
import { ImageUpload } from '@/components/image-upload';
import { useState } from 'react';

export default function OrgPhotos({
  photoId,
  setPhotoId,
  coverId,
  setCoverId,
  onUploadingChanged,
}: {
  photoId?: string;
  setPhotoId: (photoId?: string) => void;
  coverId?: string;
  setCoverId: (coverId?: string) => void;
  onUploadingChanged?: (isUploading: boolean) => void;
}) {

  const [profileImagePreview, setProfileImagePreview] = useState<string | undefined>(undefined)
  const [coverImagePreview, setCoverImagePreview] = useState<string | undefined>(undefined)

  return (
    <div className='flex flex-col md:flex-row gap-2'>
      <div className='w-full md:w-1/2'>
        <label className="text-sm text-neutral-400 leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">Logo</label>
        <div className="flex-1 w-full md:w-[100px] h-[100px] max-w-[100px] max-h-[100px] rounded-full relative bg-neutral-600 mb-2 mt-2 overflow-hidden">{photoId &&
          photoId !== '' &&
          photoId !== undefined &&
          photoId !== null && <VentlyImage overrideUrl={profileImagePreview} id={photoId} fill />}</div>
        <ImageUpload
          onUploadingChanged={onUploadingChanged}
          onImageUpload={(id) => { setProfileImagePreview(undefined); setPhotoId(id); }}
          circleCrop={true}
          onImagePreviewReady={(imagePreview) => setProfileImagePreview(imagePreview)}
          aspectRatio={1}></ImageUpload>
      </div>
      <div className='w-full md:w-1/2 gap-2'>
      <label className="text-sm text-neutral-400 leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">Banner</label>
        <div className="max-w-[500px] h-[100px] rounded-lg relative bg-neutral-600 mb-2 mt- overflow-hidden"> {coverId &&
          coverId !== '' &&
          coverId !== undefined &&
          coverId !== null && <VentlyImage overrideUrl={coverImagePreview} id={coverId} fill />}</div>
        <div className='items-center justify-center w-full'>
          <ImageUpload
            onUploadingChanged={onUploadingChanged}
            onImageUpload={(id) => { setCoverImagePreview(undefined); setCoverId(id); }}
            onImagePreviewReady={(imagePreview) => setCoverImagePreview(imagePreview)}
            aspectRatio={5 / 1}></ImageUpload>
        </div>
      </div>
    </div>
  );
}
