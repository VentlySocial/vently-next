"use client"

import React, { type SyntheticEvent } from "react"

import ReactCrop, {
  centerCrop,
  makeAspectCrop,
  type Crop,
  type PixelCrop,
} from "react-image-crop"

import { AspectAvatar, AspectAvatarFallback, AspectAvatarImage } from "@/components/aspect-avatar"
import { Button } from "@/components/ui/button"
import {
  CropDialog,
  CropDialogClose,
  CropDialogContent,
  CropDialogFooter,
  CropDialogTitle,
} from "@/components/ui/crop-dialog"

import "react-image-crop/dist/ReactCrop.css"
import { CropIcon, Trash2Icon } from "lucide-react"
import { FileWithPath } from "react-dropzone"

export type FileWithPreview = FileWithPath & {
    preview: string
  }

interface ImageCropperProps {
  dialogOpen: boolean
  setDialogOpen: React.Dispatch<React.SetStateAction<boolean>>
  selectedFile: FileWithPreview | null
  clearSelectedImage?: () => void
  aspectRatio?: number
  onCropped?: (croppedImage: string) => void
  circleCrop?: boolean
}

export function ImageCropper({
  dialogOpen,
  setDialogOpen,
  selectedFile,
  clearSelectedImage,
  aspectRatio,
  onCropped,
  circleCrop
}: ImageCropperProps) {

  const imgRef = React.useRef<HTMLImageElement | null>(null)

  const [crop, setCrop] = React.useState<Crop>()
  const [croppedImageUrl, setCroppedImageUrl] = React.useState<string>("")

  function onImageLoad(e: SyntheticEvent<HTMLImageElement>) {
    if (aspectRatio) {
      const { width, height } = e.currentTarget
      setCrop(centerAspectCrop(width, height, aspectRatio))
    }
  }

  function onCropComplete(crop: PixelCrop) {
    if (imgRef.current && crop.width && crop.height) {
      const croppedImageUrl = getCroppedImg(imgRef.current, crop)
      setCroppedImageUrl(croppedImageUrl)
    }
  }

  function getCroppedImg(image: HTMLImageElement, crop: PixelCrop): string {
    const canvas = document.createElement("canvas")
    const scaleX = image.naturalWidth / image.width
    const scaleY = image.naturalHeight / image.height

    canvas.width = crop.width * scaleX
    canvas.height = crop.height * scaleY

    const ctx = canvas.getContext("2d")

    if (ctx) {
      ctx.imageSmoothingEnabled = false

      ctx.drawImage(
        image,
        crop.x * scaleX,
        crop.y * scaleY,
        crop.width * scaleX,
        crop.height * scaleY,
        0,
        0,
        crop.width * scaleX,
        crop.height * scaleY,
      )
    }

    return canvas.toDataURL("image/png", 1.0)
  }

  async function onCrop() {
    try {
      setCroppedImageUrl(croppedImageUrl)
      setDialogOpen(false)
      onCropped?.(croppedImageUrl)
    } catch (error) {
      console.error(error)
      alert("Something went wrong!")
    }
  }

  return (
    <CropDialog open={dialogOpen} onOpenChange={setDialogOpen}>
      <CropDialogContent className="p-0 gap-0 w-auto h-auto">
        <CropDialogTitle>Crop Image</CropDialogTitle>
        <div className="p-6">
          <ReactCrop
            crop={crop}
            onChange={(_, percentCrop) => setCrop(percentCrop)}
            onComplete={(c) => onCropComplete(c)}
            aspect={aspectRatio}
            circularCrop={circleCrop}
            className="w-auto"
          >
            <AspectAvatar className="rounded-none size-full">
              <AspectAvatarImage
                ref={imgRef}
                className={`size-full aspect-[${aspectRatio}] rounded-none max-h-[400px] w-auto `}
                alt="Image Cropper Shell"
                src={selectedFile?.preview}
                onLoad={onImageLoad}
              />
              <AspectAvatarFallback className="size-full min-h-[460px] rounded-none">
                Loading...
              </AspectAvatarFallback>
            </AspectAvatar>
          </ReactCrop>
        </div>
        <CropDialogFooter className="p-6 pt-0 justify-center ">
          <CropDialogClose asChild>
            <Button
              size={"sm"}
              type="reset"
              className="w-fit"
              variant={"outline"}
              onClick={() => {
                clearSelectedImage?.()
              }}
            >
              <Trash2Icon className="mr-1.5 size-4" />
              Cancel
            </Button>
          </CropDialogClose>
          <Button type="submit" size={"sm"} className="w-fit" onClick={onCrop}>
            <CropIcon className="mr-1.5 size-4" />
            Crop
          </Button>
        </CropDialogFooter>
      </CropDialogContent>
    </CropDialog>
  )
}

// Helper function to center the crop
export function centerAspectCrop(
  mediaWidth: number,
  mediaHeight: number,
  aspect: number,
): Crop {
  return centerCrop(
    makeAspectCrop(
      {
        unit: "%",
        width: 100,
        height: 100,
      },
      aspect,
      mediaWidth,
      mediaHeight,
    ),
    mediaWidth,
    mediaHeight,
  )
}