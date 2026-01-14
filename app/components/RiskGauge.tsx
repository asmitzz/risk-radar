import { Box, Card, Text, IconButton, Tooltip } from '@endpoint/blockparty';

interface RiskGaugeProps {
  score: number; // 0-100
  label?: string;
}

export function RiskGauge({ score, label = 'Overall Risk Score' }: RiskGaugeProps) {  
  // Determine risk level and color
  const getRiskLevel = (score: number) => {
    if (score < 30) return { level: 'Low', colorToken: 'green500', bgToken: 'green100' };
    if (score < 70) return { level: 'Moderate', colorToken: 'orange500', bgToken: 'orange100' };
    return { level: 'High', colorToken: 'red500', bgToken: 'red100' };
  };
  
  const { level, colorToken, bgToken } = getRiskLevel(score);
  const circumference = 2 * Math.PI * 40;
  const strokeDashoffset = circumference - (score / 100) * circumference;
  
  return (
    <Card p="space40" height="100%" display="flex" flexDirection="column" variant="shadow">
      <Box display="flex" alignItems="center" justifyContent="space-between" mb="space30">
        <Text as="h4" fontWeight="semi" size="fontSize30">
          {label}
        </Text>
        <Tooltip 
          label="Calculated from flood, wildfire, heat, environmental, and alert risk factors using weighted scoring."
        >
          <IconButton
            name="Information"
            variant="none"
            size="small"
            color="grey500"
            label="Risk score information"
          />
        </Tooltip>
      </Box>
      
      <Box display="flex" alignItems="center" gap="space40" mb="space30">
        {/* Circular gauge - compact */}
        <Box position="relative" width="96px" height="96px" flexShrink="0">
          <Box
            as="svg"
            width="100%"
            height="100%"
            transform="rotate(-90deg)"
          >
            {/* Background circle */}
            <circle
              cx="48"
              cy="48"
              r="40"
              stroke="#e5e7eb"
              strokeWidth="8"
              fill="none"
              opacity="0.3"
            />
            {/* Progress circle */}
            <circle
              cx="48"
              cy="48"
              r="40"
              stroke={score < 30 ? "#10b981" : score < 70 ? "#f59e0b" : "#ef4444"}
              strokeWidth="8"
              fill="none"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
              style={{ transition: 'all 1000ms ease-out' }}
            />
          </Box>
          <Box
            position="absolute"
            top="0"
            left="0"
            right="0"
            bottom="0"
            display="flex"
            alignItems="center"
            justifyContent="center"
          >
            <Text size="fontSize60" fontWeight="semi" color={colorToken}>
              {score}
            </Text>
          </Box>
        </Box>
        
        {/* Risk level badge */}
        <Box flex="1">
          <Box
            display="inline-flex"
            alignItems="center"
            gap="space20"
            px="space30"
            py="space20"
            borderRadius="radiusMedium"
            bg={bgToken}
          >
            <Box width="8px" height="8px" borderRadius="radiusMedium" bg={colorToken} />
            <Text fontWeight="semi" color={colorToken} size="fontSize30">
              {level} Risk
            </Text>
          </Box>
        </Box>
      </Box>
      
      {/* Description */}
      <Text color="grey600" size="fontSize20">
        {level === 'Low' && 'Minimal identified risk factors for this property.'}
        {level === 'Moderate' && 'Some risk factors to consider for this property.'}
        {level === 'High' && 'Significant risk factors requiring attention.'}
      </Text>
    </Card>
  );
}