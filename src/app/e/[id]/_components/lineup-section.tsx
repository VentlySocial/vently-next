"use client";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { LineupEntry } from "@/dal/dto/event.dto";
import { useState } from "react";

const artists = [
  {
    name: "Elderbrook",
    initials: "E",
    image: "https://www.figma.com/file/4G4UrTfNeVRfwA2Hs7rmNE/image/cbe77024eb8c1860d6b77634e22499fd2926204e/download?fuid=1518310151979304488",
  },
  {
    name: "Lane 8",
    initials: "L8",
    image: "https://www.figma.com/file/4G4UrTfNeVRfwA2Hs7rmNE/image/cbe77024eb8c1860d6b77634e22499fd2926204e/download?fuid=1518310151979304488",
  },
  {
    name: "Ben Böhmer",
    initials: "BB",
    image: "https://www.figma.com/file/4G4UrTfNeVRfwA2Hs7rmNE/image/cbe77024eb8c1860d6b77634e22499fd2926204e/download?fuid=1518310151979304488",
  },

];

export default function LineupSection({ lineup }: { lineup: LineupEntry[] | undefined}) {
  const [photos, setPhotos] = useState<string[]>([])
  return (
    <section className="w-full rounded-2xl border bg-card p-6 text-card-foreground">
      <div className="container mx-auto flex flex-col gap-6 px-0">
        <div className="flex flex-col gap-4">
          <h2 className="text-2xl font-semibold leading-8 text-foreground">
            Lineup
          </h2>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-x-3 gap-y-6">
          {lineup?.map((artist) => (
            <div key={artist.name} className="flex flex-col items-center gap-4">
              <Avatar className="h-32 w-32 border border-muted">
                <AvatarImage src={photos.find((photo) => photo === artist.photo_id)} alt={artist.name} />
                <AvatarFallback>{artist.name.charAt(0)}</AvatarFallback>
              </Avatar>
              <p className="text-base font-bold leading-6 text-foreground">
                {artist.name}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
