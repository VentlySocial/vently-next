'use client';

import * as React from "react"

import { Loader } from "@googlemaps/js-api-loader";
import { useEffect, useRef, useState } from "react";
import { Input } from "@/components/ui/input";

// Add type declarations for Google Maps
declare global {
  interface Window {
    google: typeof google;
  }
}

export interface InputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
    apiKey: string;
    address: string;
    coordinates: { lat: number, lng: number } | null;
    setAddress: (address: string) => void;
    setCoordinates: (coordinates: { lat: number, lng: number } | null) => void;
  }

const LocationPicker =  ({apiKey, address, setAddress, setCoordinates}: {apiKey: string, address: string, setAddress: (address: string) => void, setCoordinates: (coordinates: { lat: number, lng: number } | null) => void}) => {

    const autocompleteRef = useRef<google.maps.places.Autocomplete | null>(null);
    const inputRef = useRef<HTMLInputElement>(null);
    const [isInitialized, setIsInitialized] = useState(false);
    const loaderRef = useRef<Loader | null>(null);

    useEffect(() => {    
      // Only initialize once
      if (isInitialized || loaderRef.current) {
        return;
      }

      loaderRef.current = new Loader({
        apiKey: apiKey,
        version: "weekly",
        libraries: ["places"],
      });

      loaderRef.current.importLibrary("places").then(() => {
        if (inputRef.current && !autocompleteRef.current) {
  
          autocompleteRef.current = new google.maps.places.Autocomplete(inputRef.current, {
            types: ['establishment', "geocode"],
          });
  
          autocompleteRef.current.addListener('place_changed', () => {
            const place = autocompleteRef.current?.getPlace();
            if (place?.geometry?.location) {
              const formattedAddress = place.formatted_address || '';
              const coords = {
                lat: place.geometry.location.lat(),
                lng: place.geometry.location.lng()
              };
              
              setAddress(formattedAddress);
              setCoordinates(coords);
            }
          });
          
          setIsInitialized(true);
  
        } else {
          console.error('Google Maps API not loaded correctly');
        }
      }).catch(error => {
        console.error('Error loading Google Maps API:', error);
      });

      // Cleanup function
      return () => {
        if (autocompleteRef.current) {
          google.maps.event.clearInstanceListeners(autocompleteRef.current);
          autocompleteRef.current = null;
        }
        setIsInitialized(false);
      };
    }, [apiKey]); // Remove setAddress and setCoordinates from dependencies

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const value = e.target.value;
      setAddress(value);
    };

    const handleInputClick = () => {
      // If there's already an address, don't clear it on click
      // This prevents the dropdown from closing when clicking on existing text
    };

    return (
      <div className="relative h-10">
        <Input
          type="text"
          className="h-10"
          value={address}
          onChange={handleInputChange}
          onClick={handleInputClick}
          ref={inputRef}
          placeholder="Enter location..."
        />
      </div>
    )
  }

LocationPicker.displayName = "LocationPicker"

export { LocationPicker }
