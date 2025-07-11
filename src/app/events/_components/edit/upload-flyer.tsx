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
    className={`items-center justify-center flex order-1 min-h-[60vh] w-full h-full rounded-b-2xl bg-zinc-900/80 p-6 lg:order-2 lg:w-1/2 lg:rounded-xl lg:p-12 bg-cover bg-center bg-no-repeat bg-blend-overlay`}
    style={{ backgroundImage: `url(${field.value ? getImageUrl(field.value) : "/create-event.jpg"})` }}>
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
  )}
/>

<Controller control={form.control} name="primaryColor" render={({ field }) => (
    <input type="hidden" value={field.value} onChange={field.onChange} />
)} />

</>

  );
}

