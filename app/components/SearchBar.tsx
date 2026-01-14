import { useState, useEffect, useRef, useCallback } from 'react';
import { Search, MapPin, Clock } from 'lucide-react';
import { Box, Input, InputGroup, InputLeftElement, Text } from '@endpoint/blockparty';

interface SearchSuggestion {
  id: string;
  type: 'address' | 'recent' | 'popular';
  text: string;
  description?: string;
  coordinates?: {lat: number, lon: number};
}

interface SearchBarProps {
  onSearch?: (query: string, coordinates?: {lat: number, lon: number}) => void;
  searchQuery?: string;
  placeholder?: string;
}

// API function to fetch address suggestions from backend
const fetchAddressSuggestions = async (query: string): Promise<SearchSuggestion[]> => {
  if (!query || query.length < 2) {
    return [];
  }

  try {
    const response = await fetch(`http://localhost:3000/api/address?q=${encodeURIComponent(query)}`);
    
    if (!response.ok) {
      console.error('Address API error:', response.status, response.statusText);
      return [];
    }

    const data = await response.json();
    
    // Transform backend response to SearchSuggestion format
    if (data.results && Array.isArray(data.results)) {
      return data.results.map((result: any) => ({
        id: result.id || `address-${Date.now()}-${Math.random()}`,
        type: 'address' as const,
        text: result.displayName || 'Unknown address',
        description: `${result.lat}, ${result.lon} • ${result.source}`,
        coordinates: {
          lat: parseFloat(result.lat),
          lon: parseFloat(result.lon)
        }
      }));
    }

    return [];
  } catch (error) {
    console.error('Failed to fetch address suggestions:', error);
    return [];
  }
};

// Custom hook for debouncing
const useDebounce = <T,>(value: T, delay: number): T => {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
};

export function SearchBar({ onSearch, searchQuery = '', placeholder = "Search U.S. addresses..." }: SearchBarProps) {
  const [inputValue, setInputValue] = useState(searchQuery);
  const [suggestions, setSuggestions] = useState<SearchSuggestion[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const [lastSelectedAddress, setLastSelectedAddress] = useState<SearchSuggestion | null>(null);
  
  const inputRef = useRef<HTMLInputElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Debounce the input value
  const debouncedQuery = useDebounce(inputValue, 300);

  // Fetch suggestions when debounced query changes
  useEffect(() => {
    const fetchSuggestions = async () => {
      if (!isOpen) return;
      
      setIsLoading(true);
      try {
        const results = await fetchAddressSuggestions(debouncedQuery);
        setSuggestions(results);
      } catch (error) {
        console.error('Failed to fetch suggestions:', error);
        setSuggestions([]);
      } finally {
        setIsLoading(false);
      }
    };

    fetchSuggestions();
  }, [debouncedQuery, isOpen]);

  // Handle input change
  const handleInputChange = useCallback((value: string) => {
    setInputValue(value);
    setSelectedIndex(-1);
    if (value.length >= 0) {
      setIsOpen(true);
    }
  }, []);

  // Handle suggestion selection
  const handleSuggestionSelect = useCallback((suggestion: SearchSuggestion) => {
    setInputValue(suggestion.text);
    setLastSelectedAddress(suggestion); // Track the selected address
    setIsOpen(false);
    setSelectedIndex(-1); // Reset keyboard selection
    onSearch?.(suggestion.text, suggestion.coordinates);
  }, [onSearch]);

  // Handle keyboard navigation
  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (!isOpen || suggestions.length === 0) {
      if (e.key === 'Enter') {
        setIsOpen(false);
        onSearch?.(inputValue);
      }
      return;
    }

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setSelectedIndex(prev => 
          prev < suggestions.length - 1 ? prev + 1 : prev
        );
        break;
      case 'ArrowUp':
        e.preventDefault();
        setSelectedIndex(prev => prev > 0 ? prev - 1 : -1);
        break;
      case 'Enter':
        e.preventDefault();
        if (selectedIndex >= 0) {
          handleSuggestionSelect(suggestions[selectedIndex]);
        } else {
          setIsOpen(false);
          onSearch?.(inputValue);
        }
        break;
      case 'Escape':
        setIsOpen(false);
        setSelectedIndex(-1);
        inputRef.current?.blur();
        break;
    }
  }, [isOpen, suggestions, selectedIndex, handleSuggestionSelect, onSearch, inputValue]);

  // Handle click outside to close dropdown
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current && 
        !dropdownRef.current.contains(event.target as Node) &&
        !inputRef.current?.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  // Update input value when searchQuery prop changes
  useEffect(() => {
    setInputValue(searchQuery);
  }, [searchQuery]);

  const getSuggestionIcon = (type: SearchSuggestion['type']) => {
    switch (type) {
      case 'address':
        return <MapPin size={16} color="grey500" />;
      case 'recent':
        return <Clock size={16} color="grey500" />;
      case 'popular':
        return <Search size={16} color="grey500" />;
      default:
        return <Search size={16} color="grey500" />;
    }
  };

  return (
    <Box position="relative" flex="1" maxWidth="800px">
      <InputGroup>
        <InputLeftElement>
          <Search size={18} color="grey500" />
        </InputLeftElement>
        <Input
          ref={inputRef}
          type="text"
          placeholder={placeholder}
          value={inputValue}
          onChange={(e) => handleInputChange((e.target as HTMLInputElement).value)}
          onFocus={() => setIsOpen(true)}
          onKeyDown={handleKeyDown}
          pl="space70"
          autoComplete="off"
        />
      </InputGroup>

      {/* Suggestions Dropdown */}
      {isOpen && (
        <Box
          ref={dropdownRef}
          position="absolute"
          top="100%"
          left="0"
          right="0"
          bg="white"
          border="1px solid"
          borderColor="grey200"
          borderRadius="radiusMedium"
          boxShadow="shadow20"
          zIndex={1000}
          maxHeight="400px"
          overflowY="auto"
          mt="space10"
        >
          {isLoading ? (
            <Box p="space40" textAlign="center">
              <Text color="grey500" size="fontSize20">Loading suggestions...</Text>
            </Box>
          ) : suggestions.length > 0 ? (
            suggestions.map((suggestion, index) => (
              <Box
                key={suggestion.id}
                display="flex"
                alignItems="center"
                gap="space30"
                p="space30"
                cursor="pointer"
                bg={selectedIndex === index ? "grey50" : "transparent"}
                _hover={{ bg: "grey50" }}
                onClick={() => handleSuggestionSelect(suggestion)}
                borderBottom={index < suggestions.length - 1 ? "1px solid" : undefined}
                borderColor="grey100"
              >
                <Box flexShrink={0}>
                  {getSuggestionIcon(suggestion.type)}
                </Box>
                <Box flex="1" overflow="hidden">
                  <Text size="fontSize20" color="grey900">
                    {suggestion.text}
                  </Text>
                  {suggestion.description && (
                    <Text size="fontSize10" color="grey500">
                      {suggestion.description}
                    </Text>
                  )}
                </Box>
              </Box>
            ))
          ) : inputValue.length > 0 ? (
            <Box p="space40" textAlign="center">
              <Text color="grey500" size="fontSize20">No suggestions found</Text>
            </Box>
          ) : null}
        </Box>
      )}
    </Box>
  );
}