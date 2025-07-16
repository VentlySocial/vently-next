'use client';

import * as React from 'react';
import { VentlyImage } from '@/components/vently-image';
import { ImageUpload } from '@/components/image-upload';

export default function OrgPhotos({
  photoId,
  setPhotoId,
  coverId,
  setCoverId,
}: {
  photoId?: string;
  setPhotoId: (photoId?: string) => void;
  coverId?: string;
  setCoverId: (coverId?: string) => void;
}) {
  console.log(photoId, coverId);

  return (
    <div className='flex flex-col md:flex-row gap-2'>
      <div className='w-full md:w-1/2'>
        <label className="text-sm text-neutral-400 leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">Logo</label>
        <div className="flex-1 w-full md:w-[200px] h-[200px] max-w-[200px] max-h-[200px] rounded-full relative bg-neutral-600 mb-2 mt-2">{photoId &&
          photoId !== '' &&
          photoId !== undefined &&
          photoId !== null && <VentlyImage id={photoId} fill />}</div>
        <ImageUpload
          onImageUpload={(id) => setPhotoId(id)}
          aspectRatio={1}></ImageUpload>
      </div>
      <div className='w-full md:w-1/2 gap-2'>
      <label className="text-sm text-neutral-400 leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">Banner</label>
        <div className="w-[300px] h-[100px] max-w-[600px] max-h-[200px] rounded-lg relative bg-neutral-600 mb-2 mt-2"> {coverId &&
          coverId !== '' &&
          coverId !== undefined &&
          coverId !== null && <VentlyImage id={coverId} fill />}</div>
        <div className='items-center justify-center w-full'>
          <ImageUpload
            onImageUpload={(id) => setCoverId(id)}
            aspectRatio={3 / 1}></ImageUpload>
        </div>
      </div>
    </div>
  );
}
