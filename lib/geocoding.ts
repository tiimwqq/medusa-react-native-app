export interface Address {
  firstName?: string;
  lastName?: string;
  address: string;
  city: string;
  postalCode: string; // Changed from postcode to postalCode to match form
  countryCode: string;
}

const NOMINATIM_BASE_URL = 'https://nominatim.openstreetmap.org/reverse';

export const reverseGeocode = async (latitude: number, longitude: number): Promise<Address | null> => {
  try {
    const url = `${NOMINATIM_BASE_URL}?format=jsonv2&lat=${latitude}&lon=${longitude}`;
    
    const headers = {
      'User-Agent': 'MedusaReactInfoApp/1.0',
    };

    const response = await fetch(url, { headers });
    
    if (!response.ok) {
        throw new Error(`Geocoding failed with status: ${response.status}`);
    }

    const data = await response.json();

    if (data.error) {
        console.error("Nominatim error:", data.error);
        return null;
    }

    const address = data.address || {};

    return {
      address: address.road ? `${address.road} ${address.house_number || ''}`.trim() : data.display_name,
      city: address.city || address.town || address.village || address.hamlet || '',
      postalCode: address.postcode || '',
      countryCode: address.country_code ? address.country_code.toLowerCase() : '',
    };

  } catch (error) {
    console.error('Reverse geocoding error:', error);
    return null;
  }
};
