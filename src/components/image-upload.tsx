'use client'


import { useState, useRef, useEffect, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Upload } from 'lucide-react';
import ReactCrop, { type Crop, type PixelCrop } from 'react-image-crop';
import 'react-image-crop/dist/ReactCrop.css';
import { SignedUploadRequest } from '@/lib/images'
import Image from 'next/image';

interface ImageUploadProps {
  onImageUpload: (imageId: string, imageBlob: Blob) => void
  className?: string
  buttonText?: string
  aspectRatio?: number
  onImagePreviewReady?: (imagePreview: string) => void
  onUploadingChanged?: (isUploading: boolean) => void
}

export function ImageUpload({ onImageUpload, className, buttonText = 'Choose File', aspectRatio = 3/4, onUploadingChanged, onImagePreviewReady }: ImageUploadProps) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [isCropDialogOpen, setIsCropDialogOpen] = useState(false)
  const [crop, setCrop] = useState<Crop>();
  const [completedCrop, setCompletedCrop] = useState<PixelCrop>();
  const [imagePreview, setImagePreview] = useState<string>('');
  const [isUploading, setIsUploading] = useState(false)
  const imgRef = useRef<HTMLImageElement>(null);
  const previewCanvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    onUploadingChanged?.(isUploading)
  }, [isUploading, onUploadingChanged])

  useEffect(()=> {
    onImagePreviewReady?.(imagePreview)
  })

  const getUploadUrl = async (fileName: string, contentType: string, fileSize: number) => {
    const response = await fetch('/api/images', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ fileName, contentType, fileSize }),
    })

    if (!response.ok) {
      throw new Error('Failed to get upload URL')
    }

    return response.json()
  }

  const uploadToS3 = async (file: File, uploadData: SignedUploadRequest) => {

    const response = await fetch(uploadData.url, {
      method: 'PUT',
      body: file,
      headers: {
        'Content-Type': file.type,
      },
    })

    if (!response.ok) {
      throw new Error('Failed to upload to S3')
    }

    return uploadData.imageId
  }

  const onImageLoad = useCallback((e: React.SyntheticEvent<HTMLImageElement>) => {
    const img = e.currentTarget;
    // Only set initial crop if we don't have one yet
    if (!crop && img) {
      const { width, height } = img;
      
      // Calculate crop dimensions to take full height while maintaining 3:4 aspect ratio
      const cropHeight = height;
      const cropWidth = cropHeight * aspectRatio; // Maintain 3:4 aspect ratio
      
      // Center the crop horizontally
      const x = Math.max(0, (width - cropWidth) / 2);
      
      const newCrop = {
        unit: 'px' as const,
        x,
        y: 0, // Start from top
        width: Math.min(cropWidth, width), // Ensure we don't exceed image width
        height: cropHeight,
      };
      
      setCrop(newCrop);
      setCompletedCrop(newCrop);
    }
  }, [crop, aspectRatio]); // Only recreate if crop changes

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setSelectedFile(e.target.files[0]);
      setIsCropDialogOpen(true);
      // Reset the input value to allow re-selecting the same file
      if (e.target) {
        e.target.value = '';
      }
    }
  };

  // Clean up object URLs when component unmounts or image changes
  useEffect(() => {
    return () => {
      if (imagePreview) {
        URL.revokeObjectURL(imagePreview);
      }
    };
  }, [imagePreview]);

  const handleCropComplete = async () => {
    if (!completedCrop || !imgRef.current || !previewCanvasRef.current) {
      return;
    }

    // Get the canvas with the cropped image
    const canvas = previewCanvasRef.current;
    
    // Convert canvas to blob and update the selected file
    return new Promise<void>((resolve) => {
      canvas.toBlob((blob) => {
        if (!blob) return resolve();
        
        const croppedFile = new File([blob], 'cropped-image.jpg', { type: 'image/jpeg' });
        setSelectedFile(croppedFile);
        setImagePreview(URL.createObjectURL(croppedFile));
        setIsCropDialogOpen(false);
        
        // Reset crop state
        setCrop(undefined);
        setCompletedCrop(undefined);
        resolve();
      }, 'image/jpeg', 0.92);
    });
  };

  const resetCropState = useCallback(() => {
    setCrop(undefined);
    setCompletedCrop(undefined);
  }, []);

  const handleCrop = async () => {
    if (!selectedFile) return;

    setIsUploading(true);

    try {
      await handleCropComplete();
      
      if (!selectedFile) return;
      
      const uploadData = await getUploadUrl(
        selectedFile.name,
        selectedFile.type,
        selectedFile.size
      );

      setIsUploading(true);
      setImagePreview(URL.createObjectURL(selectedFile));
      const id = await uploadToS3(selectedFile, uploadData);
      onImageUpload(id, selectedFile);
      setIsUploading(false);

      setIsCropDialogOpen(false);
      setSelectedFile(null);
      setImagePreview('');
      resetCropState();
    } catch (error) {
      console.error('Error uploading image:', error);
      // Handle error (e.g., show error message to user)
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className={className}>
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        className="hidden"
      />
      <Button
        type='button'
        onClick={(e) => {
          e.preventDefault()
          fileInputRef.current?.click()
        }}
        disabled={isUploading}
        variant="outline"
        className="flex items-center gap-2"
      >
        {isUploading ? 'Uploading...' : buttonText}
      </Button>

      <Dialog 
        open={isCropDialogOpen} 
        onOpenChange={(open) => {
          if (!open) {
            resetCropState()
          }
          setIsCropDialogOpen(open)
        }}
      >
        <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto p-0 flex flex-col">
          <DialogHeader className="px-6 pt-6 pb-4 border-b">
            <DialogTitle className="text-lg font-medium">Crop Image</DialogTitle>
          </DialogHeader>
          <div className="flex-1 flex flex-col pb-6 pt-2 pl-6 pr-6">
            <div className="relative border rounded-lg overflow-hidden max-h-[70vh] w-full">
              <div className="relative w-full h-full flex justify-center items-center ">
                {selectedFile ? (
                  <div className="relative w-full h-full flex justify-center items-center">
                    <ReactCrop
                      crop={crop}
                      onChange={(c) => setCrop(c)}
                      onComplete={(c) => setCompletedCrop(c)}
                      aspect={3/4}
                      minWidth={100}
                      minHeight={133}
                      maxHeight={600}
                      maxWidth={600}
                      className="w-full h-full"
                    >
                      <Image
                        ref={imgRef}
                        src={imagePreview || URL.createObjectURL(selectedFile)}
                        alt="Preview"

                      width={600}
                      height={800}
                sizes="(max-width: 768px) 100vw, 800px"
                        style={{
                          maxWidth: '100%',
                          maxHeight: '100%',
                          objectFit: 'contain'
                        }}
                        onLoad={onImageLoad}
                      />
                    </ReactCrop>
                    {/* Hidden canvas for the cropped result */}
                    <canvas
                      ref={previewCanvasRef}
                      style={{
                        display: 'none',
                        border: '1px solid black',
                        objectFit: 'contain',
                      }}
                    />
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center text-gray-400 w-full h-full">
                    <Upload className="w-12 h-12 mb-2" />
                    <p>Upload an image to crop</p>
                  </div>
                )}
              </div>
            </div>
            <div className="flex items-center justify-end gap-2 pt-4">
              <Button
                variant="outline"
                onClick={() => {
                  setIsCropDialogOpen(false);
                  resetCropState();
                }}
                disabled={isUploading}
              >
                Cancel
              </Button>
              <Button
                onClick={handleCrop}
                disabled={!selectedFile || isUploading}
              >
                {isUploading ? 'Uploading...' : 'Save'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <canvas ref={canvasRef} className="hidden" />
    </div>
  )
}
