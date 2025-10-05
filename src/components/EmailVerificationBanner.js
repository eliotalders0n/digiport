import React from 'react';
import {
  Alert,
  AlertIcon,
  AlertTitle,
  AlertDescription,
  Button,
  CloseButton,
  useDisclosure,
  useToast,
  Box,
} from '@chakra-ui/react';
import { useAuth } from '../contexts/AuthContext';
import { useEmailVerification } from '../hooks/useEmailVerification';

const EmailVerificationBanner = () => {
  const { currentUser } = useAuth();
  const { isOpen, onClose } = useDisclosure({ defaultIsOpen: true });
  const { sendVerification, loading } = useEmailVerification();
  const toast = useToast();

  if (!currentUser || currentUser.emailVerified || !isOpen) {
    return null;
  }

  const handleSendVerification = async () => {
    const result = await sendVerification();

    if (result.success) {
      toast({
        title: 'Verification Email Sent',
        description: 'Please check your inbox and verify your email',
        status: 'success',
        duration: 5000,
        isClosable: true,
      });
    } else {
      toast({
        title: 'Error',
        description: result.error,
        status: 'error',
        duration: 5000,
        isClosable: true,
      });
    }
  };

  return (
    <Box position="sticky" top={0} zIndex="banner">
      <Alert status="warning">
        <AlertIcon />
        <Box flex="1">
          <AlertTitle>Email Not Verified</AlertTitle>
          <AlertDescription display="block">
            Please verify your email address to access all features.
          </AlertDescription>
        </Box>
        <Button
          colorScheme="orange"
          size="sm"
          onClick={handleSendVerification}
          isLoading={loading}
          mr={2}
        >
          Resend Email
        </Button>
        <CloseButton
          alignSelf="flex-start"
          position="relative"
          right={-1}
          top={-1}
          onClick={onClose}
        />
      </Alert>
    </Box>
  );
};

export default EmailVerificationBanner;
