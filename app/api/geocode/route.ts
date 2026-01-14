import { NextRequest, NextResponse } from 'next/server';

// County mapping for California
const CA_COUNTIES = [
  'San Francisco',
  'Los Angeles',
  'San Diego',
  'Sacramento',
  'Alameda',
  'Santa Clara',
  'Orange',
  'Riverside',
  'San Bernardino',
  'Contra Costa',
  'Fresno',
  'Ventura',
  'San Mateo',
  'Kern',
  'San Joaquin',
  'Sonoma',
  'Stanislaus',
  'Monterey',
  'Tulare',
  'Santa Barbara',
  'Placer',
  'San Luis Obispo',
  'Santa Cruz',
  'Merced',
  'Marin',
  'Butte',
  'Yolo',
  'El Dorado',
  'Shasta',
  'Imperial',
  'Solano',
  'Napa',
  'Kings',
  'Madera',
  'Humboldt',
  'Nevada',
  'Sutter',
  'Mendocino',
  'Yuba',
  'Lake',
  'Tehama',
  'San Benito',
  'Tuolumne',
  'Calaveras',
  'Siskiyou',
  'Amador',
  'Lassen',
  'Del Norte',
  'Glenn',
  'Colusa',
  'Plumas',
  'Inyo',
  'Mariposa',
  'Mono',
  'Trinity',
  'Modoc',
  'Sierra',
  'Alpine'
];

// Map county names to our supported county IDs
const COUNTY_ID_MAP: Record<string, string> = {
  'san francisco': 'san-francisco',
  'los angeles': 'los-angeles',
  'san diego': 'san-diego'
};

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { address } = body;

    if (!address) {
      return NextResponse.json(
        { error: 'Address is required' },
        { status: 400 }
      );
    }

    // Try to extract county from address string first (simple pattern matching)
    const countyFromAddress = extractCountyFromAddress(address);
    if (countyFromAddress) {
      return NextResponse.json(countyFromAddress);
    }

    // Fallback: Try Nominatim with timeout
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000); // 5 second timeout

      const nominatimUrl = `https://nominatim.openstreetmap.org/search?` +
        `q=${encodeURIComponent(address)}&` +
        `format=json&` +
        `countrycodes=us&` +
        `limit=1&` +
        `addressdetails=1`;

      const response = await fetch(nominatimUrl, {
        headers: {
          'User-Agent': 'RecordingGapRadar/1.0'
        },
        signal: controller.signal
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        throw new Error('Geocoding service unavailable');
      }

      const data = await response.json();

      if (!data || data.length === 0) {
        return NextResponse.json(
          { error: 'Address not found. Please try selecting county directly.' },
          { status: 404 }
        );
      }

      const result = data[0];
      const addressData = result.address || {};

      // Extract county from address
      let county = addressData.county;
      
      if (!county) {
        return NextResponse.json(
          { error: 'Could not determine county from address. Please select county manually.' },
          { status: 400 }
        );
      }

      // Clean up county name (remove "County" suffix if present)
      county = county.replace(/\s+County$/i, '').trim();

      // Check if it's a California county
      const isCaliforniaCounty = CA_COUNTIES.some(
        c => c.toLowerCase() === county.toLowerCase()
      );

      if (!isCaliforniaCounty) {
        return NextResponse.json(
          { error: 'Address must be in California' },
          { status: 400 }
        );
      }

      // Map to our county ID (if supported)
      const countyKey = county.toLowerCase();
      const countyId = COUNTY_ID_MAP[countyKey] || null;

      return NextResponse.json({
        county: county,
        countyId: countyId,
        supported: countyId !== null,
        address: result.display_name,
        coordinates: {
          lat: parseFloat(result.lat),
          lon: parseFloat(result.lon)
        }
      });
    } catch (fetchError) {
      // If fetch fails, return helpful error
      if (fetchError instanceof Error && fetchError.name === 'AbortError') {
        return NextResponse.json(
          { 
            error: 'Geocoding service timed out. Please select county manually from the dropdown.',
            suggestion: 'Switch to "County" mode and select your county directly'
          },
          { status: 408 }
        );
      }
      throw fetchError;
    }
  } catch (error) {
    console.error('Geocoding error:', error);
    return NextResponse.json(
      { 
        error: 'Geocoding temporarily unavailable. Please select county manually.',
        suggestion: 'Switch to "County" mode to continue'
      },
      { status: 500 }
    );
  }
}

// Helper function to extract county from address string
function extractCountyFromAddress(address: string): any | null {
  const lowerAddress = address.toLowerCase();
  
  // Check for explicit county mentions in supported counties
  for (const [name, id] of Object.entries(COUNTY_ID_MAP)) {
    const variations = [
      name,
      name + ' county',
      name + ', ca',
      name + ' county, ca'
    ];
    
    for (const variation of variations) {
      if (lowerAddress.includes(variation)) {
        const displayName = name.split(' ').map(word => 
          word.charAt(0).toUpperCase() + word.slice(1)
        ).join(' ');
        
        return {
          county: displayName,
          countyId: id,
          supported: true,
          address: address,
          method: 'pattern-match'
        };
      }
    }
  }
  
  return null;
}

export async function GET(request: NextRequest) {
  // Return list of supported counties
  const supportedCounties = Object.entries(COUNTY_ID_MAP).map(([name, id]) => ({
    id,
    name: name.split(' ').map(word => 
      word.charAt(0).toUpperCase() + word.slice(1)
    ).join(' ')
  }));

  return NextResponse.json({
    counties: supportedCounties,
    allCaliforniaCounties: CA_COUNTIES
  });
}

