import React from 'react';
import {
  Box,
  VStack,
  HStack,
  Text,
  Icon,
  useColorModeValue,
} from '@chakra-ui/react';
import { CheckCircle, Clock, XCircle, FileText } from 'lucide-react';

const ApplicationTimeline = ({ status, createdAt, updatedAt }) => {
  const activeColor = useColorModeValue('teal.500', 'teal.300');
  const inactiveColor = useColorModeValue('gray.300', 'gray.600');
  const lineColor = useColorModeValue('gray.200', 'gray.600');

  const steps = [
    {
      id: 'submitted',
      label: 'Submitted',
      icon: FileText,
      active: true,
      date: createdAt,
    },
    {
      id: 'processing',
      label: 'Processing',
      icon: Clock,
      active: status === 'processing' || status === 'approved',
      date: status === 'processing' || status === 'approved' ? updatedAt : null,
    },
    {
      id: 'approved',
      label: status === 'rejected' ? 'Rejected' : 'Approved',
      icon: status === 'rejected' ? XCircle : CheckCircle,
      active: status === 'approved' || status === 'rejected',
      date: status === 'approved' || status === 'rejected' ? updatedAt : null,
      isRejected: status === 'rejected',
    },
  ];

  return (
    <VStack align="stretch" spacing={0} position="relative">
      {steps.map((step, index) => (
        <HStack key={step.id} align="start" spacing={4} position="relative">
          {/* Timeline Line */}
          {index < steps.length - 1 && (
            <Box
              position="absolute"
              left="15px"
              top="40px"
              width="2px"
              height="calc(100% - 20px)"
              bg={step.active ? activeColor : lineColor}
            />
          )}

          {/* Icon */}
          <Box
            position="relative"
            zIndex={1}
            bg={step.active ? activeColor : inactiveColor}
            rounded="full"
            p={2}
            color="white"
          >
            <Icon
              as={step.icon}
              w={4}
              h={4}
            />
          </Box>

          {/* Content */}
          <VStack align="start" spacing={1} pb={8} flex={1}>
            <Text
              fontWeight={step.active ? 'bold' : 'normal'}
              color={step.isRejected ? 'red.500' : step.active ? activeColor : 'gray.500'}
            >
              {step.label}
            </Text>
            {step.date && (
              <Text fontSize="sm" color="gray.500">
                {new Date(step.date).toLocaleString()}
              </Text>
            )}
            {!step.active && !step.date && (
              <Text fontSize="sm" color="gray.400">
                Pending
              </Text>
            )}
          </VStack>
        </HStack>
      ))}
    </VStack>
  );
};

export default ApplicationTimeline;
