'use client'

import Image from "next/image"
import OrganizationSection from "./organization-section"
import LocationDetails from "./location-details"
import DateDetails from "./date-details"
import GenreBadge from "./genre-badge"
import { EventDTO } from "@/dal/dto/event.dto"
import { useEffect, useRef, useState } from "react"
import { extractColorFromImage } from "@/app/events/_actions/colors"

const MainSection = ({ event }: { event: EventDTO }) => {
    const [bgStyle, setBgStyle] = useState({})
    const imageUrl = 'https://images.dev.vently.com/680/' + event.flyer_image_id
    const imgRef = useRef<HTMLImageElement>(null)

    // Handle image load
    const handleImageLoad = async (e: React.SyntheticEvent<HTMLImageElement>) => {
        try {
            const gradient = await extractColorFromImage(imageUrl)
            setBgStyle({ background: gradient })
        } catch (error) {
            console.error('Error extracting colors:', error)
            setBgStyle({
                background: 'linear-gradient(to bottom, #1a1a1a 0%, transparent 100%)'
            })
        }
    }

    // Handle cases where image is already loaded (cached)
    useEffect(() => {
        if (imgRef.current?.complete) {
            handleImageLoad({ currentTarget: imgRef.current } as React.SyntheticEvent<HTMLImageElement>)
        }
    }, [imageUrl])

    return (
        <div className="relative rounded-3xl w-full min-h-screen p-[24px]" style={{
            ...bgStyle,
            boxShadow: 'inset 0 0 0 6px rgba(10, 10, 10, 0.6)'
        }}>
            <div className="container mx-auto p-6">
                <div className="flex flex-col md:flex-row gap-8">
                    <div className="w-full md:w-1/3 relative">
                        <div className="relative aspect-[2/3] rounded-lg overflow-hidden shadow-lg">
                            <Image
                                ref={imgRef}
                                src={imageUrl}
                                alt={event.name}
                                fill
                                sizes="(max-width: 768px) 100vw, 33vw"
                                className="object-cover"
                                priority
                                onLoad={handleImageLoad}
                                crossOrigin="anonymous"
                            />
                        </div>
                    </div>
                    <div className="flex-1 flex justify-center flex-col gap-6">
                        <OrganizationSection />
                        <h1 className="text-4xl font-extrabold text-white drop-shadow-md">
                            {event.name}
                        </h1>
                        <div className="flex flex-wrap gap-6">
                            <LocationDetails location={event.location} />
                            <DateDetails 
                                start_date={event.event_times.start_date} 
                                end_date={event.event_times.end_date} 
                            />
                        </div>
                        <GenreBadge genre={event.music_genres?.[0] || 'all'} />
                    </div>
                </div>
            </div>
        </div>
    )
}

export default MainSection