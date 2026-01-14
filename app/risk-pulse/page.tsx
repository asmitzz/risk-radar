'use client'

import { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import { Box, Text, Heading, Card, Flex, BlockPartyProvider } from '@endpoint/blockparty';
import { MapPin } from 'lucide-react';
import { AppBar } from '../components/AppBar';
import { RiskGauge } from '../components/RiskGauge';
import { InfrastructureCard } from '../components/InfrastructureCard';
import { SummaryPanel } from '../components/SummaryPanel';
import { DeedTimeline } from '../components/DeedTimeline';
import { InfrastructureDrawer } from '../components/InfrastructureDrawer';

// Dynamically import MapContainer with no SSR (Leaflet requires window object)
const MapContainer = dynamic(
  () => import('../components/MapContainer').then(mod => mod.MapContainer),
  { ssr: false }
);


interface DeedEvent {
  date: string;
  type: string;
  description: string;
  amount?: string | null;
  buyer?: string | null;
  seller?: string | null;
  documentNumber?: string | null;
  transferType?: string | null;
  vesting?: string | null;
}

const mockRiskData = {
  overallScore: 62,
  summary: 'This property at 123 Main Street shows moderate to high overall risk, primarily driven by flood exposure in a FEMA-designated 100-year flood plain and elevated alert activity. The property experiences urban heat island effects with a heat risk score of 68, while wildfire and environmental concerns remain within acceptable ranges. Title and escrow professionals should note the flood zone designation requiring flood insurance and consider current weather alerts when scheduling closings or inspections.',
  timestamp: '2:45 PM, Dec 4, 2025',
  deedEvents: [
    {
      date: 'March 15, 2023',
      type: 'Sale',
      description: 'Property transferred to current owner',
      amount: '$875,000'
    },
    {
      date: 'June 8, 2019',
      type: 'Refinance',
      description: 'Mortgage refinanced at lower rate',
      amount: '$650,000'
    },
    {
      date: 'November 22, 2015',
      type: 'Purchase',
      description: 'Original purchase by previous owner',
      amount: '$720,000'
    },
    {
      date: 'April 3, 2010',
      type: 'Construction',
      description: 'New construction completed',
      amount: undefined
    }
  ]
};

export default function Home() {
  const [searchQuery, setSearchQuery] = useState('');
  const [hasSearched, setHasSearched] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedCoordinates, setSelectedCoordinates] = useState<{ lat: number, lon: number } | null>(null);
  const [selectedAddress, setSelectedAddress] = useState<string>('');
  const [deedEvents, setDeedEvents] = useState<DeedEvent[]>(mockRiskData.deedEvents);
  const [loadingDeedHistory, setLoadingDeedHistory] = useState(false);
  const [deedError, setDeedError] = useState<string | null>(null);
  const [infrastructureData, setInfrastructureData] = useState<{ [key: string]: any }>({});
  const [loadingInfrastructure, setLoadingInfrastructure] = useState<{ [key: string]: boolean }>({});
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [selectedInfrastructure, setSelectedInfrastructure] = useState<string | null>(null);
  const [aiRiskSummary, setAiRiskSummary] = useState<any>(null);
  const [loadingAiAnalysis, setLoadingAiAnalysis] = useState(false);
  const [aiAnalysisError, setAiAnalysisError] = useState<string | null>(null);

  useEffect(() => {
    if (!searchQuery || searchQuery.length < 5) return;

    const fetchDeedHistory = async () => {
      setLoadingDeedHistory(true);
      setDeedError(null);

      try {
        console.log('Fetching deed history for:', searchQuery);

        const response = await fetch(
          `/api/deed?address=${encodeURIComponent(searchQuery)}`
        );

        const data = await response.json();

        if (data.success && data.events) {
          console.log('Deed history received:', data.events);
          console.log('Property address:', data.propertyAddress);
          setDeedEvents(data.events);
          console.log("deed data from AI", data.events)
          setDeedError(null);
        } else {
          console.error('Failed to fetch deed history:', data.error);
          setDeedError(data.error || 'Failed to load deed history');
          setDeedEvents([]);
        }
      } catch (error) {
        console.error('Error fetching deed history:', error);
        setDeedError('Failed to connect to deed history service');
        setDeedEvents([]);
      } finally {
        setLoadingDeedHistory(false);
      }
    };

    fetchDeedHistory();
  }, [searchQuery]);

  const amenityLayers = {
    railways: {
      name: "Railway Access",
      url: "https://cartowfs.nationalmap.gov/arcgis/rest/services/transportation/MapServer/6",
      baseScore: 20,
      bonusPerFeature: 15,
      maxScore: 90,
      description: (count: number) => count > 0
        ? `Excellent transportation access! ${count} railway line${count > 1 ? 's' : ''} within 5km provide${count === 1 ? 's' : ''} convenient transit options and connectivity to major destinations.`
        : "Limited railway access. No major rail lines within 5km of this location."
    },
    rivers: {
      name: "Water Features",
      url: "https://hydro.nationalmap.gov/arcgis/rest/services/nhd/MapServer/6",
      baseScore: 15,
      bonusPerFeature: 12,
      maxScore: 85,
      description: (count: number) => count > 0
        ? `Beautiful water features nearby! ${count} natural water feature${count > 1 ? 's' : ''} within 5km enhance${count === 1 ? 's' : ''} the area's natural beauty and recreational opportunities.`
        : "No major water features within 5km. Limited natural water amenities in the immediate area."
    },
    lakes: {
      name: "Lakes & Ponds",
      url: "https://hydro.nationalmap.gov/arcgis/rest/services/nhd/MapServer/12",
      baseScore: 25,
      bonusPerFeature: 20,
      maxScore: 95,
      description: (count: number) => count > 0
        ? `Stunning lakefront access! ${count} lake${count > 1 ? 's' : ''} or pond${count > 1 ? 's' : ''} within 5km provide${count === 1 ? 's' : ''} excellent recreational opportunities, scenic views, and potential waterfront living.`
        : "No lakes or ponds within 5km. Limited access to still water recreational amenities."
    },
    mining: {
      name: "Mining Claims",
      url: "https://gis.blm.gov/nlsdb/rest/services/Mining_Claims/MiningClaims/MapServer/1",
      baseScore: 5,
      bonusPerFeature: 8,
      maxScore: 45,
      description: (count: number) => count > 0
        ? `${count} mining claim${count > 1 ? 's' : ''} within 5km. Important for due diligence - may indicate mineral rights, environmental considerations, or future development restrictions.`
        : "No known mining claims within 5km. Clear of active mining operations in immediate area."
    },
    materials: {
      name: "Mineral Materials",
      url: "https://gis.blm.gov/nlsdb/rest/services/HUB/BLM_Natl_MLRS_Mineral_Materials/MapServer/0",
      baseScore: 3,
      bonusPerFeature: 6,
      maxScore: 35,
      description: (count: number) => count > 0
        ? `${count} mineral materials site${count > 1 ? 's' : ''} within 5km. May involve sand, gravel, or stone extraction operations - consider potential noise, dust, and truck traffic impacts.`
        : "No mineral materials sites within 5km. Area free from material extraction operations."
    },
    oilgas: {
      name: "Oil & Gas Leases",
      url: "https://gis.blm.gov/nlsdb/rest/services/HUB/BLM_Natl_MLRS_Oil_and_Gas_Leases/FeatureServer/0",
      baseScore: 2,
      bonusPerFeature: 5,
      maxScore: 30,
      description: (count: number) => count > 0
        ? `${count} oil & gas lease${count > 1 ? 's' : ''} within 5km. Important consideration for property buyers - potential for drilling operations, industrial traffic, and environmental impacts.`
        : "No oil & gas leases within 5km. Area clear of petroleum extraction activities."
    },
    tribal: {
      name: "Tribal Land",
      url: "https://tigerweb.geo.census.gov/arcgis/rest/services/TIGERweb/AIANNHA/MapServer/47",
      baseScore: 30,
      bonusPerFeature: 15,
      maxScore: 75,
      description: (count: number) => count > 0
        ? `Property within or near ${count} tribal land${count > 1 ? 's' : ''} or Native American area. Rich cultural heritage and may have unique land use considerations, development restrictions, or cultural significance.`
        : "No tribal lands within 5km. Property outside of designated Native American areas."
    },
    biatrust: {
      name: "BIA Trust Land",
      url: "https://biamaps.geoplatform.gov/server/rest/services/DivLTR/BIA_AIAN_National_LAR/FeatureServer/0",
      baseScore: 25,
      bonusPerFeature: 12,
      maxScore: 70,
      description: (count: number) => count > 0
        ? `Property within or adjacent to ${count} BIA trust/restricted land${count > 1 ? 's' : ''}. Federal trust land with special legal status - important for understanding land use restrictions, development limitations, and jurisdictional considerations.`
        : "No BIA trust or restricted lands within 5km. Property outside federal trust land areas."
    }
  };

  const fetchAmenityData = async (layerKey: string, lat: number, lon: number) => {
    const layer = amenityLayers[layerKey as keyof typeof amenityLayers];
    if (!layer) return;

    try {
      setLoadingInfrastructure(prev => ({ ...prev, [layerKey]: true }));

      const params = new URLSearchParams({
        where: "1=1",
        geometry: `${lon},${lat}`,
        geometryType: "esriGeometryPoint",
        inSR: "4326",
        distance: "5000",
        units: "esriSRUnit_Meter",
        spatialRel: "esriSpatialRelIntersects",
        outFields: "*",
        f: "geojson",
      });

      const response = await fetch(`${layer.url}/query?${params.toString()}`);
      const data = await response.json();

      console.log(`${layer.name} GeoJSON Response:`, data);
      setInfrastructureData(prev => ({ ...prev, [layerKey]: data }));
    } catch (error) {
      console.error(`Error loading ${layer.name} data:`, error);
      setInfrastructureData(prev => ({ ...prev, [layerKey]: null }));
    } finally {
      setIsLoading(false)
      setLoadingInfrastructure(prev => ({ ...prev, [layerKey]: false }));
    }
  };

  const fetchAllAmenityData = async (lat: number, lon: number) => {
    const layerKeys = Object.keys(amenityLayers);
    setIsLoading(true);
    await Promise.all(
      layerKeys.map(layerKey => fetchAmenityData(layerKey, lat, lon))
    );
    setIsLoading(false);
  };

  useEffect(() => {
    const expectedLayers = ['railways', 'rivers', 'lakes', 'mining', 'materials', 'oilgas', 'tribal', 'biatrust'];
    const loadedLayers = Object.keys(infrastructureData);
    const allLayersLoaded = expectedLayers.every(layer => loadedLayers.includes(layer));

    if (selectedAddress && allLayersLoaded && !loadingAiAnalysis && !aiRiskSummary) {
      console.log("✅ All infrastructure data loaded, generating AI analysis...");
      console.log("infrastructureData while generating riskanalysis", infrastructureData);
      generateAiRiskAnalysis(selectedAddress, infrastructureData);
    } else if (selectedAddress && loadedLayers.length > 0 && !allLayersLoaded) {
      console.log(`⏳ Waiting for all layers... Loaded: ${loadedLayers.length}/${expectedLayers.length}`, loadedLayers);
    }
  }, [infrastructureData, selectedAddress]);

  const calculateAmenityScore = (layerKey: string): number => {
    const layer = amenityLayers[layerKey as keyof typeof amenityLayers];
    const featureCount = infrastructureData[layerKey]?.features?.length || 0;

    if (featureCount === 0) return 0;

    const score = layer.baseScore + (featureCount * layer.bonusPerFeature);
    return Math.min(score, layer.maxScore);
  };

  const calculateOverallScore = (): number => {
    const layerKeys = Object.keys(amenityLayers);

    const totalScore = layerKeys.reduce((sum, key) => {
      return sum + calculateAmenityScore(key);
    }, 0);

    const averageScore = layerKeys.length > 0 ? totalScore / layerKeys.length : 50;

    return Math.round(Math.min(100, Math.max(0, averageScore)));
  };

  const handleCardClick = (category: string) => {
    const categoryMap: { [key: string]: string } = {
      'Railway Access': 'railways',
      'Water Features': 'rivers',
      'Lakes & Ponds': 'lakes',
      'Mining Claims': 'mining',
      'Mineral Materials': 'materials',
      'Oil & Gas Leases': 'oilgas',
      'Tribal Land': 'tribal',
      'BIA Trust Land': 'biatrust'
    };

    setSelectedInfrastructure(categoryMap[category]);
    setDrawerOpen(true);
  };

  const handleDrawerClose = () => {
    setDrawerOpen(false);
    setSelectedInfrastructure(null);
  };

  const handleSearch = async (query: string, coordinates?: { lat: number, lon: number }) => {
    setSearchQuery(query);

    if (query.length > 5 && coordinates) {
      setSelectedCoordinates(coordinates);
      setSelectedAddress(query);
      setHasSearched(true);

      setAiRiskSummary(null);
      setAiAnalysisError(null);

      await fetchAllAmenityData(coordinates.lat, coordinates.lon);
    }
  };

  const generateAiRiskAnalysis = async (address: string, infraData: any) => {
    setLoadingAiAnalysis(true);
    setAiAnalysisError(null);

    try {
      console.log('🤖 Generating AI risk analysis for:', address);

      const infrastructureSummary = {
        railways: { count: infraData.railways?.features?.length || 0 },
        rivers: { count: infraData.rivers?.features?.length || 0 },
        lakes: { count: infraData.lakes?.features?.length || 0 },
        mining: { count: infraData.mining?.features?.length || 0 },
        materials: { count: infraData.materials?.features?.length || 0 },
        oilgas: { count: infraData.oilgas?.features?.length || 0 },
        tribal: { count: infraData.tribal?.features?.length || 0 },
        biatrust: { count: infraData.biatrust?.features?.length || 0 }
      };

      console.log('📊 Sending infrastructure summary:', infrastructureSummary);

      const response = await fetch('/api/ai/risk-analysis', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          address,
          infrastructureData: infrastructureSummary
        }),
      });

      const result = await response.json();

      if (result.success) {
        console.log('✅ AI risk analysis received:', result.analysis);
        setAiRiskSummary(result.analysis);
        setAiAnalysisError(null);
      } else {
        console.error('❌ AI analysis failed:', result.error);
        setAiAnalysisError(result.error || 'Failed to generate AI analysis');
        setAiRiskSummary(null);
      }
    } catch (error) {
      console.error('AI analysis error:', error);
      setAiAnalysisError('Failed to connect to AI analysis service');
      setAiRiskSummary(null);
    } finally {
      setLoadingAiAnalysis(false);
    }
  };

  console.log("infrastructureData", infrastructureData);

  return (
    <BlockPartyProvider theme="FA">

      <Box minHeight="100vh" bg="grey50">
        <AppBar onSearch={handleSearch} searchQuery={searchQuery} />

        {!hasSearched && !isLoading ? (
          <Box maxWidth="1600px" mt="space60" mx="auto" px="space60" py="space200" textAlign="center">
            <Heading as="h2" mb="space40" color="grey700" size="fontSize50">
              Enter an address to view property risk analysis
            </Heading>
            <Text color="grey600" size="fontSize30">
              Search for any U.S. property to see comprehensive risk scores, data sources, and AI-generated summaries.
            </Text>
          </Box>
        ) : isLoading ? (
          <Box maxWidth="1600px" mt="space60" mx="auto" px="space60" py="space200" textAlign="center">
            <Heading as="h2" mb="space40" color="grey700" size="fontSize50">
              Loading analysis for {searchQuery}...
            </Heading>
            <Text color="grey600" size="fontSize30" mb="space60">
              Fetching railway and transportation data.
            </Text>
            <Box
              width="60px"
              height="60px"
              border="4px solid"
              borderColor="grey300"
              borderTopColor="blue500"
              borderRadius="50%"
              mx="auto"
              style={{
                animation: 'spin 1s linear infinite'
              }}
            />
            <style>{`
            @keyframes spin {
              0% { transform: rotate(0deg); }
              100% { transform: rotate(360deg); }
            }
          `}</style>
          </Box>

        ) : (
          <Box maxWidth="1600px" mx="auto" px="space60" py="space40">
            <Box display={["block", "block", "flex"]} gap="space60" alignItems="flex-start">
              <Box display="flex" flexDirection="column" gap="space60" flex="1">
                <Flex alignItems="center" gap="space20" p="space40" bg="white" borderRadius="radiusMedium" border="1px solid" borderColor="slate200">
                  <Box color="blue600">
                    <MapPin size={20} />
                  </Box>
                  <Box>
                    <Text size="fontSize20" color="slate600">Analyzing property at: </Text>
                    <Text size="fontSize30" fontWeight="semi" color="slate900">{selectedAddress || searchQuery}</Text>
                  </Box>
                </Flex>

                <Box>
                  <RiskGauge score={calculateOverallScore()} />
                </Box>

                <Box display={["block", "block", "grid"]} gridTemplateColumns={["1fr", "1fr", "repeat(2, 1fr)"]} gap="space60">
                  <InfrastructureCard
                    category="Railway Access"
                    score={calculateAmenityScore('railways')}
                    sources={["USGS National Map", "Transportation Layer"]}
                    description={amenityLayers.railways.description(infrastructureData.railways?.features?.length || 0)}
                    onClick={() => handleCardClick('Railway Access')}
                  />

                  <InfrastructureCard
                    category="Water Features"
                    score={calculateAmenityScore('rivers')}
                    sources={["USGS National Map", "Hydrography Layer"]}
                    description={amenityLayers.rivers.description(infrastructureData.rivers?.features?.length || 0)}
                    onClick={() => handleCardClick('Water Features')}
                  />

                  <InfrastructureCard
                    category="Lakes & Ponds"
                    score={calculateAmenityScore('lakes')}
                    sources={["USGS National Map", "Hydrography Layer"]}
                    description={amenityLayers.lakes.description(infrastructureData.lakes?.features?.length || 0)}
                    onClick={() => handleCardClick('Lakes & Ponds')}
                  />

                  <InfrastructureCard
                    category="Mining Claims"
                    score={calculateAmenityScore('mining')}
                    sources={["BLM NLSDB", "Mining Claims Database"]}
                    description={amenityLayers.mining.description(infrastructureData.mining?.features?.length || 0)}
                    onClick={() => handleCardClick('Mining Claims')}
                  />

                  <InfrastructureCard
                    category="Mineral Materials"
                    score={calculateAmenityScore('materials')}
                    sources={["BLM MLRS", "Mineral Materials Database"]}
                    description={amenityLayers.materials.description(infrastructureData.materials?.features?.length || 0)}
                    onClick={() => handleCardClick('Mineral Materials')}
                  />

                  <InfrastructureCard
                    category="Oil & Gas Leases"
                    score={calculateAmenityScore('oilgas')}
                    sources={["BLM MLRS", "Oil & Gas Database"]}
                    description={amenityLayers.oilgas.description(infrastructureData.oilgas?.features?.length || 0)}
                    onClick={() => handleCardClick('Oil & Gas Leases')}
                  />

                  <InfrastructureCard
                    category="Tribal Land"
                    score={calculateAmenityScore('tribal')}
                    sources={["US Census TIGER", "AIANNHA Database"]}
                    description={amenityLayers.tribal.description(infrastructureData.tribal?.features?.length || 0)}
                    onClick={() => handleCardClick('Tribal Land')}
                  />

                  <InfrastructureCard
                    category="BIA Trust Land"
                    score={calculateAmenityScore('biatrust')}
                    sources={["BIA GeoPlatform", "Trust Land Database"]}
                    description={amenityLayers.biatrust.description(infrastructureData.biatrust?.features?.length || 0)}
                    onClick={() => handleCardClick('BIA Trust Land')}
                  />
                </Box>

                {loadingAiAnalysis && (
                  <Card p="space40" variant="outline" bg="blue50" borderColor="blue300">
                    <Flex alignItems="center" gap="space20">
                      <Box
                        width="20px"
                        height="20px"
                        border="2px solid"
                        borderColor="blue300"
                        borderTopColor="blue600"
                        borderRadius="50%"
                        style={{
                          animation: 'spin 1s linear infinite'
                        }}
                      />
                      <Text color="blue700" size="fontSize20">
                        🤖 Generating AI risk analysis and recommendations...
                      </Text>
                    </Flex>
                  </Card>
                )}

                {aiAnalysisError && (
                  <Card p="space40" variant="outline" bg="orange50" borderColor="orange300">
                    <Text color="orange700" size="fontSize20">
                      ⚠️ {aiAnalysisError}
                    </Text>
                  </Card>
                )}

                {aiRiskSummary && (
                  <SummaryPanel
                    summary={aiRiskSummary.summary || aiRiskSummary.overallRisk?.description || 'AI analysis completed'}
                    timestamp={new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true }) + ', ' + new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    aiAnalysis={aiRiskSummary}
                  />
                )}

                {!loadingAiAnalysis && !aiAnalysisError && !aiRiskSummary && (
                  <SummaryPanel
                    summary={mockRiskData.summary}
                    timestamp={mockRiskData.timestamp}
                  />
                )}

                {deedError && (
                  <Card p="space40" variant="outline" bg="red50" borderColor="red300">
                    <Text color="red600" size="fontSize20">
                      ⚠️ {deedError}
                    </Text>
                  </Card>
                )}
                <DeedTimeline events={deedEvents} loading={loadingDeedHistory} />
              </Box>

              {selectedCoordinates && (
                <Box
                  flex="1"
                  position={["static", "static", "sticky"]}
                  top="80px"
                  alignSelf="flex-start"
                  maxHeight={["auto", "auto", "calc(100vh - 100px)"]}
                >
                  <MapContainer
                    address={searchQuery}
                    coordinates={selectedCoordinates}
                    infrastructureData={infrastructureData}
                    isLoadingInfrastructure={loadingInfrastructure}
                  />
                </Box>
              )}
            </Box>
          </Box>
        )}

        <InfrastructureDrawer
          isOpen={drawerOpen}
          onClose={handleDrawerClose}
          category={selectedInfrastructure ? Object.entries({
            'railways': 'Railway Access',
            'rivers': 'Water Features',
            'lakes': 'Lakes & Ponds',
            'mining': 'Mining Claims',
            'materials': 'Mineral Materials',
            'oilgas': 'Oil & Gas Leases',
            'tribal': 'Tribal Land',
            'biatrust': 'BIA Trust Land'
          }).find(([key]) => key === selectedInfrastructure)?.[1] || null : null}
          data={selectedInfrastructure ? infrastructureData[selectedInfrastructure] : null}
          layerConfig={selectedInfrastructure ? amenityLayers[selectedInfrastructure as keyof typeof amenityLayers] : null}
          score={selectedInfrastructure ? calculateAmenityScore(selectedInfrastructure) : 0}
        />
      </Box>
    </BlockPartyProvider>
  );
}
