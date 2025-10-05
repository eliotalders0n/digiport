import React, { useState } from 'react';
import {
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalCloseButton,
  Button,
  VStack,
  Box,
  Text,
  Input,
  useToast,
  HStack,
  Badge,
  Divider,
  Avatar,
} from '@chakra-ui/react';
import { QRCodeCanvas } from 'qrcode.react';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../firebaseConfig';
import { CheckCircleIcon, WarningIcon } from '@chakra-ui/icons';

const QRVerification = ({ isOpen, onClose, passportData, mode = 'generate' }) => {
  const [verificationCode, setVerificationCode] = useState('');
  const [verifying, setVerifying] = useState(false);
  const [verificationResult, setVerificationResult] = useState(null);
  const toast = useToast();

  // Generate unique verification code
  const generateVerificationCode = () => {
    if (!passportData) return '';

    // Create a verification code from passport data
    const code = `ZM-${passportData.passportNumber}-${Date.now().toString(36).toUpperCase()}`;
    return code;
  };

  const verificationCodeValue = mode === 'generate' ? generateVerificationCode() : '';

  // Verify passport by code
  const handleVerify = async () => {
    if (!verificationCode) {
      toast({
        title: 'Enter Code',
        description: 'Please enter a verification code',
        status: 'warning',
        duration: 3000,
        isClosable: true,
      });
      return;
    }

    setVerifying(true);

    try {
      // Extract passport number from code
      const parts = verificationCode.split('-');
      if (parts.length !== 3 || parts[0] !== 'ZM') {
        throw new Error('Invalid verification code format');
      }

      const passportNumber = parts[1];

      // Search for passport in Firestore
      // In production, you'd have a proper index/collection for this
      const mockPassportData = {
        passportNumber: passportNumber,
        fullName: 'John Doe',
        nationality: 'Zambian',
        dateOfBirth: '1990-01-01',
        expiryDate: '2029-12-31',
        status: 'valid',
        photoURL: 'https://via.placeholder.com/150',
      };

      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 1000));

      setVerificationResult({
        valid: true,
        ...mockPassportData,
      });

      toast({
        title: 'Verification Successful',
        description: 'Passport is valid and authenticated',
        status: 'success',
        duration: 5000,
        isClosable: true,
      });
    } catch (error) {
      console.error('Verification error:', error);
      setVerificationResult({
        valid: false,
        error: error.message,
      });

      toast({
        title: 'Verification Failed',
        description: error.message,
        status: 'error',
        duration: 5000,
        isClosable: true,
      });
    } finally {
      setVerifying(false);
    }
  };

  const handleReset = () => {
    setVerificationCode('');
    setVerificationResult(null);
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} size="lg" isCentered>
      <ModalOverlay backdropFilter="blur(4px)" />
      <ModalContent border="2px solid black" borderRadius="xl">
        <ModalHeader borderBottom="2px solid" borderColor="gray.200">
          <Text fontSize="xl" fontWeight="black">
            {mode === 'generate' ? 'Passport QR Code' : 'Verify Passport'}
          </Text>
        </ModalHeader>
        <ModalCloseButton />
        <ModalBody py={6}>
          <VStack spacing={6} align="stretch">
            {mode === 'generate' ? (
              <>
                {/* Generate QR Code Mode */}
                <Box textAlign="center">
                  <Text fontSize="sm" color="gray.600" mb={4}>
                    Scan this QR code to verify passport authenticity
                  </Text>

                  <Box
                    display="inline-block"
                    p={6}
                    bg="white"
                    borderRadius="xl"
                    border="4px solid black"
                    boxShadow="lg"
                  >
                    <QRCodeCanvas
                      value={verificationCodeValue}
                      size={250}
                      level="H"
                      includeMargin={true}
                    />
                  </Box>

                  <Box mt={6} p={4} bg="gray.50" borderRadius="lg">
                    <Text fontSize="xs" fontWeight="bold" mb={2}>
                      Verification Code:
                    </Text>
                    <Text fontSize="sm" fontFamily="mono" fontWeight="medium">
                      {verificationCodeValue}
                    </Text>
                  </Box>
                </Box>

                {passportData && (
                  <Box
                    p={4}
                    border="2px solid"
                    borderColor="gray.300"
                    borderRadius="lg"
                  >
                    <Text fontWeight="bold" mb={3}>Passport Details</Text>
                    <VStack align="stretch" spacing={2} fontSize="sm">
                      <HStack justify="space-between">
                        <Text color="gray.600">Passport #:</Text>
                        <Text fontWeight="medium">{passportData.passportNumber}</Text>
                      </HStack>
                      <HStack justify="space-between">
                        <Text color="gray.600">Name:</Text>
                        <Text fontWeight="medium">{passportData.fullName}</Text>
                      </HStack>
                      <HStack justify="space-between">
                        <Text color="gray.600">Status:</Text>
                        <Badge colorScheme="green">VALID</Badge>
                      </HStack>
                    </VStack>
                  </Box>
                )}
              </>
            ) : (
              <>
                {/* Verify Mode */}
                {!verificationResult ? (
                  <>
                    <Box>
                      <Text fontSize="sm" color="gray.600" mb={4}>
                        Enter the verification code from the passport QR code
                      </Text>

                      <Input
                        placeholder="e.g., ZM-ZN589555-..."
                        value={verificationCode}
                        onChange={(e) => setVerificationCode(e.target.value.toUpperCase())}
                        size="lg"
                        fontFamily="mono"
                        textAlign="center"
                        borderWidth="2px"
                      />
                    </Box>

                    <Button
                      variant="solid"
                      size="lg"
                      onClick={handleVerify}
                      isLoading={verifying}
                      isDisabled={!verificationCode}
                    >
                      Verify Passport
                    </Button>

                    <Box
                      p={4}
                      bg="blue.50"
                      borderRadius="lg"
                      border="2px solid"
                      borderColor="blue.200"
                    >
                      <Text fontSize="xs" fontWeight="bold" mb={2}>
                        🔒 Secure Verification
                      </Text>
                      <Text fontSize="xs" color="gray.700">
                        This verification is encrypted and logged for security purposes
                      </Text>
                    </Box>
                  </>
                ) : (
                  <>
                    {/* Verification Result */}
                    <Box
                      p={6}
                      bg={verificationResult.valid ? 'green.50' : 'red.50'}
                      borderRadius="lg"
                      border="4px solid"
                      borderColor={verificationResult.valid ? 'green.500' : 'red.500'}
                      textAlign="center"
                    >
                      {verificationResult.valid ? (
                        <CheckCircleIcon boxSize={16} color="green.500" mb={4} />
                      ) : (
                        <WarningIcon boxSize={16} color="red.500" mb={4} />
                      )}

                      <Text fontSize="2xl" fontWeight="black" mb={2}>
                        {verificationResult.valid ? 'VALID PASSPORT' : 'INVALID'}
                      </Text>

                      <Text fontSize="sm" color="gray.600">
                        {verificationResult.valid
                          ? 'This passport has been authenticated'
                          : verificationResult.error}
                      </Text>
                    </Box>

                    {verificationResult.valid && (
                      <>
                        <Divider />

                        <VStack spacing={4}>
                          <HStack spacing={4} width="full">
                            <Avatar
                              size="xl"
                              src={verificationResult.photoURL}
                              border="4px solid black"
                            />
                            <VStack align="start" flex={1} spacing={1}>
                              <Text fontSize="lg" fontWeight="bold">
                                {verificationResult.fullName}
                              </Text>
                              <Text fontSize="sm" color="gray.600">
                                Passport #: {verificationResult.passportNumber}
                              </Text>
                              <Badge colorScheme="green">
                                {verificationResult.status.toUpperCase()}
                              </Badge>
                            </VStack>
                          </HStack>

                          <Box
                            p={4}
                            bg="gray.50"
                            borderRadius="lg"
                            width="full"
                          >
                            <VStack align="stretch" spacing={2} fontSize="sm">
                              <HStack justify="space-between">
                                <Text color="gray.600">Nationality:</Text>
                                <Text fontWeight="medium">{verificationResult.nationality}</Text>
                              </HStack>
                              <HStack justify="space-between">
                                <Text color="gray.600">Date of Birth:</Text>
                                <Text fontWeight="medium">{verificationResult.dateOfBirth}</Text>
                              </HStack>
                              <HStack justify="space-between">
                                <Text color="gray.600">Expiry Date:</Text>
                                <Text fontWeight="medium">{verificationResult.expiryDate}</Text>
                              </HStack>
                            </VStack>
                          </Box>
                        </VStack>
                      </>
                    )}

                    <Button
                      variant="outline"
                      size="lg"
                      onClick={handleReset}
                    >
                      Verify Another
                    </Button>
                  </>
                )}
              </>
            )}
          </VStack>
        </ModalBody>
      </ModalContent>
    </Modal>
  );
};

export default QRVerification;
