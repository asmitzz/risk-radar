import { Train, Waves, MapPin, Star, CircleDot, Pickaxe, Mountain, Fuel, Users, Shield } from 'lucide-react';
import { Box, Card, Text } from '@endpoint/blockparty';
import { SourceBadge } from './SourceBadge';

interface AmenityCardProps {
  category: 'Railway Access' | 'Water Features' | 'Lakes & Ponds' | 'Mining Claims' | 'Mineral Materials' | 'Oil & Gas Leases' | 'Tribal Land' | 'BIA Trust Land' | 'Parks & Recreation' | 'Shopping Centers';
  score: number; // 0-100 (higher is better for amenities)
  sources: string[];
  description?: string;
  onClick?: () => void;
}

export function InfrastructureCard({ category, score, sources, description, onClick }: AmenityCardProps) {
  const getIcon = () => {
    switch (category) {
      case 'Railway Access': return <Train size={18} />;
      case 'Water Features': return <Waves size={18} />;
      case 'Lakes & Ponds': return <CircleDot size={18} />;
      case 'Mining Claims': return <Pickaxe size={18} />;
      case 'Mineral Materials': return <Mountain size={18} />;
      case 'Oil & Gas Leases': return <Fuel size={18} />;
      case 'Tribal Land': return <Users size={18} />;
      case 'BIA Trust Land': return <Shield size={18} />;
      case 'Parks & Recreation': return <MapPin size={18} />;
      case 'Shopping Centers': return <Star size={18} />;
    }
  };
  
  // For amenities, higher scores are better (opposite of risks)
  const getAmenityColor = (score: number) => {
    if (score >= 70) return 'green500'; // Excellent amenities
    if (score >= 40) return 'orange500'; // Good amenities
    return 'grey500'; // Limited amenities
  };
  
  const getAmenityColorHex = (score: number) => {
    if (score >= 70) return '#10b981'; // Excellent
    if (score >= 40) return '#f59e0b'; // Good
    return '#6b7280'; // Limited
  };

  const getScoreLabel = (score: number) => {
    if (score >= 70) return 'Excellent';
    if (score >= 40) return 'Good';
    if (score > 0) return 'Limited';
    return 'None Found';
  };

  const getBackgroundColor = (score: number) => {
    if (score >= 70) return 'green100'; // Excellent
    if (score >= 40) return 'orange100'; // Good
    return 'grey100'; // Limited
  };
  
  const colorToken = getAmenityColor(score);
  
  return (
    <Card 
      p="space40" 
      height="100%" 
      display="flex" 
      flexDirection="column" 
      variant="shadow"
      cursor={onClick ? "pointer" : "default"}
      onClick={onClick}
      _hover={onClick ? { 
        boxShadow: "0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)",
        transform: "translateY(-2px)"
      } : {}}
      transition="all 200ms ease-in-out"
    >
      <Box display="flex" alignItems="center" justifyContent="space-between" mb="space30">
        <Box display="flex" alignItems="center" gap="space20">
          <Box 
            p="space20" 
            borderRadius="radiusMedium"
            bg={getBackgroundColor(score)}
            color={colorToken}
          >
            {getIcon()}
          </Box>
          <Text as="h4" fontWeight="semi" size="fontSize30">
            {category}
          </Text>
        </Box>
        <Box textAlign="right">
          <Text size="fontSize50" fontWeight="semi" color={colorToken}>
            {score}{" "}
          </Text>
          <Text 
            size="fontSize10" 
            color={colorToken} 
            textTransform="uppercase" 
            fontWeight="semi"
          >
            {getScoreLabel(score)}
          </Text>
        </Box>
      </Box>
      
      {/* Progress bar */}
      <Box mb="space30">
        <Box 
          height="6px" 
          bg="grey200" 
          borderRadius="radiusMedium" 
          overflow="hidden"
        >
          <Box 
            height="100%" 
            borderRadius="radiusMedium"
            bg={colorToken}
            width={`${score}%`}
            transition="all 500ms ease-out"
          />
        </Box>
      </Box>
      
      {description && (
        <Text color="grey600" mb="space30" size="fontSize20">
          {description}
        </Text>
      )}
      
      {/* Data sources */}
      <Box display="flex" flexWrap="wrap" gap="space30">
        {sources.map((source) => (
          <SourceBadge key={source} source={source} />
        ))}
      </Box>
    </Card>
  );
}