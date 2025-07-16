"use client"

import * as React from "react"
import { VentlyImage } from "@/components/vently-image"
import { ImageUpload } from "@/components/image-upload"

export default function OrgPhotos({photoId, setPhotoId, coverId, setCoverId}: {photoId?: string, setPhotoId: (photoId?: string) => void, coverId?: string, setCoverId: (coverId?: string) => void}) {
  
  console.log(photoId, coverId)
  
    return (
    <div className="flex w-full flex-col gap-6 flex-row md:items-center md:justify-between items-center">
      {/* Logo */}
      <div className="flex flex-1 flex-col items-start gap-2 min-w-0">
        <p className="ext-sm text-neutral-400 ">Logo</p>
        <div className="flex items-end gap-4 w-full">
          <div className="relative aspect-square w-full max-w-[108px] rounded-full border bg-muted overflow-hidden flex-shrink-0 flex items-center justify-center cursor-pointer">
            {photoId && photoId !== '' && photoId !== undefined && photoId !== null && (<VentlyImage id={photoId} fill />)}
          </div>
          <ImageUpload onImageUpload={(id) => setPhotoId(id)} aspectRatio={1}></ImageUpload>
        </div>
      </div>

      {/* Banner */}
      <div className="flex flex-1 flex-col items-start gap-2 min-w-0">
        <p className="ext-sm text-neutral-400 ">Banner</p>
        <div className="relative w-full aspect-[3/1] rounded-xl border bg-muted flex items-center justify-center max-w-full md:max-w-[324px] cursor-pointer">
        {coverId && coverId !== '' && coverId !== undefined && coverId !== null && (<VentlyImage id={coverId} fill />)}
       
        </div>
        <div className="items-center justify-center w-full"><ImageUpload onImageUpload={(id) => setCoverId(id)} aspectRatio={3/1}></ImageUpload></div>
      </div>
    </div>
  )
}
