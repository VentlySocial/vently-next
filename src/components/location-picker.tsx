'use client';

import { PhysicalLocation } from '@/dal/dto/physical-location.dto';
import {
  useMap,
  useMapsLibrary,
} from '@vis.gl/react-google-maps';
import { PlaceAutocomplete } from './place-autocomplete';


const LocationPicker = ({
  location,
  setLocation,
  clearLocation
}: {
  location: PhysicalLocation | null;
  setLocation: (location: PhysicalLocation | null) => void;
  clearLocation: () => void;
}) => {
  const map = useMap();

  const placesLib = useMapsLibrary('places');

  function getPhysicalLocationFromPlaceResult(
    result: google.maps.places.PlaceResult, fallback: google.maps.places.PlaceResult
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
    const address = [streetNumber, route].filter(Boolean).join(' ') || fallback.formatted_address || 'Unknown';
    const city =
      getComponent('locality') ||
      getComponent('sublocality') ||
      getComponent('administrative_area_level_2');
    const state = getComponent('administrative_area_level_1');
    const zip_code = getComponent('postal_code');
    const name = result?.name || fallback?.name || result.formatted_address || fallback.formatted_address || city || 'Unknown';


    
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
    console.log(place)
    if (!placesLib || !map || !place || !place.place_id) return;

    const svc = new placesLib.PlacesService(map);
    svc.getDetails(
      {
        placeId: place.place_id,
        fields: ['name', 'address_components', 'formatted_address', 'geometry'],
      },
      (result, status) => {
        if (status === google.maps.places.PlacesServiceStatus.OK && result) {
          const newLocation = getPhysicalLocationFromPlaceResult(result, place);
          console.log(newLocation)
          if (newLocation) {
            setLocation(newLocation);
          }
        }
      }
    );
  }


  return (
    <div className='relative h-10'>
      <PlaceAutocomplete 
        onPlaceSelect={updateFromPlace}
        text={location?.name ?? location?.address ?? ''} 
        clearLocation={clearLocation}
      />
    </div>
  );
};

LocationPicker.displayName = 'LocationPicker';

export { LocationPicker };
