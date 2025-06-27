'use client'

import { getImageUrl, ImageSizes } from '@/lib/images'

interface VentlyImageProps {
  id: string
  alt?: string
  size?: ImageSizes
  className?: string
  priority?: boolean
  fill?: boolean
  width?: number
  height?: number
}

interface FallbackImageProps extends ImageProps {
    fallbackSrc: string | null;
}

export function getVentlyImageUrl(id: string, size: ImageSizes) {
  return getImageUrl(id, size)
}

import React, { useState } from 'react';
import Image, { ImageProps } from 'next/image';
import { useEffect } from 'react';
import { Skeleton } from './ui/skeleton'

const ImageWithFallback = (props: FallbackImageProps) => {
    const { src, fallbackSrc, alt, ...rest } = props;
    const [imgSrc, setImgSrc] = useState(src);

    return (
        <Image
            {...rest}
            alt={alt || 'Vently Image'}
            src={imgSrc}
            unoptimized={true}
            onError={() => {
              if (fallbackSrc) {
                setImgSrc(fallbackSrc);
              }
            }}
        />
    );
};

export default ImageWithFallback;

export function VentlyImage({
  id,
  alt,
  size = ImageSizes.MEDIUM,
  className,
  priority = false,
  fill = false,
  width,
  height
}: VentlyImageProps) {
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [fallbackUrl, setFallbackUrl] = useState<string | null>("/mock/1.jpg");

  useEffect(() => {
    const imageUrl = getImageUrl(id, size)
    setImageUrl(imageUrl)
    setFallbackUrl(fallbackUrl)
  }, [id, size, fallbackUrl])

  if (!imageUrl) {
    return <Skeleton className='w-full h-auto' />
  }

  if (fill) {
    return (
      <ImageWithFallback
        src={imageUrl}
        alt={alt || 'Vently Image'}
        fallbackSrc={fallbackUrl}
        fill
        className={className}
        priority={priority}
        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
      />
    )
  }

  return (
    <ImageWithFallback
      src={imageUrl}
      alt={alt || 'Vently Image'}
      fallbackSrc={fallbackUrl}
      width={width || size}
      height={height || size}
      className={className}
      priority={priority}
    />
  ) 
}
