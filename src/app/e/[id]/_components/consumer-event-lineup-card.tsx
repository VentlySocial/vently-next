import { Card, CardContent } from '@/components/ui/card';
import { LineupEntry } from '@/dal/dto/event.dto';
import { VentlyImage } from '@/components/vently-image';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';

export function ConsumerEventLineupCard({ lineup }: { lineup: LineupEntry[] }) {
  return (
    <Card className='bg-neutral-900 border-neutral-800 rounded-3xl'>
      <CardContent className='p-6'>
        <h2 className='text-2xl font-semibold text-white mb-6'>Lineup</h2>
        <div className='flex flex-col sm:flex-row gap-8 items-center'>
          {lineup.map((entry) => (
            <div
              className='flex flex-col items-center space-y-4'
              key={entry.id}>
              <Avatar className='size-32'>
                {entry.photo_id ? (
                  <VentlyImage
                    id={entry.photo_id}
                    alt={entry.name}
                    className='w-32 h-32 lg:w-40 lg:h-40 rounded-full object-cover'
                  />
                ) : (
                  <AvatarFallback>{entry.name.charAt(0)}</AvatarFallback>
                )}
              </Avatar>
              <div className='flex items-center gap-2'>
                <span className='font-bold text-white'>{entry.name}</span>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
