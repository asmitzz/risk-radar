'use client'

import Link from 'next/link';
import { Box, Heading, Text, Card, Grid, BlockPartyProvider } from '@endpoint/blockparty';
import { Home, FileText, ArrowRight } from 'lucide-react';
export default function HomePage() {
  return (
    <>
  <BlockPartyProvider theme="FA"> 
       
    <Box minHeight="100vh" bg="slate50">
      {/* Header */}
      <Box bg="white" borderBottom="1px solid" borderColor="slate200" py="space50" px="space40">
        <Box maxWidth="1400px" mx="auto">
          <Heading as="h1" size="fontSize60" color="slate900" mb="space20">
            Property Risk & Recording Analysis Platform
          </Heading>
          <Text size="fontSize30" color="slate600">
            Comprehensive tools for property risk assessment and recording gap analysis
          </Text>
        </Box>
      </Box>

      {/* Main Content */}
      <Box maxWidth="1200px" mx="auto" py={["space60", "space80", "space100"]} px="space40">
        <Grid
          gridTemplateColumns={["1fr", "1fr", "1fr 1fr"]}
          gap={["space50", "space60"]}
        >
          {/* Neighborhood Risk Pulse Card */}
          <Link href="/risk-pulse" style={{ textDecoration: 'none' }}>
            <Card
              p="space60"
              borderRadius="radiusLarge"
              boxShadow="0 4px 6px -1px rgba(0, 0, 0, 0.1)"
              border="1px solid"
              borderColor="slate200"
              cursor="pointer"
              transition="all 0.2s"
              _hover={{
                transform: 'translateY(-4px)',
                boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)',
                borderColor: 'blue500'
              }}
            >
              <Box
                bg="blue100"
                p="space40"
                borderRadius="radiusMedium"
                mb="space40"
                width="fit-content"
              >
                <Home size={32} color="#3b82f6" />
              </Box>

              <Heading as="h2" size="fontSize50" color="slate900" mb="space30">
                Neighborhood Risk Pulse
              </Heading>

              <Text size="fontSize30" color="slate600" mb="space40">
                AI-powered local risk index with comprehensive deed insights. Analyze property risks including infrastructure, seismic activity, environmental factors, and historical deed records.
              </Text>

              <Box display="flex" alignItems="center" gap="space20" color="blue600">
                <Text size="fontSize30" fontWeight="semi">
                  Launch Analysis
                </Text>
                <ArrowRight size={20} />
              </Box>

              <Box mt="space50" pt="space40" borderTop="1px solid" borderColor="slate200">
                <Grid gridTemplateColumns="1fr 1fr" gap="space30">
                  <Box>
                    <Text size="fontSize20" color="slate500" mb="space10">Features</Text>
                    <Text size="fontSize20" color="slate700">• Risk Scoring</Text>
                    <Text size="fontSize20" color="slate700">• Deed History</Text>
                    <Text size="fontSize20" color="slate700">• AI Analysis</Text>
                  </Box>
                  <Box>
                    <Text size="fontSize20" color="slate500" mb="space10">Data Sources</Text>
                    <Text size="fontSize20" color="slate700">• USGS</Text>
                    <Text size="fontSize20" color="slate700">• FEMA</Text>
                    <Text size="fontSize20" color="slate700">• BLM</Text>
                  </Box>
                </Grid>
              </Box>
            </Card>
          </Link>

          {/* Recording Gap Analysis Card */}
          <Link href="/recording-gap" style={{ textDecoration: 'none' }}>
            <Card
              p="space60"
              borderRadius="radiusLarge"
              boxShadow="0 4px 6px -1px rgba(0, 0, 0, 0.1)"
              border="1px solid"
              borderColor="slate200"
              cursor="pointer"
              transition="all 0.2s"
              _hover={{
                transform: 'translateY(-4px)',
                boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)',
                borderColor: 'orange500'
              }}
            >
              <Box
                bg="orange100"
                p="space40"
                borderRadius="radiusMedium"
                mb="space40"
                width="fit-content"
              >
                <FileText size={32} color="#f97316" />
              </Box>

              <Heading as="h2" size="fontSize50" color="slate900" mb="space30">
                Recording Gap Analysis
              </Heading>

              <Text size="fontSize30" color="slate600" mb="space40">
                Predict recording delays and identify potential gaps in property document filing. Get AI-powered insights into county recording timelines and potential risks.
              </Text>

              <Box display="flex" alignItems="center" gap="space20" color="orange600">
                <Text size="fontSize30" fontWeight="semi">
                  Analyze Recording
                </Text>
                <ArrowRight size={20} />
              </Box>

              <Box mt="space50" pt="space40" borderTop="1px solid" borderColor="slate200">
                <Grid gridTemplateColumns="1fr 1fr" gap="space30">
                  <Box>
                    <Text size="fontSize20" color="slate500" mb="space10">Analysis</Text>
                    <Text size="fontSize20" color="slate700">• Delay Prediction</Text>
                    <Text size="fontSize20" color="slate700">• Gap Detection</Text>
                    <Text size="fontSize20" color="slate700">• Risk Assessment</Text>
                  </Box>
                  <Box>
                    <Text size="fontSize20" color="slate500" mb="space10">Coverage</Text>
                    <Text size="fontSize20" color="slate700">• County Data</Text>
                    <Text size="fontSize20" color="slate700">• Historical Trends</Text>
                    <Text size="fontSize20" color="slate700">• AI Predictions</Text>
                  </Box>
                </Grid>
              </Box>
            </Card>
          </Link>
        </Grid>

        {/* Footer Info */}
        <Box mt={["space80", "space100"]} textAlign="center">
          <Text size="fontSize20" color="slate500">
            Select a module above to begin your analysis
          </Text>
        </Box>
      </Box>
    </Box>
    </BlockPartyProvider>
    </>
  );
}
 