// ============================================================================
// INTERFACES - ENTITY - LOCATION
// ============================================================================

export default interface Location {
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
