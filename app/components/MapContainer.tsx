import React, { useEffect, useRef } from 'react';
import { Layers } from 'lucide-react';
import { Box, Card, Text } from '@endpoint/blockparty';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Constants
const DEFAULT_COORDS = { lat: 37.7749, lon: -122.4194 };
const MAP_ZOOM = 14;
const MAP_STYLE_OPACITY = 0.8;
const MAP_FILL_OPACITY = 0.3;

// Configure default marker icon
L.Marker.prototype.options.icon = L.icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

interface MapContainerProps {
  address?: string;
  coordinates?: { lat: number; lon: number };
  infrastructureData?: {[key: string]: any};
  isLoadingInfrastructure?: {[key: string]: boolean};
}

// Helper to get property value with fallback options
const getProp = (props: any, keys: string[], fallback: string) => 
  keys.reduce((acc, key) => acc || props?.[key], null) || fallback;

// Helper to format area
const formatArea = (areasqkm?: number) => 
  areasqkm ? `${areasqkm.toFixed(2)} km²` : 'Unknown area';

// Helper to build popup HTML
const buildPopup = (title: string, fields: Array<[string, string]>) => 
  `<h4>${title}</h4>${fields.map(([label, value]) => 
    `<p><strong>${label}:</strong> ${value}</p>`).join('')}`;

// Layer configurations
type LayerConfig = {
  name: string;
  icon: string;
  color: string;
  weight: number;
  fillOpacity?: number;
  fields: Array<{label: string; keys: string[]; fallback: string; formatter?: (v: any) => string}>;
};

const LAYER_CONFIGS: Record<string, LayerConfig> = {
  railways: {
    name: "Railway Lines", icon: "🚊", color: '#ff6b35', weight: 4,
    fields: [
      {label: 'Subdivision', keys: ['railsubdivision'], fallback: 'Unknown'},
      {label: 'Owner', keys: ['railowner', 'railownercode'], fallback: 'Unknown'},
      {label: 'Usage', keys: ['railusage'], fallback: 'Unknown'}
    ]
  },
  rivers: {
    name: "Rivers & Streams", icon: "🌊", color: '#0ea5e9', weight: 3,
    fields: [
      {label: 'Name', keys: ['GNIS_NAME', 'NAME'], fallback: 'Water Feature'},
      {label: 'Type', keys: ['FTYPE', 'FEATURE_TYPE'], fallback: 'Unknown'}
    ]
  },
  lakes: {
    name: "Lakes & Ponds", icon: "🏕️", color: '#06b6d4', weight: 2, fillOpacity: 0.4,
    fields: [
      {label: 'Name', keys: ['GNIS_NAME', 'NAME'], fallback: 'Lake/Pond'},
      {label: 'Type', keys: ['FTYPE'], fallback: 'Water Body'},
      {label: 'Area', keys: ['AREASQKM'], fallback: 'Unknown area', formatter: formatArea}
    ]
  },
  mining: {
    name: "Mining Claims", icon: "⛏️", color: '#a16207', weight: 2, fillOpacity: 0.3,
    fields: [
      {label: 'Name', keys: ['CLAIM_NAME', 'NAME'], fallback: 'Mining Claim'},
      {label: 'Status', keys: ['CLAIM_STATUS', 'STATUS'], fallback: 'Unknown'},
      {label: 'Type', keys: ['CLAIM_TYPE'], fallback: 'Mining Claim'}
    ]
  },
  materials: {
    name: "Mineral Materials", icon: "🏔️", color: '#92400e', weight: 2, fillOpacity: 0.25,
    fields: [
      {label: 'Site', keys: ['SITE_NAME', 'NAME'], fallback: 'Materials Site'},
      {label: 'Material', keys: ['MATERIAL_TYPE', 'MATERIAL'], fallback: 'Material'},
      {label: 'Status', keys: ['STATUS', 'SITE_STATUS'], fallback: 'Active'}
    ]
  },
  oilgas: {
    name: "Oil & Gas Leases", icon: "⛽", color: '#451a03', weight: 2, fillOpacity: 0.35,
    fields: [
      {label: 'Lease', keys: ['LEASE_NAME', 'NAME'], fallback: 'Oil & Gas Lease'},
      {label: 'Number', keys: ['LEASE_NUMBER', 'SERIAL_NO'], fallback: 'N/A'},
      {label: 'Status', keys: ['LEASE_STATUS', 'STATUS'], fallback: 'Active'},
      {label: 'Operator', keys: ['OPERATOR', 'LESSEE'], fallback: 'Unknown'}
    ]
  },
  tribal: {
    name: "Tribal Land", icon: "🏛️", color: '#7c2d12', weight: 2, fillOpacity: 0.3,
    fields: [
      {label: 'Name', keys: ['NAMELSAD', 'NAME'], fallback: 'Tribal Land'},
      {label: 'Type', keys: ['AIANNHACE', 'CLASSFP'], fallback: 'Tribal Area'},
      {label: 'Classification', keys: ['LSAD', 'LANDTYPE'], fallback: 'Native American Area'}
    ]
  },
  biatrust: {
    name: "BIA Trust Land", icon: "🛡️", color: '#0c4a6e', weight: 2, fillOpacity: 0.4,
    fields: [
      {label: 'Name', keys: ['AIAN_NAME', 'NAME'], fallback: 'BIA Trust Land'},
      {label: 'Type', keys: ['TRUST_TYPE', 'LAND_TYPE'], fallback: 'Trust Land'},
      {label: 'Status', keys: ['STATUS', 'LAND_STATUS'], fallback: 'Active'},
      {label: 'Tribe', keys: ['TRIBE_NAME', 'TRIBAL_NAME'], fallback: 'Federal Trust'}
    ]
  }
};

const getPopupContent = (config: LayerConfig, feature: any) => {
  const fields = config.fields.map(({label, keys, fallback, formatter}) => {
    const value = getProp(feature.properties, keys, fallback);
    return [label, formatter ? formatter(value) : value] as [string, string];
  });
  return buildPopup(`${config.icon} ${config.name}`, fields);
};

export function MapContainer({
  address,
  coordinates,
  infrastructureData,
  isLoadingInfrastructure
}: MapContainerProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const leafletMapRef = useRef<L.Map | null>(null);

  const defaultLat = coordinates?.lat || DEFAULT_COORDS.lat;
  const defaultLon = coordinates?.lon || DEFAULT_COORDS.lon;

  // Generic function to add infrastructure layer to map
  const addInfrastructureLayer = (layerKey: string, data: any, map: L.Map) => {
    const config = LAYER_CONFIGS[layerKey];
    if (!config || !data?.features?.length) return;

    L.geoJSON(data, {
      style: () => ({
        color: config.color,
        weight: config.weight,
        opacity: MAP_STYLE_OPACITY,
        fillOpacity: config.fillOpacity || MAP_FILL_OPACITY
      }),
      onEachFeature: (feature, layer) => {
        layer.bindPopup(`<div style="font-family: Arial, sans-serif;">${getPopupContent(config, feature)}</div>`);
      }
    }).addTo(map);
    
    console.log(`${config.name} layer added to map successfully`);
  };

  useEffect(() => {
    if (!mapRef.current) return;

    const map = L.map(mapRef.current).setView([defaultLat, defaultLon], MAP_ZOOM);
    leafletMapRef.current = map;

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution: '© OpenStreetMap contributors'
    }).addTo(map);

    const marker = L.marker([defaultLat, defaultLon]).addTo(map);
    if (address) marker.bindPopup(`<strong>Property Location</strong><br/>${address}`);

    return () => {
      leafletMapRef.current?.remove();
      leafletMapRef.current = null;
    };
  }, [defaultLat, defaultLon, address]);

  useEffect(() => {
    leafletMapRef.current?.setView([coordinates?.lat || defaultLat, coordinates?.lon || defaultLon], MAP_ZOOM);
  }, [coordinates, defaultLat, defaultLon]);

  useEffect(() => {
    if (leafletMapRef.current && infrastructureData) {
      Object.entries(infrastructureData).forEach(([key, data]) => {
        if (data) addInfrastructureLayer(key, data, leafletMapRef.current!);
      });
    }
  }, [infrastructureData]);

  return (
    <Card overflow="hidden" height="100%" variant="shadow">
      <Box position="relative" width="100%" height="100%" minHeight="600px">
        {/* Leaflet Map Container */}
        <Box
          ref={mapRef}
          width="100%"
          height="100%"
          style={{ minHeight: '600px' }}
        />

        {/* Loading indicator */}
        {Object.values(isLoadingInfrastructure || {}).some(loading => loading) && (
          <Box
            position="absolute"
            top="space20"
            left="50%"
            transform="translateX(-50%)"
            bg="white"
            p="space20"
            borderRadius="radiusMedium"
            boxShadow="0 2px 8px rgba(0,0,0,0.1)"
          >
            <Text size="fontSize20" color="blue600">Loading infrastructure data...</Text>
          </Box>
        )}

{/* Map Layers Legend */}
        <Card position="absolute" top="space40" right="space40" overflow="hidden" variant="shadow" zIndex={1000}>
          <Box px="space30" py="space30">
            <Box display="flex" alignItems="center" gap="space20" mb="space20">
              <Layers size={14} color="blue500" />
              <Text size="fontSize20" fontWeight="semi">Map Layers</Text>
            </Box>
            
            <Box display="flex" flexDirection="column" gap="space20">
              {Object.entries(LAYER_CONFIGS).map(([key, config]) => {
                const isLine = config.weight > 3;
                const hexToRgba = (hex: string, opacity: number) => {
                  const r = parseInt(hex.slice(1, 3), 16);
                  const g = parseInt(hex.slice(3, 5), 16);
                  const b = parseInt(hex.slice(5, 7), 16);
                  return `rgba(${r}, ${g}, ${b}, ${opacity})`;
                };
                
                return (
                  <Box key={key} display="flex" alignItems="center" justifyContent="space-between" gap="space20">
                    <Box display="flex" alignItems="center" gap="space20">
                      <Box 
                        width="12px" 
                        height={isLine ? "3px" : "8px"}
                        borderRadius="radiusSmall" 
                        style={{
                          backgroundColor: isLine ? config.color : hexToRgba(config.color, config.fillOpacity || MAP_FILL_OPACITY),
                          border: isLine ? 'none' : `1px solid ${config.color}`
                        }} 
                      />
                      <Text size="fontSize20" color="grey700">{config.icon} {config.name}</Text>
                    </Box>
                    <Text size="fontSize10" color="grey500">{isLine ? 'Lines' : 'Areas'}</Text>
                  </Box>
                );
              })}
            </Box>
          </Box>
        </Card>
      </Box>
    </Card>
  );
}