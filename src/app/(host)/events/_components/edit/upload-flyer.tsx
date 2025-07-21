'use client';

import { UploadButton } from '@/components/upload-button';
import { Controller, useFormContext } from 'react-hook-form';
import { FormData } from '../../_types/form-data';
import { getImageUrl } from '@/lib/images';
import { FastAverageColor } from 'fast-average-color';
import { Button } from '@/components/ui/button';
import { generateFlyerImage } from '../../_actions/submit-event';
import { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { useMobile } from '@/components/hooks/useMobile';
import {
  Dialog,
  DialogFooter,
  DialogTitle,
  DialogHeader,
  DialogContent,
} from '@/components/ui/dialog';

export const UploadFlyer = () => {
  const form = useFormContext<FormData>();
  const [showMissingFieldsDialog, setShowMissingFieldsDialog] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);

  const isMobile = useMobile();

  const [showOverlay, setShowOverlay] = useState(
    form.getValues('flyerImageId') && form.getValues('flyerImageId').length > 0
      ? false
      : true
  );

  useEffect(() => {
    if (isMobile) {
      setShowOverlay(true);
    }
  }, [isMobile]);

  const onImageUploaded = (imageId: string) => {
    form.setValue('flyerImageId', imageId);
    getDominantColor().then((color) => {
      form.setValue('primaryColor', color || '#000000');
    });
  };

  const [isUploading, setIsUploading] = useState(false);

  async function getDominantColor(): Promise<string | undefined> {
    const flyerImageId = form.getValues('flyerImageId');
    if (!flyerImageId) return undefined;

    return new Promise((resolve, reject) => {
      const imageElement = document.createElement('img');
      imageElement.crossOrigin = 'anonymous';
      imageElement.onload = async () => {
        try {
          const fac = new FastAverageColor();
          const color = await fac.getColorAsync(imageElement);
          resolve(color.hex);
        } catch (err) {
          reject(err);
        }
      };
      imageElement.onerror = reject;
      imageElement.src = getImageUrl(flyerImageId);
    });
  }

  return (
    <>
      <Controller
        control={form.control}
        name='flyerImageId'
        render={({ field }) => (
          <div
            onMouseEnter={() => setShowOverlay(true)}
            onMouseLeave={() => {
              if (
                field.value &&
                field.value.length > 0 &&
                !isGenerating &&
                !isMobile
              )
                setShowOverlay(false);
            }}
            className={`h-[70vh] w-auto 3/4 bg-contain bg-no-repeat bg-center rounded-3xl ${
              field.value ? 'bg-opacity-10' : 'bg-opacity-100'
            }`}
            style={{
              backgroundImage: `url(${
                field.value ? getImageUrl(field.value) : '/create-event.jpg'
              })`,
            }}>
            <div
              className={`flex h-full flex-col items-center justify-center space-y-4 text-center`}>
              <div
                className={`flex flex-col transition-all duration-500  items-center justify-center space-y-4 p-6 bg-black rounded-3xl max-w-[90%] max-h-[90%] ${
                  showOverlay ? 'opacity-100' : 'opacity-0'
                }`}>
                {isGenerating && (
                  <div className='flex flex-col items-center gap-2 lg:gap-4'>
                    <div className='flex flex-row gap-2 w-full justify-center'>
                      <Loader2 size={24} className='animate-spin text-white' />
                      <span className='text-sm sm:text-base md:text-lg text-white'>
                        This might take a few minutes...
                      </span>
                    </div>
                  </div>
                )}
                {!isGenerating && (
                  <div className='flex flex-col items-center gap-2 lg:gap-4'>
                    <div className='flex flex-row gap-2 w-full justify-center'>
                      <UploadButton
                        className='text-sm sm:text-base md:text-lg w-full'
                        onImageUpload={onImageUploaded}
                        buttonClassName='bg-purple-200 hover:bg-purple-300 text-black'
                        onUploadingChanged={setIsUploading}
                      />
                      <Button
                        type='button'
                        onClick={async (e) => {
                          e.preventDefault();

                          setIsUploading(true);
                          setIsGenerating(true);

                          const eventName = form.getValues('eventName');
                          const eventDate =
                            form.getValues('eventDate') ?? new Date();
                          const locationName =
                            form.getValues('location')?.name ??
                            form.getValues('location')?.address ??
                            form.getValues('location')?.city ??
                            'Unspecified Location';
                          const eventDescription =
                            form.getValues('eventDescription');

                          if (
                            !eventName ||
                            eventName.length === 0 ||
                            !eventDate ||
                            !locationName ||
                            locationName.length === 0 ||
                            !eventDescription ||
                            eventDescription.length === 0
                          ) {
                            setShowMissingFieldsDialog(true);
                            setIsGenerating(false);
                            return;
                          }

                          const newImageId = await generateFlyerImage(
                            eventName,
                            eventDate,
                            locationName,
                            eventDescription
                          );
                          if (newImageId) {
                            onImageUploaded(newImageId);
                          }

                          setIsGenerating(false);
                        }}
                        disabled={isUploading || isGenerating}
                        variant='default'
                        className='flex items-center gap-2 bg-purple-200 hover:bg-purple-300 text-black'>
                        {isUploading ? 'Generating...' : 'Generate Flyer'}
                      </Button>
                      <Dialog
                        open={showMissingFieldsDialog}
                        onOpenChange={setShowMissingFieldsDialog}>
                        <DialogContent className='max-w-xs w-full'>
                          <DialogHeader>
                            <DialogTitle className='text-base text-center'>
                              Please enter values for the event name, location,
                              date, and description prior to generating a flyer
                              image.
                            </DialogTitle>
                          </DialogHeader>
                          <DialogFooter>
                            <Button
                              type='button'
                              variant='default'
                              className='w-full'
                              onClick={() => setShowMissingFieldsDialog(false)}>
                              OK
                            </Button>
                          </DialogFooter>
                        </DialogContent>
                      </Dialog>
                    </div>
                    <p className='text-xs sm:text-sm text-muted-foreground text-center'>
                      Recommended aspect ratio: 3:4 for best results
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      />

      <Controller
        control={form.control}
        name='primaryColor'
        render={({ field }) => (
          <input type='hidden' value={field.value} onChange={field.onChange} />
        )}
      />
    </>
  );
};
