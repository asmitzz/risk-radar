import { Box, Text } from '@endpoint/blockparty';

interface SourceBadgeProps {
  source: string;
}

export function SourceBadge({ source }: SourceBadgeProps) {
  return (
    <Box
      display="flex"
      alignItems="center"
      gap="space10"
      px="space20"
      py="space05"
      bg="grey100"
      borderRadius="radiusMedium"
      border="1px solid"
      borderColor="grey200"
    >
      <Box width="4px" height="4px" bg="blue500" borderRadius="radiusMedium" />
      <Text color="grey600" size="fontSize10">
        {source}
      </Text>
    </Box>
  );
}