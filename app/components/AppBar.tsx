import { Box, Heading } from '@endpoint/blockparty';
import { SearchBar } from './SearchBar';

interface AppBarProps {
  onSearch?: (query: string, coordinates?: {lat: number, lon: number}) => void;
  searchQuery?: string;
}

export function AppBar({ onSearch, searchQuery }: AppBarProps) {
  return (
    <Box 
      as="header" 
      bg="white" 
      borderBottom="1px solid" 
      borderColor="grey200" 
      position="sticky" 
      top="0" 
      zIndex={50}
      boxShadow="shadow10"
    >
      <Box maxWidth="1600px" mx="auto" px="space60" py="space40">
        <Box display="flex" alignItems="center" justifyContent="space-between" gap="space60">
          <Box display="flex" alignItems="center" gap="space30">
            <Box 
              width="space80" 
              height="space80" 
              bg="blue500" 
              borderRadius="radiusMedium" 
            />
            <Heading as="h2" color="blue500" size="fontSize40">
              Neighborhood Risk Pulse
            </Heading>
          </Box>
          
          <SearchBar 
            onSearch={onSearch}
            searchQuery={searchQuery}
            placeholder="Search U.S. addresses..."
          />
        </Box>
      </Box>
    </Box>
  );
}
