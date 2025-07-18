'use client'

import { UploadButton } from "@/components/upload-button";
import { Controller, useFormContext } from "react-hook-form";
import { FormData } from "../../_types/form-data";
import { getImageUrl } from "@/lib/images";
import { FastAverageColor } from 'fast-average-color';

export const UploadFlyer = () => {
  const form = useFormContext<FormData>();

  const onImageUploaded = (imageId: string) => {
    form.setValue("flyerImageId", imageId);
    getDominantColor().then((color) => {
      form.setValue("primaryColor", color || "#000000");
    });
  }

  async function getDominantColor(): Promise<string | undefined> {
    const flyerImageId = form.getValues("flyerImageId")
    if (!flyerImageId) return undefined

    return new Promise((resolve, reject) => {
      const imageElement = document.createElement('img')
      imageElement.crossOrigin = 'anonymous'
      imageElement.onload = async () => {
        try {
          const fac = new FastAverageColor()
          const color = await fac.getColorAsync(imageElement)
          resolve(color.hex)
        } catch (err) {
          reject(err)
        }
      }
      imageElement.onerror = reject
      imageElement.src = getImageUrl(flyerImageId)
    })
  }

  return (<>
    <Controller
      control={form.control}
      name="flyerImageId"
      render={({ field }) => (
        <div
          className={`h-[70vh] w-auto 3/4 bg-contain bg-no-repeat bg-center rounded-3xl ${field.value ? "bg-opacity-10" : "bg-opacity-100"}`}
          style={{ backgroundImage: `url(${field.value ? getImageUrl(field.value) : "/create-event.jpg"})` }}>
          <div
            className="flex h-full flex-col items-center justify-center space-y-4 text-center"
          >
            <div className="flex flex-col items-center justify-center space-y-4 p-6 bg-black/80 rounded-3xl max-w-[90%] max-h-[90%]">
              <h2 className="text-xl sm:text-2xl md:text-3xl font-semibold text-white">Upload flyer</h2>
              <div className="flex flex-col items-center gap-2 lg:gap-4">

                <div>
                  <UploadButton className="text-sm sm:text-base md:text-lg" onImageUpload={onImageUploaded} />
                </div>
                <p className="text-xs sm:text-sm text-muted-foreground text-center">
                  Recommended aspect ratio: 3:4 for best results
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    />

    <Controller control={form.control} name="primaryColor" render={({ field }) => (
      <input type="hidden" value={field.value} onChange={field.onChange} />
    )} />

  </>

  );
}

