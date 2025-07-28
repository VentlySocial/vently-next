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
  const [overrideImageUrl, setOverrideImageUrl] = useState<string | undefined>(overrideUrl ?? (!id || id === '') ? '/create-event.jpg' : undefined);

  useEffect(() => {
    if (overrideUrl) {
      setImageUrl(overrideUrl)
    } else if (id && id !== '') {
      const imageUrl = getImageUrl(id)
      setImageUrl(imageUrl)
    }
    
    if ((!id || id === '') && !overrideUrl) {
      setOverrideImageUrl('/create-event.jpg')
    }
  }, [id, overrideUrl])

  if (!imageUrl && !overrideImageUrl) {
    return <Skeleton className='w-full h-auto' />
  }

  if (fill) {
    return (
      <Image
        src={overrideImageUrl ?? imageUrl ?? '/create-event.jpg'}
        alt={alt || 'Vently Image'}
        fill
        quality={90}
        className={className}
        priority={priority}
        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
        onError={() => {
          setOverrideImageUrl('/create-event.jpg')
        }}
      />
    )
  }

  return (
    <Image
      src={overrideImageUrl ?? imageUrl ?? '/create-event.jpg'}
      alt={alt || 'Vently Image'}
      className={className}
      priority={priority}
      quality={90}
      width={width ?? (keepAspectRatio ? (height ?? 1200) * 0.75 : width || height || 1200)}
      height={height ?? (keepAspectRatio ? (width ?? 1200) * 1.33 : width || height || 1200)}
      onError={() => {
        setOverrideImageUrl('/create-event.jpg')
      }}
    />
  ) 
}
