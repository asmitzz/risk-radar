import { Sparkles, AlertCircle, CheckCircle } from 'lucide-react';
import { useState } from 'react';
import { Box, Card, Text, Button, Flex } from '@endpoint/blockparty';

interface SummaryPanelProps {
  summary: string;
  timestamp: string;
  aiAnalysis?: any;
}

export function SummaryPanel({ summary, timestamp, aiAnalysis }: SummaryPanelProps) {
  const [copied, setCopied] = useState(false);
  
  const handleCopy = () => {
    const textToCopy = aiAnalysis 
      ? `${summary}\n\nKey Findings:\n${aiAnalysis.keyFindings?.join('\n')}\n\nRecommendations:\n${aiAnalysis.recommendations?.join('\n')}`
      : summary;
    navigator.clipboard.writeText(textToCopy);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  
  return (
    <Card p="space50" variant="shadow">
      <Box display="flex" alignItems="center" gap="space20" mb="space30">
        <Sparkles size={16} style={{ color: '#9333ea' }} />
        <Text as="h3" fontWeight="semi" size="fontSize30">
          AI Risk Summary
        </Text>
      </Box>
      
      <Text mb="space40" size="fontSize30" color="grey700">
        {summary}
      </Text>
      
      {aiAnalysis?.keyFindings && aiAnalysis.keyFindings.length > 0 && (
        <Box mb="space40">
          <Flex alignItems="center" gap="space10" mb="space20">
            <AlertCircle size={14} style={{ color: '#ea580c' }} />
            <Text fontWeight="semi" size="fontSize20" color="grey700">
              Key Findings
            </Text>
          </Flex>
          <Box as="ul" pl="space40" style={{ listStyleType: 'disc' }}>
            {aiAnalysis.keyFindings.map((finding: string, index: number) => (
              <Box as="li" key={index} mb="space10">
                <Text size="fontSize20" color="grey600">
                  {finding}
                </Text>
              </Box>
            ))}
          </Box>
        </Box>
      )}
      
      {aiAnalysis?.recommendations && aiAnalysis.recommendations.length > 0 && (
        <Box mb="space30">
          <Flex alignItems="center" gap="space10" mb="space20">
            <CheckCircle size={14} style={{ color: '#16a34a' }} />
            <Text fontWeight="semi" size="fontSize20" color="grey700">
              Recommendations
            </Text>
          </Flex>
          <Box as="ul" pl="space40" style={{ listStyleType: 'disc' }}>
            {aiAnalysis.recommendations.map((rec: string, index: number) => (
              <Box as="li" key={index} mb="space10">
                <Text size="fontSize20" color="grey600">
                  {rec}
                </Text>
              </Box>
            ))}
          </Box>
        </Box>
      )}
      
      <Box 
        display="flex"
        alignItems="center" 
        justifyContent="space-between" 
        gap="space40" 
        pt="space30" 
        borderTop="1px solid" 
        borderColor="grey200"
      >
        <Box display="flex" flexDirection="row" gap="space20" flexWrap="wrap">
          <Box
            px="space20"
            py="space05"
            bg="purple100"
            borderRadius="radiusMedium"
            border="1px solid"
            borderColor="purple200"
          >
            <Text size="fontSize10" style={{ color: '#9333ea' }}>
              {aiAnalysis ? 'AI-Generated Analysis' : 'Generated from structured data'}
            </Text>
          </Box>
          <Box
            px="space20"
            py="space05"
            bg="grey100"
            borderRadius="radiusMedium"
            border="1px solid"
            borderColor="grey200"
          >
            <Text size="fontSize10" color="grey600">
              Updated at {timestamp}
            </Text>
          </Box>
        </Box>
        
        <Button
          onClick={handleCopy}
          variant="primary"
          size="small"
        >
          {copied ? '✓ Copied' : 'Copy'}
        </Button>
      </Box>
    </Card>
  );
}