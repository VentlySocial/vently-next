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

export function parsePhysicalLocation(address: string, coordinates: Coordinates): PhysicalLocation {
  // Naive parser: expects "name, address, city, state zip"
  // Example: "Vently HQ, 123 Main St, Springfield, IL 62704"
  const parts = address.split(',').map(part => part.trim())
  let name, street, city, state, zip_code

  if (parts.length === 4) {
    [name, street, city, state] = parts
  } else if (parts.length === 3) {
    [street, city, state] = parts
    name = undefined
  } else {
    street = address
    name = undefined
    city = state = zip_code = undefined
  }

  if (state) {
    const stateParts = state.split(' ').filter(Boolean)
    if (stateParts.length > 1) {
      state = stateParts[0]
      zip_code = stateParts.slice(1).join(' ')
    }
  }

  return {
    name,
    address: street,
    city,
    state,
    zip_code,
    coordinates: coordinates
  }
}