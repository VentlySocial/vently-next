"use client";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { VentlyImage } from "@/components/vently-image";
import { LineupEntry } from "@/dal/dto/event.dto";

export default function LineupSection({ lineup }: { lineup: LineupEntry[] | undefined}) {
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
              <Avatar>
                {artist.photo_id && (
                  <VentlyImage className="w-[128px] h-[128px] rounded-full" id={artist.photo_id} />
                )}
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
