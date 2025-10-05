import React from 'react';
import {
  Box,
  Container,
  VStack,
  HStack,
  Skeleton,
  SkeletonCircle,
  SkeletonText,
  useColorModeValue,
} from '@chakra-ui/react';

export const DashboardSkeleton = () => {
  const cardBg = useColorModeValue('white', 'gray.700');

  return (
    <Container maxW="4xl" p={4} minH="100vh">
      <VStack spacing={6} align="stretch">
        {/* Header Skeleton */}
        <Box bg={cardBg} p={6} rounded="xl" shadow="md">
          <HStack spacing={4}>
            <SkeletonCircle size="12" />
            <VStack align="start" spacing={2} flex={1}>
              <Skeleton height="20px" width="150px" />
              <Skeleton height="16px" width="200px" />
            </VStack>
            <Skeleton height="32px" width="80px" />
          </HStack>
        </Box>

        {/* Stats Skeleton */}
        <HStack spacing={4}>
          {[1, 2, 3].map((i) => (
            <Box key={i} bg={cardBg} p={6} rounded="xl" shadow="md" flex={1}>
              <HStack spacing={4}>
                <SkeletonCircle size="10" />
                <VStack align="start" spacing={2}>
                  <Skeleton height="24px" width="40px" />
                  <Skeleton height="16px" width="80px" />
                </VStack>
              </HStack>
            </Box>
          ))}
        </HStack>

        {/* Content Skeleton */}
        <Box bg={cardBg} p={6} rounded="xl" shadow="md">
          <Skeleton height="24px" width="150px" mb={4} />
          <SkeletonText mt={4} noOfLines={4} spacing={4} />
        </Box>
      </VStack>
    </Container>
  );
};

export const FormSkeleton = () => {
  const cardBg = useColorModeValue('white', 'gray.700');

  return (
    <Container maxW="md" p={4}>
      <Box bg={cardBg} p={6} rounded="xl" shadow="md">
        <VStack spacing={4} align="stretch">
          <Skeleton height="24px" width="200px" />
          <Skeleton height="12px" width="150px" />

          {[1, 2, 3, 4].map((i) => (
            <Box key={i}>
              <Skeleton height="16px" width="100px" mb={2} />
              <Skeleton height="40px" width="100%" />
            </Box>
          ))}

          <Skeleton height="48px" width="100%" mt={4} />
        </VStack>
      </Box>
    </Container>
  );
};

export const ListSkeleton = ({ count = 3 }) => {
  const cardBg = useColorModeValue('white', 'gray.700');
  const bgColor = useColorModeValue('gray.50', 'gray.800');

  return (
    <VStack spacing={3} align="stretch">
      {Array(count).fill(0).map((_, i) => (
        <Box key={i} p={4} bg={bgColor} rounded="md">
          <HStack justify="space-between">
            <VStack align="start" spacing={2}>
              <Skeleton height="16px" width="150px" />
              <Skeleton height="12px" width="100px" />
            </VStack>
            <Skeleton height="20px" width="80px" />
          </HStack>
        </Box>
      ))}
    </VStack>
  );
};

export const PassportSkeleton = () => {
  const cardBg = useColorModeValue('white', 'gray.700');
  const cardBgSecondary = useColorModeValue('gray.300', 'gray.600');

  return (
    <Container p={4} minH="100vh">
      <Box bg={cardBg} rounded="2xl" shadow="lg" p={6}>
        <Skeleton height="24px" width="120px" mb={6} />

        <HStack mb={6} spacing={4}>
          <Skeleton height="160px" width="120px" />
          <Skeleton height="100px" width="100px" />
        </HStack>

        <VStack spacing={4} align="stretch">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
            <HStack key={i} justify="space-between">
              <Skeleton height="16px" width="100px" />
              <Skeleton height="16px" width="150px" />
            </HStack>
          ))}
        </VStack>

        <Skeleton height="80px" width="100%" mt={6} />
      </Box>
    </Container>
  );
};
