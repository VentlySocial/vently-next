import { useEffect, useRef, useState } from "react";
import { useMapsLibrary } from "@vis.gl/react-google-maps";
import { Input } from "./ui/input";

export const PlaceAutocomplete = ({ 
  onPlaceSelect,
  text,
  clearLocation
}: { 
  onPlaceSelect: (place: google.maps.places.PlaceResult) => void, 
  text: string,
  clearLocation: () => void
}) => {
    const [placeAutocomplete, setPlaceAutocomplete] =
      useState<google.maps.places.Autocomplete | null>(null);
    const inputRef = useRef<HTMLInputElement>(null);
    const places = useMapsLibrary('places');
    const [inputText, setInputText] = useState(text);
  
    useEffect(() => {
      if (!places || !inputRef.current) return;
  
      const options = {
        fields: ['geometry', 'name', 'formatted_address', 'place_id']
      };
  
      setPlaceAutocomplete(new places.Autocomplete(inputRef.current, options));
    }, [places]);
  
    useEffect(() => {
      if (!placeAutocomplete) return;
  
      placeAutocomplete.addListener('place_changed', () => {
        onPlaceSelect(placeAutocomplete.getPlace());
        setInputText(placeAutocomplete.getPlace().name || placeAutocomplete.getPlace().formatted_address || '');
      });
    }, [onPlaceSelect, placeAutocomplete]);
  
    return (
      <div className="autocomplete-container">
        <Input 
          ref={inputRef} 
          value={inputText} 
          onChange={(e) => {
            const newValue = e.target.value;
            setInputText(newValue);
            clearLocation();
          }} 
        />
      </div>
    );
  };