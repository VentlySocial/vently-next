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
    fallbackSrc: string;
}

export function getVentlyImageUrl(id: string, size: ImageSizes) {
  return getImageUrl(id, size)
}

import React, { useState } from 'react';
import Image, { ImageProps } from 'next/image';

const ImageWithFallback = (props: FallbackImageProps) => {
    const { src, fallbackSrc, alt, ...rest } = props;
    const [imgSrc, setImgSrc] = useState(src);

    return (
        <Image
            {...rest}
            alt={alt || 'Vently Image'}
            src={imgSrc}
            onError={() => {
                setImgSrc(fallbackSrc);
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
  const imageUrl = getImageUrl(id, size)
  const fallbackUrl = `/mock/${Math.floor(Math.random() * 8) + 1}.jpg`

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
