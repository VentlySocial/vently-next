import { MapIcon } from 'lucide-react';
import { Map, Marker } from '@vis.gl/react-google-maps';

export function VentlyMap({
  props,
}: {
  props: { lat: number; long: number; visible: boolean; hideIcon?: boolean };
}) {
  const { lat, long, visible, hideIcon } = props;
  return (
    <div className={`flex gap-4 ${visible ? 'block' : 'hidden'}`}>
      {!hideIcon && (
        <div className='flex-shrink-0 flex items-start justify-center w-5 h-full pt-2'>
          <MapIcon className='h-5 w-5 text-muted-foreground' />
        </div>
      )}
      <div className='flex-1 rounded-lg overflow-hidden'>
        <Map
          defaultZoom={14}
          gestureHandling={'greedy'}
          center={{ lat: lat, lng: long }}
          mapTypeId={'roadmap'}
          mapId={'797642a52993bbc969d1eba6'}
          disableDefaultUI={true}
          style={{ height: '200px' }}>
          <Marker position={{ lat: lat, lng: long }} />
        </Map>
      </div>
    </div>
  );
}
