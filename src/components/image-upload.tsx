'use client'

import { useState, useRef, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Crop } from 'lucide-react'
import Image from 'next/image'
import { SignedUploadRequest } from '@/infrastructure/aws/image-upload'

interface ImageUploadProps {
  onImageUpload: (imageId: string) => void
  className?: string
  buttonText?: string
}

export function ImageUpload({ onImageUpload, className, buttonText = 'Upload Image' }: ImageUploadProps) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [isCropDialogOpen, setIsCropDialogOpen] = useState(false)
  const [cropData, setCropData] = useState<{ x: number; y: number; width: number; height: number } | null>(null)
  const [isUploading, setIsUploading] = useState(false)
  const [isSelectingCrop, setIsSelectingCrop] = useState(false)
  const [startPoint, setStartPoint] = useState<{x: number, y: number} | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const imageRef = useRef<HTMLImageElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)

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
    const formData = new FormData()
    
    // Add the file
    formData.append('file', file)
    
    // Add any additional fields from the signed URL response
    Object.entries(uploadData.fields || {}).forEach(([key, value]) => {
      formData.append(key, value as string)
    })

    const response = await fetch(uploadData.url, {
      method: 'POST',
      body: formData,
    })

    if (!response.ok) {
      throw new Error('Failed to upload to S3')
    }

    return uploadData.imageId
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setSelectedFile(e.target.files[0])
      setIsCropDialogOpen(true)
    }
  }

  const resetCropState = () => {
    setCropData(null)
    setIsSelectingCrop(false)
    setStartPoint(null)
    setSelectedFile(null)
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const handleCrop = async () => {
    if (!selectedFile || !cropData || !canvasRef.current) return

    setIsUploading(true)

    try {
      const canvas = canvasRef.current
      const ctx = canvas.getContext('2d')
      if (!ctx) return

      const image = new window.Image()
      
      await new Promise<void>((resolve, reject) => {
        image.onload = () => {
          // Set canvas size to match the crop area
          canvas.width = cropData.width
          canvas.height = cropData.height
          
          // Draw the cropped image
          ctx.drawImage(
            image,
            cropData.x,
            cropData.y,
            cropData.width,
            cropData.height,
            0,
            0,
            cropData.width,
            cropData.height
          )
          resolve()
        }
        image.onerror = () => reject(new Error('Failed to load image'))
        image.src = URL.createObjectURL(selectedFile)
      })

      // Convert canvas to blob
      const blob = await new Promise<Blob | null>((resolve) => {
        canvas.toBlob((blob) => resolve(blob), selectedFile.type, 0.9)
      })

      if (!blob) throw new Error('Failed to create blob')

      // Save to downloads folder
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `cropped-${selectedFile.name}`
      document.body.appendChild(a)
      a.click()
      window.URL.revokeObjectURL(url)
      document.body.removeChild(a)

      // Create a new file from the blob
      const croppedFile = new File([blob], `cropped-${selectedFile.name}`, {
        type: selectedFile.type,
      })

      // Upload the cropped image
      const uploadData = await getUploadUrl(
        croppedFile.name,
        croppedFile.type,
        croppedFile.size
      )

      await uploadToS3(croppedFile, uploadData)
      onImageUpload(uploadData.imageId)

      setIsCropDialogOpen(false)
      resetCropState()
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
    } catch (error) {
      console.error('Error cropping image:', error)
    } finally {
      setIsUploading(false)
    }
  }

  // Set initial crop area when image loads or changes
  useEffect(() => {
    if (selectedFile && imageRef.current) {
      const updateCropSize = () => {
        const rect = imageRef.current?.getBoundingClientRect();
        if (!rect) return;
        
        const imgHeight = rect.height;
        const width = (imgHeight * 3) / 4; // 3:4 aspect ratio
        
        setCropData({
          x: Math.max(0, (rect.width - width) / 2), // Center horizontally
          y: 0, // Start from top
          width,
          height: imgHeight
        });
      };

      // Initial set
      updateCropSize();
      
      // Update on window resize
      window.addEventListener('resize', updateCropSize);
      return () => window.removeEventListener('resize', updateCropSize);
    }
  }, [selectedFile]);

  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!imageRef.current) return;

    const rect = imageRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    if (!isSelectingCrop) {
      setIsSelectingCrop(true);
      setStartPoint({ x, y });
    } else {
      setIsSelectingCrop(false);
      setStartPoint(null);
    }
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isSelectingCrop || !startPoint || !imageRef.current || !cropData) return

    const rect = imageRef.current.getBoundingClientRect()
    const x = e.clientX - rect.left
    
    // Maintain 3:4 aspect ratio with fixed height
    const fixedHeight = rect.height
    const fixedWidth = (fixedHeight * 3) / 4
    
    // Calculate new X position based on mouse movement
    let newX = x - (fixedWidth / 2) // Center the crop area on the cursor
    
    // Ensure crop area stays within image bounds horizontally
    if (newX < 0) newX = 0
    if (newX + fixedWidth > rect.width) newX = rect.width - fixedWidth

    setCropData({
      x: newX,
      y: 0, // Always lock to top
      width: fixedWidth,
      height: fixedHeight // Always lock to full height
    })
  }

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
        onClick={() => fileInputRef.current?.click()}
        variant="outline"
        className="flex items-center gap-2"
      >
        <Crop className="h-4 w-4" />
        {buttonText}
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
        <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Crop Image</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="relative border rounded-lg overflow-hidden">
              <div
                className={`relative ${isSelectingCrop ? 'cursor-none' : 'cursor-pointer'}`}
                onMouseDown={handleMouseDown}
                onMouseMove={handleMouseMove}
                title={isSelectingCrop ? 'Click to finalize crop' : 'Click to start cropping'}
              >
                {/* Image container */}
                <div className="relative z-0">
                  {selectedFile && (
                    <Image
                      ref={imageRef}
                      src={URL.createObjectURL(selectedFile)}
                      alt="Preview"
                      width={600}
                      height={400}
                      className="w-full h-auto pointer-events-none"
                    />
                  )}
                </div>
                
                {/* Overlay container */}
                {cropData && (
                  <div className="absolute inset-0 z-10 pointer-events-none select-none">
                    {/* Top overlay */}
                    <div 
                      className="absolute bg-black/50"
                      style={{
                        top: 0,
                        left: 0,
                        right: 0,
                        height: cropData.y,
                      }}
                    />
                    {/* Left overlay */}
                    <div 
                      className="absolute bg-black/50"
                      style={{
                        top: cropData.y,
                        left: 0,
                        width: cropData.x,
                        height: cropData.height,
                      }}
                    />
                    {/* Right overlay */}
                    <div 
                      className="absolute bg-black/50"
                      style={{
                        top: cropData.y,
                        left: cropData.x + cropData.width,
                        right: 0,
                        height: cropData.height,
                      }}
                    />
                    {/* Bottom overlay */}
                    <div 
                      className="absolute bg-black/50"
                      style={{
                        top: cropData.y + cropData.height,
                        left: 0,
                        right: 0,
                        bottom: 0,
                      }}
                    />
                    {/* Crop area border */}
                    <div
                      className="absolute border-2 border-white shadow-lg select-none"
                      style={{
                        left: cropData.x,
                        top: cropData.y,
                        width: cropData.width,
                        height: cropData.height,
                        cursor: 'none',
                      }}
                    />
                  </div>
                )}
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <Button
                variant="outline"
                onClick={() => {
                  setIsCropDialogOpen(false)
                  setSelectedFile(null)
                  resetCropState()
                  if (fileInputRef.current) {
                    fileInputRef.current.value = ''
                  }
                }}
                disabled={isUploading}
              >
                Cancel
              </Button>
              <Button 
                onClick={handleCrop} 
                disabled={!cropData || isUploading || isSelectingCrop}
                variant="outline"
                className="mr-2"
              >
                {isUploading ? 'Uploading...' : 'Crop & Upload'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <canvas ref={canvasRef} className="hidden" />
    </div>
  )
}
