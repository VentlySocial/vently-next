// ============================================================================
// INTERFACES - ENTITY - LOCATION
// ============================================================================

export interface PhysicalLocation {
    name?: string;
    address?: string;
    city?: string;
    state?: string;
    zip_code?: string;
    coordinates: {
        latitude: number;
        longitude: number;
    };
}
