// ============================================================================
// INTERFACES - ENTITY - LOCATION
// ============================================================================

export interface Coordinates {
    latitude: number;
    longitude: number;
}

export interface PhysicalLocation {
    id?: string;
    name?: string;
    address?: string;
    city?: string;
    state?: string;
    zip_code?: string;
    coordinates: Coordinates;
}
