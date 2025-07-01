'use client'

import { getImageUrl, ImageSizes } from '@/lib/images'

interface VentlyImageProps {
  id: string
  alt?: string
  size?: ImageSizes
  className?: string
  priority?: boolean
  fill?: boolean
  keepAspectRatio?: boolean
  width?: number
  height?: number
}

export function getVentlyImageUrl(id: string, size: ImageSizes) {
  return getImageUrl(id, size)
}

import React, { useState } from 'react';
import Image from 'next/image';
import { useEffect } from 'react';
import { Skeleton } from './ui/skeleton'


export function VentlyImage({
  id,
  alt,
  size = ImageSizes.MEDIUM,
  className,
  priority = false,
  fill = false,
  keepAspectRatio = true,
  width,
  height
}: VentlyImageProps) {
  const [imageUrl, setImageUrl] = useState<string | null>(null);

  useEffect(() => {
    const imageUrl = getImageUrl(id, size)
    setImageUrl(imageUrl)
  }, [id, size])

  if (!imageUrl) {
    return <Skeleton className='w-full h-auto' />
  }

  if (fill) {
    return (
      <Image
        src={imageUrl}
        alt={alt || 'Vently Image'}
        fill
        className={className}
        priority={priority}
        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
      />
    )
  }

  return (
    <Image
      src={imageUrl}
      alt={alt || 'Vently Image'}
      className={className}
      priority={priority}
      width={keepAspectRatio ? size * 0.75 : width || size}
      height={keepAspectRatio ? size : height || size}
    />
  ) 
}
