'use client';

import { useState } from 'react';
import { PhysicalLocation } from '@/dal/dto/physical-location.dto';
import {
  useMap,
  useMapsLibrary,
} from '@vis.gl/react-google-maps';
import { PlaceAutocomplete } from './place-autocomplete';


const LocationPicker = ({
  location,
  setLocation,
}: {
  location: PhysicalLocation | null;
  setLocation: (location: PhysicalLocation | null) => void;
}) => {
  const map = useMap();

  const placesLib = useMapsLibrary('places');

  const [text, setText] = useState(location?.name ?? location?.address ?? '');

  function getPhysicalLocationFromPlaceResult(
    result: google.maps.places.PlaceResult
  ): PhysicalLocation | null {
    const addressComponents = result?.address_components ?? [];
    const location = result?.geometry?.location;
    if (!location) return null;

    function getComponent(type: string) {
      return (
        addressComponents.find((c) => c.types.includes(type))?.long_name || ''
      );
    }

    const streetNumber = getComponent('street_number');
    const route = getComponent('route');
    const address = [streetNumber, route].filter(Boolean).join(' ');
    const city =
      getComponent('locality') ||
      getComponent('sublocality') ||
      getComponent('administrative_area_level_2');
    const state = getComponent('administrative_area_level_1');
    const zip_code = getComponent('postal_code');
    const name = result?.name || '';

    return {
      name,
      address,
      city,
      state,
      zip_code,
      coordinates: {
        latitude: location.lat(),
        longitude: location.lng(),
      },
    };
  }

  function updateFromPlace(place: google.maps.places.PlaceResult) {
    if (!placesLib || !map || !place || !place.place_id) return;

    const svc = new placesLib.PlacesService(map);
    svc.getDetails(
      {
        placeId: place.place_id,
        fields: ['address_components', 'formatted_address', 'geometry'],
      },
      (result, status) => {
        if (status === google.maps.places.PlacesServiceStatus.OK && result) {
          const newLocation = getPhysicalLocationFromPlaceResult(result);
          if (newLocation) {
            setText(place.name || place.formatted_address || '');
            setLocation(newLocation);
          }
        }
      }
    );
  }


  return (
    <div className='relative h-10'>
      <PlaceAutocomplete onPlaceSelect={updateFromPlace} text={text} />
   
    </div>
  );
};

LocationPicker.displayName = 'LocationPicker';

export { LocationPicker };
