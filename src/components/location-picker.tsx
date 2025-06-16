'use client';

import * as React from "react"

import { cn } from "@/lib/utils"
import { Loader } from "@googlemaps/js-api-loader";
import { useEffect, useRef, useState } from "react";
import { MapPin } from "lucide-react";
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

    useEffect(() => {    

      const loader = new Loader({
        apiKey: apiKey,
        version: "weekly",
        libraries: ["places"],
      });

      loader.importLibrary("places").then(() => {
        if (inputRef.current) {
  
          autocompleteRef.current = new google.maps.places.Autocomplete(inputRef.current, {
            types: ['establishment', "geocode"],
          });
  
          autocompleteRef.current.addListener('place_changed', () => {
            const place = autocompleteRef.current?.getPlace();
            if (place?.geometry?.location) {
              setAddress(place.formatted_address || '');
              setCoordinates({
                lat: place.geometry.location.lat(),
                lng: place.geometry.location.lng()
              });
            }
          });
  
        } else {
          console.error('Google Maps API not loaded correctly');
        }
      }).catch(error => {
        console.error('Error loading Google Maps API:', error);
      });
    }, [setAddress, setCoordinates, apiKey]);

    return (
      <div className="relative">
        <Input
          type="text"
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          ref={inputRef}
        />
      </div>
    )
  }

LocationPicker.displayName = "LocationPicker"

export { LocationPicker }
