"use client"

import * as React from "react"
import { useState, useEffect } from "react"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { LineupEntry, LineupEntryType } from "@/dal/dto/event.dto"
import { UploadButton } from "@/components/upload-button"
import Image from "next/image"

export default function LineupBody({ lineupEntry, onLineupEntryUpdate }: { lineupEntry?: LineupEntry, onLineupEntryUpdate: (lineupEntry: LineupEntry) => void }) {

  const [name, setName] = useState(lineupEntry?.name ?? "");
  const [photoId, setPhotoId] = useState(lineupEntry?.photo_id);
  
  useEffect(() => {
    onLineupEntryUpdate({
      id: lineupEntry?.id ?? '', // Not ideal to generate id on client, but for now...
      name: name,
      photo_id: photoId,
      lineup_type: lineupEntry?.lineup_type ?? LineupEntryType.ARTIST,
      index: lineupEntry?.index ?? 0
    })
  }, [name, photoId, lineupEntry, onLineupEntryUpdate]);

  const handleFileSelect = (file: File) => {
    console.log("Selected file:", file);
    // TODO: Implement file upload and get a photoId
    setPhotoId("/mock/8.jpg"); 
  };

  return (
    <div className="w-full p-6">
      <div className="flex flex-col gap-6">
        <div className="flex flex-col items-center gap-4">
            {photoId ? (
                <div className="relative w-32 h-32 rounded-full overflow-hidden border-2 border-neutral-800">
                    <Image
                    src={photoId}
                    alt={name}
                    width={128}
                    height={128}
                    className="object-cover w-full h-full"
                    />
                </div>
            ) : (
                <div className="w-32 h-32 rounded-full bg-neutral-800 flex items-center justify-center">
                    <span className="text-neutral-500">No Image</span>
                </div>
            )}
            <UploadButton onFileSelect={handleFileSelect}>
                Upload Photo
            </UploadButton>
        </div>

        <div className="flex flex-col gap-2">
          <Label htmlFor="artist-name" className="text-sm font-medium">
            Artist Name
          </Label>
          <Input id="artist-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Enter artist name" />
        </div>

      </div>
    </div>
  )
} 