'use client'

import { ImageUpload } from "@/components/image-upload"
import { VentlyImage } from "@/components/vently-image"

export default function ProfilePhoto({photoId, setPhotoId}: {photoId?: string, setPhotoId: (photoId?: string) => void}) {
  return (
    <div className="flex flex-col items-start gap-2 min-w-0 mr-12">
    <p className="ext-sm text-neutral-400 ">Logo</p>
    <div className="flex items-end gap-4 w-full">
      <div className="relative aspect-square w-full max-w-[108px] rounded-full border bg-muted overflow-hidden flex-shrink-0 flex items-center justify-center cursor-pointer">
        {photoId && photoId !== '' && photoId !== undefined && photoId !== null && (<VentlyImage id={photoId} fill />)}
        <ImageUpload onImageUpload={(id) => setPhotoId(id)} aspectRatio={1}></ImageUpload>
      </div>
    </div>
  </div>
  )
}