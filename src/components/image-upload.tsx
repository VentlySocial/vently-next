'use client'


import { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { SignedUploadRequest } from '@/lib/images'
import { ImageCropper } from './image-cropper';
import { cn } from '@/lib/utils';

interface ImageUploadProps {
  onImageUpload: (imageId: string, imageBlob: Blob) => void
  className?: string
  buttonText?: string
  aspectRatio?: number
  circleCrop?: boolean
  buttonClassName?: string
  onImagePreviewReady?: (imagePreview: string) => void
  onUploadingChanged?: (isUploading: boolean) => void
}

export function ImageUpload({ onImageUpload, className, buttonText = 'Choose File', aspectRatio = 3/4, circleCrop = false, onUploadingChanged, onImagePreviewReady, buttonClassName }: ImageUploadProps) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [isCropDialogOpen, setIsCropDialogOpen] = useState(false)
  const [imagePreview, setImagePreview] = useState<string>('');
  const [isUploading, setIsUploading] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    onUploadingChanged?.(isUploading)
  }, [isUploading, onUploadingChanged])

  useEffect(()=> {
    onImagePreviewReady?.(imagePreview)
  }, [imagePreview, onImagePreviewReady])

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

    console.log('uploadData', uploadData)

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


  const getImageBlobFromObjectUrl = (objectUrl: string) => {
    return new Promise<Blob | null>((resolve) => {
      const img = new Image();
      img.src = objectUrl;
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext('2d');
        ctx?.drawImage(img, 0, 0);
        canvas.toBlob((blob) => {
          if (!blob) return resolve(null);
          resolve(blob);
        });
      };
    });
  };

  const handleCrop = async (croppedImage: string) => {
   
    try {
      setImagePreview(croppedImage);
      setIsCropDialogOpen(false);

      const blob = await getImageBlobFromObjectUrl(croppedImage);
      if (!blob) return;
      const croppedFile = new File([blob], 'cropped-image.jpg', { type: 'image/jpeg' });
      
      
      const uploadData = await getUploadUrl(
        croppedFile.name,
        croppedFile.type,
        croppedFile.size
      );

      setIsUploading(true);
      console.log('uploadData', uploadData)
      const id = await uploadToS3(croppedFile, uploadData);
      onImageUpload(id, croppedFile);
      setIsUploading(false);

      
    } catch (error) {
      console.error('Error uploading image:', error);
      // Handle error (e.g., show error message to user)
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
        variant={buttonClassName ? 'default' : 'outline'}
        className={cn("flex items-center gap-2", buttonClassName)}
      >
        {isUploading ? 'Uploading...' : buttonText}
      </Button>

      <ImageCropper
        dialogOpen={isCropDialogOpen}
        setDialogOpen={setIsCropDialogOpen}
        selectedFile={selectedFile ? Object.assign(selectedFile, { preview: URL.createObjectURL(selectedFile) }) : null}
        aspectRatio={aspectRatio}
        circleCrop={circleCrop}
        onCropped={handleCrop}
        clearSelectedImage={()=>{setSelectedFile(null)}}
      />
    </div>
  )
}
