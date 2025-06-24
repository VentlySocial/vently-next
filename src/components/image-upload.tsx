'use client'

import { useState, useRef } from 'react'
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

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file && file.type.startsWith('image/')) {
      setSelectedFile(file)
      setIsCropDialogOpen(true)
    }
  }

  const handleCrop = async () => {
    if (!selectedFile || !cropData || !canvasRef.current) return

    setIsUploading(true)

    try {
      const canvas = canvasRef.current
      const ctx = canvas.getContext('2d')
      if (!ctx) return

      const img = new window.Image()
      
      await new Promise<void>((resolve, reject) => {
        img.onload = () => {
          canvas.width = cropData.width
          canvas.height = cropData.height

          ctx.drawImage(
            img,
            cropData.x,
            cropData.y,
            cropData.width,
            cropData.height,
            0,
            0,
            cropData.width,
            cropData.height
          )

          canvas.toBlob(async (blob) => {
            if (blob) {
              try {
                const croppedFile = new File([blob], selectedFile.name, { type: selectedFile.type })
                
                // Get signed upload URL
                const uploadData = await getUploadUrl(
                  croppedFile.name,
                  croppedFile.type,
                  croppedFile.size
                )

                // Upload to S3
                const imageId = await uploadToS3(croppedFile, uploadData)

                // Call the callback with the image ID
                onImageUpload(imageId)

                setIsCropDialogOpen(false)
                setSelectedFile(null)
                setCropData(null)
                if (fileInputRef.current) {
                  fileInputRef.current.value = ''
                }
                resolve()
              } catch (error) {
                console.error('Upload failed:', error)
                reject(error)
              }
            } else {
              reject(new Error('Failed to create blob'))
            }
          }, selectedFile.type)
        }
        img.onerror = () => reject(new Error('Failed to load image'))
        img.src = URL.createObjectURL(selectedFile)
      })
    } catch (error) {
      console.error('Crop and upload failed:', error)
      // You might want to show an error message to the user here
    } finally {
      setIsUploading(false)
    }
  }

  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!imageRef.current) return

    const rect = imageRef.current.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top

    setCropData({ x, y, width: 100, height: 100 })
  }

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cropData || !imageRef.current) return

    const rect = imageRef.current.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top

    setCropData({
      x: Math.min(cropData.x, x),
      y: Math.min(cropData.y, y),
      width: Math.abs(x - cropData.x),
      height: Math.abs(y - cropData.y)
    })
  }

  return (
    <div className={className}>
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileSelect}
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

      <Dialog open={isCropDialogOpen} onOpenChange={setIsCropDialogOpen}>
        <DialogContent className="max-w-4xl">
          <DialogHeader>
            <DialogTitle>Crop Image</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="relative border rounded-lg overflow-hidden">
              <div
                className="relative cursor-crosshair"
                onMouseDown={handleMouseDown}
                onMouseMove={handleMouseMove}
              >
                {selectedFile && (
                  <Image
                    ref={imageRef}
                    src={URL.createObjectURL(selectedFile)}
                    alt="Preview"
                    width={600}
                    height={400}
                    className="w-full h-auto"
                  />
                )}
                {cropData && (
                  <div
                    className="absolute border-2 border-blue-500 bg-blue-500 bg-opacity-20"
                    style={{
                      left: cropData.x,
                      top: cropData.y,
                      width: cropData.width,
                      height: cropData.height
                    }}
                  />
                )}
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <Button
                variant="outline"
                onClick={() => {
                  setIsCropDialogOpen(false)
                  setSelectedFile(null)
                  setCropData(null)
                  if (fileInputRef.current) {
                    fileInputRef.current.value = ''
                  }
                }}
                disabled={isUploading}
              >
                Cancel
              </Button>
              <Button onClick={handleCrop} disabled={!cropData || isUploading}>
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
