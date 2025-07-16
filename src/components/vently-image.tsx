'use client'

import { getImageUrl } from '@/lib/images'

interface VentlyImageProps {
  id: string
  alt?: string
  className?: string
  priority?: boolean
  fill?: boolean
  keepAspectRatio?: boolean
  width?: number
  overrideUrl?: string
  height?: number
}

export function getVentlyImageUrl(id: string) {
  return getImageUrl(id)
}

import React, { useState } from 'react';
import Image from 'next/image';
import { useEffect } from 'react';
import { Skeleton } from './ui/skeleton'


export function VentlyImage({
  id,
  alt,
  className,
  priority = false,
  fill = false,
  keepAspectRatio = true,
  width,
  height,
  overrideUrl
}: VentlyImageProps) {
  const [imageUrl, setImageUrl] = useState<string | undefined>(undefined);

  useEffect(() => {
    if (overrideUrl) {
      setImageUrl(overrideUrl)
    } else if (id && id !== '') {
      const imageUrl = getImageUrl(id)
      setImageUrl(imageUrl)
    }
  }, [id, overrideUrl])

  if (!imageUrl) {
    return <Skeleton className='w-full h-auto' />
  }

  if (fill) {
    return (
      <Image
        src={imageUrl}
        alt={alt || 'Vently Image'}
        fill
        quality={90}
        className={className}
        priority={priority}
        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
      />
    )
  }

  return (
    <Image
      src={overrideUrl ?? imageUrl}
      alt={alt || 'Vently Image'}
      className={className}
      priority={priority}
      quality={90}
      width={width ?? (keepAspectRatio ? (height ?? 1200) * 0.75 : width || height || 1200)}
      height={height ?? (keepAspectRatio ? (width ?? 1200) * 1.33 : width || height || 1200)}
    />
  ) 
}
