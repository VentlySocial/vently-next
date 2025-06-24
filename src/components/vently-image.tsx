import Image from 'next/image'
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
      width={width || size}
      height={height || size}
      className={className}
      priority={priority}
    />
  )
}
