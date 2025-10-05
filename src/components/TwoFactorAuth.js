import React, { useState, useEffect } from 'react';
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
  PinInput,
  PinInputField,
  HStack,
  useToast,
  Tabs,
  TabList,
  TabPanels,
  Tab,
  TabPanel,
  Code,
  Badge,
} from '@chakra-ui/react';
import { QRCodeCanvas } from 'qrcode.react';
import speakeasy from 'speakeasy';
import { doc, updateDoc, getDoc } from 'firebase/firestore';
import { db } from '../firebaseConfig';
import { useAuth } from '../contexts/AuthContext';
import smsService from '../services/smsService';

const TwoFactorAuth = ({ isOpen, onClose, mode = 'setup' }) => {
  const [secret, setSecret] = useState(null);
  const [qrCode, setQrCode] = useState('');
  const [verificationCode, setVerificationCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [is2FAEnabled, setIs2FAEnabled] = useState(false);
  const [smsCode, setSmsCode] = useState('');
  const [generatedSMSCode, setGeneratedSMSCode] = useState('');
  const toast = useToast();
  const { currentUser } = useAuth();

  useEffect(() => {
    const check2FAStatus = async () => {
      if (!currentUser) return;

      try {
        const userDoc = await getDoc(doc(db, 'users', currentUser.uid));
        if (userDoc.exists()) {
          const userData = userDoc.data();
          setIs2FAEnabled(userData.twoFactorEnabled || false);
        }
      } catch (error) {
        console.error('Error checking 2FA status:', error);
      }
    };

    check2FAStatus();

    if (mode === 'setup' && !is2FAEnabled) {
      generateSecret();
    }
  }, [currentUser, mode, is2FAEnabled]);

  const generateSecret = () => {
    const newSecret = speakeasy.generateSecret({
      name: `Digiport (${currentUser?.email})`,
      length: 20,
    });

    setSecret(newSecret);
    setQrCode(newSecret.otpauth_url);
  };

  const handleVerifyAuthenticator = async () => {
    if (verificationCode.length !== 6) {
      toast({
        title: 'Invalid Code',
        description: 'Please enter a 6-digit code',
        status: 'warning',
        duration: 3000,
        isClosable: true,
      });
      return;
    }

    setLoading(true);

    try {
      const verified = speakeasy.totp.verify({
        secret: secret.base32,
        encoding: 'base32',
        token: verificationCode,
        window: 2,
      });

      if (verified) {
        // Save 2FA settings to Firestore
        await updateDoc(doc(db, 'users', currentUser.uid), {
          twoFactorEnabled: true,
          twoFactorSecret: secret.base32,
          twoFactorMethod: 'authenticator',
          updatedAt: new Date().toISOString(),
        });

        toast({
          title: '2FA Enabled',
          description: 'Two-factor authentication has been enabled successfully',
          status: 'success',
          duration: 5000,
          isClosable: true,
        });

        setIs2FAEnabled(true);
        onClose();
      } else {
        toast({
          title: 'Invalid Code',
          description: 'The code you entered is incorrect',
          status: 'error',
          duration: 3000,
          isClosable: true,
        });
      }
    } catch (error) {
      console.error('2FA verification error:', error);
      toast({
        title: 'Verification Failed',
        description: error.message,
        status: 'error',
        duration: 5000,
        isClosable: true,
      });
    } finally {
      setLoading(false);
      setVerificationCode('');
    }
  };

  const handleSendSMSCode = async () => {
    setLoading(true);

    try {
      // Generate 6-digit code
      const code = Math.floor(100000 + Math.random() * 900000).toString();
      setGeneratedSMSCode(code);

      // Get user's phone number
      const userDoc = await getDoc(doc(db, 'users', currentUser.uid));
      if (userDoc.exists()) {
        const userData = userDoc.data();
        if (userData.phoneNumber) {
          await smsService.sendVerificationCodeSMS(userData.phoneNumber, code);

          toast({
            title: 'Code Sent',
            description: 'Verification code sent to your phone',
            status: 'success',
            duration: 5000,
            isClosable: true,
          });
        } else {
          throw new Error('No phone number registered');
        }
      }
    } catch (error) {
      console.error('SMS error:', error);
      toast({
        title: 'Failed to Send',
        description: error.message,
        status: 'error',
        duration: 5000,
        isClosable: true,
      });
    } finally {
      setLoading(false);
    }
  };

  const handleVerifySMS = async () => {
    if (smsCode !== generatedSMSCode) {
      toast({
        title: 'Invalid Code',
        description: 'The code you entered is incorrect',
        status: 'error',
        duration: 3000,
        isClosable: true,
      });
      return;
    }

    setLoading(true);

    try {
      await updateDoc(doc(db, 'users', currentUser.uid), {
        twoFactorEnabled: true,
        twoFactorMethod: 'sms',
        updatedAt: new Date().toISOString(),
      });

      toast({
        title: '2FA Enabled',
        description: 'SMS-based two-factor authentication enabled',
        status: 'success',
        duration: 5000,
        isClosable: true,
      });

      setIs2FAEnabled(true);
      onClose();
    } catch (error) {
      console.error('2FA setup error:', error);
      toast({
        title: 'Setup Failed',
        description: error.message,
        status: 'error',
        duration: 5000,
        isClosable: true,
      });
    } finally {
      setLoading(false);
      setSmsCode('');
    }
  };

  const handleDisable2FA = async () => {
    setLoading(true);

    try {
      await updateDoc(doc(db, 'users', currentUser.uid), {
        twoFactorEnabled: false,
        twoFactorSecret: null,
        twoFactorMethod: null,
        updatedAt: new Date().toISOString(),
      });

      toast({
        title: '2FA Disabled',
        description: 'Two-factor authentication has been disabled',
        status: 'info',
        duration: 5000,
        isClosable: true,
      });

      setIs2FAEnabled(false);
      onClose();
    } catch (error) {
      console.error('2FA disable error:', error);
      toast({
        title: 'Failed to Disable',
        description: error.message,
        status: 'error',
        duration: 5000,
        isClosable: true,
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} size="lg" isCentered>
      <ModalOverlay backdropFilter="blur(4px)" />
      <ModalContent border="2px solid black" borderRadius="xl">
        <ModalHeader borderBottom="2px solid" borderColor="gray.200">
          <HStack justify="space-between">
            <Text fontSize="xl" fontWeight="black">Two-Factor Authentication</Text>
            {is2FAEnabled && (
              <Badge colorScheme="green" fontSize="sm">Enabled</Badge>
            )}
          </HStack>
        </ModalHeader>
        <ModalCloseButton />
        <ModalBody py={6}>
          {is2FAEnabled ? (
            <VStack spacing={6} align="stretch">
              <Box
                p={4}
                bg="green.50"
                borderRadius="lg"
                border="2px solid"
                borderColor="green.500"
              >
                <Text fontWeight="bold" color="green.700">
                  ✓ Two-Factor Authentication is Enabled
                </Text>
                <Text fontSize="sm" color="green.600" mt={1}>
                  Your account is protected with an additional security layer
                </Text>
              </Box>

              <Button
                variant="outline"
                colorScheme="red"
                onClick={handleDisable2FA}
                isLoading={loading}
              >
                Disable 2FA
              </Button>
            </VStack>
          ) : (
            <Tabs variant="enclosed" colorScheme="blackAlpha">
              <TabList>
                <Tab fontWeight="medium">Authenticator App</Tab>
                <Tab fontWeight="medium">SMS</Tab>
              </TabList>

              <TabPanels>
                {/* Authenticator App Panel */}
                <TabPanel>
                  <VStack spacing={6} align="stretch">
                    <Text fontSize="sm" color="gray.600">
                      Use an authenticator app like Google Authenticator or Authy
                    </Text>

                    {secret && (
                      <>
                        {/* QR Code */}
                        <Box textAlign="center" p={4}>
                          <Text fontWeight="bold" mb={4}>
                            Step 1: Scan QR Code
                          </Text>
                          <Box
                            display="inline-block"
                            p={4}
                            bg="white"
                            borderRadius="lg"
                            border="2px solid black"
                          >
                            <QRCodeCanvas value={qrCode} size={200} />
                          </Box>
                        </Box>

                        {/* Manual Entry */}
                        <Box>
                          <Text fontWeight="bold" mb={2}>
                            Or enter code manually:
                          </Text>
                          <Code
                            p={3}
                            borderRadius="md"
                            width="full"
                            display="block"
                            textAlign="center"
                            fontSize="md"
                          >
                            {secret.base32}
                          </Code>
                        </Box>

                        {/* Verification */}
                        <Box>
                          <Text fontWeight="bold" mb={3}>
                            Step 2: Enter 6-digit code
                          </Text>
                          <HStack justify="center" mb={4}>
                            <PinInput
                              value={verificationCode}
                              onChange={setVerificationCode}
                              size="lg"
                              otp
                            >
                              <PinInputField borderColor="black" borderWidth="2px" />
                              <PinInputField borderColor="black" borderWidth="2px" />
                              <PinInputField borderColor="black" borderWidth="2px" />
                              <PinInputField borderColor="black" borderWidth="2px" />
                              <PinInputField borderColor="black" borderWidth="2px" />
                              <PinInputField borderColor="black" borderWidth="2px" />
                            </PinInput>
                          </HStack>

                          <Button
                            variant="solid"
                            size="lg"
                            width="full"
                            onClick={handleVerifyAuthenticator}
                            isLoading={loading}
                            isDisabled={verificationCode.length !== 6}
                          >
                            Enable 2FA
                          </Button>
                        </Box>
                      </>
                    )}
                  </VStack>
                </TabPanel>

                {/* SMS Panel */}
                <TabPanel>
                  <VStack spacing={6} align="stretch">
                    <Text fontSize="sm" color="gray.600">
                      Receive verification codes via SMS
                    </Text>

                    {!generatedSMSCode ? (
                      <Button
                        variant="solid"
                        size="lg"
                        onClick={handleSendSMSCode}
                        isLoading={loading}
                      >
                        Send Verification Code
                      </Button>
                    ) : (
                      <Box>
                        <Text fontWeight="bold" mb={3}>
                          Enter the code sent to your phone
                        </Text>
                        <HStack justify="center" mb={4}>
                          <PinInput
                            value={smsCode}
                            onChange={setSmsCode}
                            size="lg"
                            otp
                          >
                            <PinInputField borderColor="black" borderWidth="2px" />
                            <PinInputField borderColor="black" borderWidth="2px" />
                            <PinInputField borderColor="black" borderWidth="2px" />
                            <PinInputField borderColor="black" borderWidth="2px" />
                            <PinInputField borderColor="black" borderWidth="2px" />
                            <PinInputField borderColor="black" borderWidth="2px" />
                          </PinInput>
                        </HStack>

                        <VStack spacing={3}>
                          <Button
                            variant="solid"
                            size="lg"
                            width="full"
                            onClick={handleVerifySMS}
                            isLoading={loading}
                            isDisabled={smsCode.length !== 6}
                          >
                            Verify & Enable 2FA
                          </Button>

                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={handleSendSMSCode}
                            isLoading={loading}
                          >
                            Resend Code
                          </Button>
                        </VStack>
                      </Box>
                    )}
                  </VStack>
                </TabPanel>
              </TabPanels>
            </Tabs>
          )}
        </ModalBody>
      </ModalContent>
    </Modal>
  );
};

export default TwoFactorAuth;
