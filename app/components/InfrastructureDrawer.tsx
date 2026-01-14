import React from 'react';
import { Box, Text, Heading, Card, Button, Flex } from '@endpoint/blockparty';
import { X, MapPin, ExternalLink, Info } from 'lucide-react';

interface InfrastructureDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  category: string | null;
  data: any;
  layerConfig: any;
  score: number;
}

export function InfrastructureDrawer({ 
  isOpen, 
  onClose, 
  category, 
  data, 
  layerConfig, 
  score 
}: InfrastructureDrawerProps) {
  if (!isOpen || !category || !data) return null;

  const features = data.features || [];
  const featureCount = features.length;

  const getFeatureDetails = (feature: any) => {
    const props = feature.properties || {};
    
    switch (category) {
      case 'Railway Access':
        return {
          title: props.railsubdivision || 'Railway Line',
          details: [
            { label: 'Owner', value: props.railowner },
            { label: 'Owner Code', value: props.railownercode },
            { label: 'Usage Code', value: props.railusage },
            { label: 'Subdivision', value: props.railsubdivision },
            { label: 'Length', value: props.lengthkm ? `${props.lengthkm.toFixed(2)} km` : null }
          ].filter(detail => detail.value)
        };
      case 'Water Features':
        return {
          title: `Water Feature (${props.ftype})`,
          details: [
            { label: 'Feature Type', value: props.ftype },
            { label: 'Feature Code', value: props.fcode },
            { label: 'Flow Direction', value: props.flowdir === 1 ? 'With Digitized' : props.flowdir === 0 ? 'Against Digitized' : null },
            { label: 'Length', value: props.lengthkm ? `${props.lengthkm.toFixed(3)} km` : null },
            { label: 'Reach Code', value: props.reachcode }
          ].filter(detail => detail.value)
        };
      case 'Lakes & Ponds':
        return {
          title: `Lake/Pond (${props.FTYPE})`,
          details: [
            { label: 'Feature Type', value: props.FTYPE },
            { label: 'Feature Code', value: props.FCODE },
            { label: 'Area', value: props.AREASQKM ? `${props.AREASQKM.toFixed(3)} km²` : null },
            { label: 'Reach Code', value: props.REACHCODE }
          ].filter(detail => detail.value)
        };
      case 'Mining Claims':
        return {
          title: 'Mining Claim',
          details: Object.keys(props).slice(0, 5).map(key => ({
            label: key.replace(/_/g, ' '),
            value: props[key]?.toString()
          })).filter(detail => detail.value && detail.value !== 'null')
        };
      case 'Mineral Materials':
        return {
          title: 'Materials Site',
          details: Object.keys(props).slice(0, 5).map(key => ({
            label: key.replace(/_/g, ' '),
            value: props[key]?.toString()
          })).filter(detail => detail.value && detail.value !== 'null')
        };
      case 'Oil & Gas Leases':
        return {
          title: props.BLM_PROD || 'Oil & Gas Lease',
          details: [
            { label: 'Case Number', value: props.CSE_NR },
            { label: 'Status', value: props.CSE_DISP },
            { label: 'Commodity', value: props.CMMDTY },
            { label: 'Production Status', value: props.PRDCNG },
            { label: 'Acres', value: props.RCRD_ACRS ? `${props.RCRD_ACRS.toFixed(1)} acres` : null }
          ].filter(detail => detail.value)
        };
      case 'Tribal Land':
        return {
          title: props.NAME || 'Tribal Land',
          details: [
            { label: 'Base Name', value: props.BASENAME },
            { label: 'Functional Status', value: props.FUNCSTAT },
            { label: 'AIANNHFP Code', value: props.AIANNHFP1 },
            { label: 'Land Area', value: props.AREALAND ? `${(props.AREALAND / 1000000).toFixed(1)} km²` : null },
            { label: 'Water Area', value: props.AREAWATER ? `${(props.AREAWATER / 1000000).toFixed(1)} km²` : null }
          ].filter(detail => detail.value)
        };
      case 'BIA Trust Land':
        return {
          title: props.LARNAME || 'BIA Trust Land',
          details: [
            { label: 'LAR ID', value: props.LARID },
            { label: 'Classification', value: props.CLASSIFICATION },
            { label: 'GIS Acres', value: props.GISACRES ? `${props.GISACRES.toFixed(1)} acres` : null },
            { label: 'Region', value: props.REGION }
          ].filter(detail => detail.value)
        };
      default:
        return {
          title: 'Infrastructure Feature',
          details: Object.keys(props).slice(0, 5).map(key => ({
            label: key.replace(/_/g, ' ').replace(/([A-Z])/g, ' $1').trim(),
            value: props[key]?.toString() || 'Unknown'
          }))
        };
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 70) return 'green';
    if (score >= 40) return 'orange';
    return 'grey';
  };

  return (
    <>
      {/* Backdrop */}
      <Box
        position="fixed"
        top="0"
        left="0"
        width="100vw"
        height="100vh"
        bg="rgba(0, 0, 0, 0.5)"
        zIndex={40}
        onClick={onClose}
        style={{
          opacity: isOpen ? 1 : 0,
          visibility: isOpen ? 'visible' : 'hidden',
          transition: 'opacity 0.3s ease-in-out, visibility 0.3s ease-in-out'
        }}
      />

      {/* Drawer */}
      <Box
        position="fixed"
        top="0"
        right="0"
        height="100vh"
        width={["100vw", "100vw", "500px"]}
        bg="white"
        zIndex={50}
        boxShadow="shadowLarge"
        overflowY="auto"
        style={{
          transform: isOpen ? 'translateX(0)' : 'translateX(100%)',
          transition: 'transform 0.3s ease-in-out'
        }}
      >
        {/* Header */}
        <Box
          p="space60"
          borderBottom="1px solid"
          borderColor="grey200"
          position="sticky"
          top="0"
          bg="white"
          zIndex={10}
        >
          <Flex alignItems="center" justifyContent="space-between">
            <Heading as="h3" size="fontSize40" color="grey900">
              {category}
            </Heading>
            <Button
              variant="primary"
              size="small"
              onClick={onClose}
              aria-label="Close drawer"
            >
              <X size={20} />
            </Button>
          </Flex>
        </Box>

        {/* Content */}
        <Box p="space60">
          {/* Score Card */}
          <Card p="space40" mb="space40" variant="outline">
            <Flex alignItems="center" justifyContent="space-between" mb="space20">
              <Text size="fontSize20" color="grey700" fontWeight="semi">
                Infrastructure Score
              </Text>
              <Box
                px="space20"
                py="space10"
                borderRadius="radiusMedium"
                bg={`${getScoreColor(score)}50`}
                borderColor={`${getScoreColor(score)}300`}
                border="1px solid"
              >
                <Text
                  size="fontSize30"
                  fontWeight="semi"
                  color={`${getScoreColor(score)}700`}
                >
                  {score}/100
                </Text>
              </Box>
            </Flex>
            <Text size="fontSize20" color="grey600">
              {layerConfig?.description(featureCount)}
            </Text>
          </Card>

          {/* Summary Stats */}
          <Card p="space40" mb="space40" variant="outline" bg="blue50">
            <Flex alignItems="center" gap="space20" mb="space20">
              <Box color="blue600">
                <Info size={20} />
              </Box>
              <Text size="fontSize30" fontWeight="semi" color="blue700">
                Summary
              </Text>
            </Flex>
            <Box display="grid" gridTemplateColumns="repeat(2, 1fr)" gap="space20">
              <Box>
                <Text size="fontSize10" color="grey500" textTransform="uppercase">
                  Features Found{" "}
                </Text>
                <Text size="fontSize40" fontWeight="semi" color="blue700">
                  {featureCount}
                </Text>
              </Box>
              <Box>
                <Text size="fontSize10" color="grey500" textTransform="uppercase">
                  Search Radius{" "}
                </Text>
                <Text size="fontSize40" fontWeight="semi" color="blue700">
                  5km
                </Text>
              </Box>
            </Box>
          </Card>

          {/* Features List */}
          {featureCount > 0 ? (
            <Box>
              <Heading as="h4" size="fontSize30" color="grey900" mb="space30">
                Nearby Features ({featureCount})
              </Heading>
              <Box display="flex" flexDirection="column" gap="space20">
                {features.slice(0, 10).map((feature: any, index: number) => {
                  const featureDetails = getFeatureDetails(feature);
                  return (
                    <Card key={index} p="space40" variant="outline">
                      <Flex alignItems="start" gap="space20">
                        <Box color="blue600" mt="space10">
                          <MapPin size={16} />
                        </Box>
                        <Box flex="1">
                          <Text
                            size="fontSize20"
                            fontWeight="semi"
                            color="grey900"
                            mb="space10"
                          >
                            {featureDetails.title}
                          </Text>
                          <Box display="flex" flexDirection="column" gap="space10">
                            {featureDetails.details.map((detail, detailIndex) => (
                              <Flex key={detailIndex} justifyContent="space-between">
                                <Text size="fontSize10" color="grey500">
                                  {detail.label}:
                                </Text>
                                <Text size="fontSize10" color="grey700">
                                  {detail.value}
                                </Text>
                              </Flex>
                            ))}
                          </Box>
                        </Box>
                      </Flex>
                    </Card>
                  );
                })}
                {featureCount > 10 && (
                  <Card p="space20" variant="outline" bg="grey50">
                    <Text size="fontSize20" color="grey600" textAlign="center">
                      + {featureCount - 10} more features within 5km radius
                    </Text>
                  </Card>
                )}
              </Box>
            </Box>
          ) : (
            <Card p="space60" variant="outline" bg="grey50" textAlign="center">
              <Text size="fontSize20" color="grey600" mb="space20">
                No {category.toLowerCase()} found within 5km radius
              </Text>
              <Text size="fontSize10" color="grey500">
                This area appears to be clear of {category.toLowerCase()} infrastructure.
              </Text>
            </Card>
          )}

          {/* Data Source */}
          <Card p="space30" mt="space40" variant="outline" bg="grey50">
            <Flex alignItems="center" gap="space20">
              <Box color="grey600">
                <ExternalLink size={16} />
              </Box>
              <Box>
                <Text size="fontSize10" color="grey500" textTransform="uppercase">
                  Data Source
                </Text>
                <Text size="fontSize20" color="grey700">
                  {layerConfig?.name} - U.S. Government Open Data
                </Text>
              </Box>
            </Flex>
          </Card>
        </Box>
      </Box>
    </>
  );
}