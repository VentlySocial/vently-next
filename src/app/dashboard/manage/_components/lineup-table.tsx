import { Pencil } from 'lucide-react';
import Image from 'next/image';

interface Artist {
  id: string;
  name: string;
  imageUrl: string;
}

const artists: Artist[] = [
  {
    id: '1',
    name: 'Elderbrook',
    imageUrl: '/lineup-mock.png',
  },
  {
    id: '2',
    name: 'Elderbrook',
    imageUrl: '/lineup-mock.png',
  },
];

function AddArtistButton() {
  return (
    <button
      type="button"
      className="flex items-center justify-center w-20 h-20 rounded-full bg-neutral-900 border border-neutral-700 hover:bg-neutral-800 transition-colors"
      aria-label="Add artist"
    >
      <span className="text-neutral-400 text-2xl font-bold">+</span>
    </button>
  );
}

function ArtistCard({ artist }: { artist: Artist }) {
  return (
    <div className="flex flex-col items-center w-20">
      <div className="relative w-20 h-20 rounded-full overflow-hidden border-2 border-neutral-800">
        <Image
          src={artist.imageUrl}
          alt={artist.name}
          width={80}
          height={80}
          className="object-cover w-full h-full"
          loading="lazy"
        />
      </div>
      <div className="flex items-center gap-1 mt-2">
        <span className="text-xs text-neutral-100 font-medium truncate max-w-[64px]">{artist.name}</span>
        <button
          type="button"
          className="p-1 rounded hover:bg-neutral-800 transition-colors"
          aria-label={`Edit ${artist.name}`}
        >
          <Pencil className="w-3 h-3 text-neutral-400" />
        </button>
      </div>
    </div>
  );
}

export function LineupTable() {
  return (
    <div className="w-full">
      <span className="block text-xs text-neutral-400 mb-3">
        Add artist lineup to feature them on the event page
      </span>
      <div className="flex flex-row gap-6">
        {artists.map((artist) => (
          <ArtistCard key={artist.id} artist={artist} />
        ))}
        <div className="flex flex-col items-center w-20">
          <AddArtistButton />
        </div>
      </div>
    </div>
  );
}

export default LineupTable;
