'use client'

import React from 'react'
import { cn } from '@/lib/utils'
import { VentlyImage } from './vently-image'
import { Sheet, SheetContent, SheetTitle, SheetDescription, SheetTrigger } from './ui/sheet'
import { ScrollArea } from './ui/scroll-area'

export interface FacepilePerson {
  id: string
  name: string
  photo?: string
}

interface FacepileProps {
  people: FacepilePerson[]
  className?: string
  imageSize?: number
  title?: string
  description?: string
}

export function Facepile({
  people,
  className,
  imageSize = 32,
  title = 'Attending',
  description,
}: FacepileProps) {
  const maxVisible = 10
  const visible = people.slice(0, maxVisible)
  const extraCount = Math.max(people.length - maxVisible, 0)

  return (
    <Sheet>
      <SheetTrigger asChild>
        <button
          type="button"
          className={cn('relative flex items-center', className)}
          aria-label="Open facepile"
        >
          <div className="flex -space-x-2 items-center">
            {visible.map((person) => (
              <div
                key={person.id}
                className="inline-block rounded-full ring-1 ring-background overflow-hidden bg-muted"
                style={{ width: imageSize, height: imageSize }}
                title={person.name}
              >
                <VentlyImage
                  id={person.photo || ''}
                  alt={person.name}
                  width={imageSize}
                  height={imageSize}
                  keepAspectRatio={false}
                  className="size-full object-cover"
                />
              </div>
            ))}
            {extraCount > 0 && (
              <div
                className="inline-flex items-center justify-center rounded-full ring-1 ring-background bg-muted text-foreground text-xs font-medium"
                style={{ width: imageSize, height: imageSize }}
              >
                +{extraCount}
              </div>
            )}
            <div className='text-sm text-foreground ml-4'>{people.length} attendees</div>
          </div>
        </button>
      </SheetTrigger>
      <SheetContent side="right" className="">
        <div className="p-4">
          <SheetTitle>{title}</SheetTitle>
          {description && (
            <SheetDescription>{description}</SheetDescription>
          )}
        </div>
        <ScrollArea className="px-4 pb-4">
          <ul className="divide-y divide-border rounded-md overflow-hidden">
            {people.map(person => (
              <li key={person.id} className="flex items-center gap-3 p-3">
                <div
                  className="rounded-full overflow-hidden bg-muted shrink-0 ring-1 ring-background"
                  style={{ width: 40, height: 40 }}
                >
                  <VentlyImage
                    id={person.photo || ''}
                    alt={person.name}
                    width={40}
                    height={40}
                    keepAspectRatio={false}
                    className="size-full object-cover"
                  />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-medium text-foreground truncate">{person.name}</p>
                </div>
              </li>
            ))}
          </ul>
        </ScrollArea>
      </SheetContent>
    </Sheet>
  )
}

export default Facepile


