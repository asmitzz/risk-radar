import { ChevronDown, ChevronUp, Calendar, User, DollarSign, FileText, Building2 } from 'lucide-react';
import { useState } from 'react';
import { Box, Card, Text, Button, Collapse } from '@endpoint/blockparty';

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

interface DeedTimelineProps {
  events: DeedEvent[];
  loading?: boolean;
}

export function DeedTimeline({ events, loading = false }: DeedTimelineProps) {
  const [isExpanded, setIsExpanded] = useState(true);
  
  const getTypeColor = (type: string) => {
    const typeUpper = type.toUpperCase();
    switch (typeUpper) {
      case 'SALE': return 'blue500';
      case 'FINANCE': return 'green500';
      case 'REFINANCE': return 'green500';
      case 'RELEASE': return 'grey500';
      case 'ASSIGNMENT': return 'purple500';
      case 'CONSTRUCTION': return 'orange500';
      default: return 'grey600';
    }
  };

  const getTypeIcon = (type: string) => {
    const typeUpper = type.toUpperCase();
    switch (typeUpper) {
      case 'SALE': return Building2;
      case 'FINANCE': 
      case 'REFINANCE': return DollarSign;
      default: return FileText;
    }
  };
  
  return (
    <Card overflow="hidden" variant="shadow">
      <Button
        onClick={() => setIsExpanded(!isExpanded)}
        variant="none"
        width="100%"
        px="space50"
        py="space30"
        _hover={{ bg: "grey50" }}
        justifyContent="space-between"
      >
        <Box display="flex" alignItems="center" gap="space20">
          <Calendar size={16} color="blue500" />
          <Text as="h3" fontWeight="semi" size="fontSize30">
            Deed History
          </Text>
          <Box
            px="space20"
            py="space05"
            bg="grey100"
            color="grey600"
            borderRadius="radiusMedium"
          >
            <Text size="fontSize10">
              {loading ? 'Loading...' : `${events.length} events`}
            </Text>
          </Box>
        </Box>
        {isExpanded ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
      </Button>
      
      <Collapse isOpen={isExpanded}>
        <Box px="space50" pb="space50">
          {loading ? (
            <Box textAlign="center" py="space80">
              <Text color="grey600">Loading deed history...</Text>
            </Box>
          ) : events.length === 0 ? (
            <Box textAlign="center" py="space80">
              <Text color="grey600">No deed history found</Text>
            </Box>
          ) : (
            <Box position="relative" pl="space50" borderLeft="2px solid" borderColor="grey200" ml="space20">
              {events.map((event, index) => {
                const TypeIcon = getTypeIcon(event.type);
                const typeColor = getTypeColor(event.type);
                
                return (
                  <Box key={index} position="relative" pb="space50" _last={{ pb: "0" }}>
                    <Box 
                      position="absolute" 
                      left="-23px" 
                      top="space10" 
                      width="12px" 
                      height="12px" 
                      bg={typeColor}
                      borderRadius="radiusMedium" 
                      border="2px solid" 
                      borderColor="white" 
                    />
                    
                    <Card p="space30" variant="outline">
                      <Box display="flex" alignItems="flex-start" justifyContent="space-between" gap="space40" mb="space20">
                        <Box flex="1">
                          <Box display="flex" alignItems="center" gap="space10" mb="space05">
                            <TypeIcon size={14} color={typeColor} />
                            <Text as="h4" fontWeight="semi" size="fontSize30" color={typeColor}>
                              {event.type}
                            </Text>
                          </Box>
                          <Text color="grey600" size="fontSize20">
                            {event.date}
                          </Text>
                        </Box>
                        {event.amount && (
                          <Text color={typeColor} fontWeight="semi" size="fontSize30">
                            {event.amount}
                          </Text>
                        )}
                      </Box>

                      {/* Buyer/Seller Information */}
                      {(event.buyer || event.seller) && (
                        <Box mb="space20" display="flex" flexDirection="column" gap="space10">
                          {event.buyer && (
                            <Box display="flex" alignItems="center" gap="space10">
                              <User size={12} color="grey500" />
                              <Text size="fontSize20" color="grey700">
                                <Text as="span" fontWeight="semi">Buyer:</Text> {event.buyer}
                              </Text>
                            </Box>
                          )}
                          {event.seller && (
                            <Box display="flex" alignItems="center" gap="space10">
                              <User size={12} color="grey500" />
                              <Text size="fontSize20" color="grey700">
                                <Text as="span" fontWeight="semi">Seller:</Text> {event.seller}
                              </Text>
                            </Box>
                          )}
                        </Box>
                      )}

                      {/* Description */}
                      <Text color="grey600" size="fontSize20" mb="space10">
                        {event.description}
                      </Text>

                      {/* Additional Details */}
                      <Box display="flex" gap="space30" flexWrap="wrap" mt="space20">
                        {event.documentNumber && (
                          <Box display="flex" alignItems="center" gap="space10">
                            <FileText size={12} color="grey500" />
                            <Text size="fontSize10" color="grey600">
                              Doc: {event.documentNumber}
                            </Text>
                          </Box>
                        )}
                        {event.transferType && (
                          <Box
                            px="space20"
                            py="space05"
                            bg="grey100"
                            borderRadius="radiusSmall"
                          >
                            <Text size="fontSize10" color="grey600">
                              {event.transferType}
                            </Text>
                          </Box>
                        )}
                        {event.vesting && (
                          <Box
                            px="space20"
                            py="space05"
                            bg="blue50"
                            borderRadius="radiusSmall"
                          >
                            <Text size="fontSize10" color="blue600">
                              {event.vesting}
                            </Text>
                          </Box>
                        )}
                      </Box>
                    </Card>
                  </Box>
                );
              })}
            </Box>
          )}
        </Box>
      </Collapse>
    </Card>
  );
}