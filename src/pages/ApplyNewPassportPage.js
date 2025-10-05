import React, { useState } from 'react';
import {
  Box,
  Container,
  VStack,
  FormControl,
  FormLabel,
  Input,
  Select,
  Button,
  Heading,
  Text,
  useToast,
  Image,
  Progress,
  useColorModeValue,
  useDisclosure,
  HStack,
  Badge,
} from '@chakra-ui/react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { collection, addDoc } from 'firebase/firestore';
import { db } from '../firebaseConfig';
import AIDocumentScanner from '../components/AIDocumentScanner';
import { Sparkles } from 'lucide-react';
import aiService from '../services/aiService';

const ApplyNewPassportPage = () => {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    fullName: '',
    dateOfBirth: '',
    placeOfBirth: '',
    nationality: 'Zambian',
    gender: '',
    phoneNumber: '',
    address: '',
    passportType: '32-page',
  });

  const { currentUser } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();
  const cardBg = useColorModeValue('white', 'gray.700');
  const { isOpen: scannerOpen, onOpen: onScannerOpen, onClose: onScannerClose } = useDisclosure();
  const [autoFilled, setAutoFilled] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleAIScanComplete = async (scanData) => {
    if (scanData.extractedData && !scanData.extractedData.error) {
      const extracted = scanData.extractedData;

      // Auto-fill form with AI extracted data
      setFormData({
        ...formData,
        fullName: extracted.fullName || formData.fullName,
        dateOfBirth: extracted.dateOfBirth || formData.dateOfBirth,
        placeOfBirth: extracted.placeOfBirth || formData.placeOfBirth,
        gender: extracted.gender || formData.gender,
        address: extracted.address || formData.address,
      });

      setAutoFilled(true);

      toast({
        title: '🤖 AI Auto-Fill Complete!',
        description: 'Form filled with data from your document. Please review and complete remaining fields.',
        status: 'success',
        duration: 5000,
        isClosable: true,
      });

      // Validate with AI
      try {
        const validation = await aiService.validateApplication({
          ...formData,
          fullName: extracted.fullName || formData.fullName,
          dateOfBirth: extracted.dateOfBirth || formData.dateOfBirth,
        });

        if (!validation.isValid && validation.issues?.length > 0) {
          toast({
            title: '⚠️ AI Detected Issues',
            description: validation.issues[0],
            status: 'warning',
            duration: 5000,
            isClosable: true,
          });
        }
      } catch (error) {
        console.error('AI validation error:', error);
      }
    }

    onScannerClose();
  };

  const handleNext = () => {
    if (step === 1) {
      if (!formData.fullName || !formData.dateOfBirth || !formData.placeOfBirth) {
        toast({
          title: 'Error',
          description: 'Please fill in all required fields',
          status: 'error',
          duration: 3000,
          isClosable: true,
        });
        return;
      }
    }
    if (step === 2) {
      if (!formData.gender || !formData.phoneNumber || !formData.address) {
        toast({
          title: 'Error',
          description: 'Please fill in all required fields',
          status: 'error',
          duration: 3000,
          isClosable: true,
        });
        return;
      }
    }
    setStep(step + 1);
  };

  const handleBack = () => {
    setStep(step - 1);
  };

  const handleSubmit = async () => {
    try {
      setLoading(true);
      await addDoc(collection(db, 'applications'), {
        ...formData,
        userId: currentUser.uid,
        type: 'New Passport',
        status: 'pending',
        createdAt: new Date().toISOString(),
      });

      toast({
        title: 'Success',
        description: 'Your passport application has been submitted',
        status: 'success',
        duration: 5000,
        isClosable: true,
      });
      navigate('/confirmation');
    } catch (error) {
      toast({
        title: 'Error',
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
    <Container maxW="md" p={4} minH="100vh" mb="80px">
      <Box bg={cardBg} p={6} rounded="xl" shadow="md">
        <Box textAlign="center" mb={6}>
          <Image
            src="https://firebasestorage.googleapis.com/v0/b/digiport-dc.appspot.com/o/R.png?alt=media&token=7507c4fc-4c95-49e6-af0a-bc9ae76f2b50"
            alt="Passport"
            maxH="80px"
            mx="auto"
          />
          <Heading size="md" mt={4}>Apply for New Passport</Heading>
          <Text fontSize="sm" color="gray.500">Step {step} of 3</Text>
        </Box>

        <Progress value={(step / 3) * 100} colorScheme="teal" mb={6} rounded="full" />

        {/* AI Auto-Fill Badge */}
        {autoFilled && (
          <Badge colorScheme="green" fontSize="sm" mb={4}>
            <HStack spacing={1}>
              <Sparkles size={14} />
              <Text>AI Auto-Filled</Text>
            </HStack>
          </Badge>
        )}

        <VStack spacing={4} align="stretch">
          {/* AI Quick Fill Button */}
          {step === 1 && (
            <Button
              leftIcon={<Sparkles size={16} />}
              variant="outline"
              onClick={onScannerOpen}
              size="sm"
              borderColor="black"
              borderWidth="2px"
              _hover={{ bg: 'gray.100' }}
            >
              🤖 AI Quick Fill from ID
            </Button>
          )}

          {/* Step 1: Personal Information */}
          {step === 1 && (
            <>
              <FormControl isRequired>
                <FormLabel>Full Name</FormLabel>
                <Input
                  name="fullName"
                  value={formData.fullName}
                  onChange={handleChange}
                  placeholder="Enter full name as per ID"
                />
              </FormControl>

              <FormControl isRequired>
                <FormLabel>Date of Birth</FormLabel>
                <Input
                  type="date"
                  name="dateOfBirth"
                  value={formData.dateOfBirth}
                  onChange={handleChange}
                />
              </FormControl>

              <FormControl isRequired>
                <FormLabel>Place of Birth</FormLabel>
                <Input
                  name="placeOfBirth"
                  value={formData.placeOfBirth}
                  onChange={handleChange}
                  placeholder="City, Country"
                />
              </FormControl>

              <FormControl>
                <FormLabel>Nationality</FormLabel>
                <Input
                  name="nationality"
                  value={formData.nationality}
                  onChange={handleChange}
                  isReadOnly
                />
              </FormControl>

              <Button colorScheme="teal" onClick={handleNext}>
                Next
              </Button>
            </>
          )}

          {/* Step 2: Contact Information */}
          {step === 2 && (
            <>
              <FormControl isRequired>
                <FormLabel>Gender</FormLabel>
                <Select
                  name="gender"
                  value={formData.gender}
                  onChange={handleChange}
                  placeholder="Select gender"
                >
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </Select>
              </FormControl>

              <FormControl isRequired>
                <FormLabel>Phone Number</FormLabel>
                <Input
                  name="phoneNumber"
                  value={formData.phoneNumber}
                  onChange={handleChange}
                  placeholder="+260"
                />
              </FormControl>

              <FormControl isRequired>
                <FormLabel>Address</FormLabel>
                <Input
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                  placeholder="Full address"
                />
              </FormControl>

              <FormControl>
                <FormLabel>Passport Type</FormLabel>
                <Select
                  name="passportType"
                  value={formData.passportType}
                  onChange={handleChange}
                >
                  <option value="32-page">32-page Ordinary Passport</option>
                  <option value="64-page">64-page Ordinary Passport</option>
                </Select>
              </FormControl>

              <VStack spacing={2}>
                <Button colorScheme="teal" onClick={handleNext} width="full">
                  Review Application
                </Button>
                <Button variant="outline" onClick={handleBack} width="full">
                  Back
                </Button>
              </VStack>
            </>
          )}

          {/* Step 3: Review */}
          {step === 3 && (
            <>
              <Box p={4} bg="gray.50" rounded="md">
                <VStack spacing={2} align="stretch">
                  <Text><strong>Full Name:</strong> {formData.fullName}</Text>
                  <Text><strong>Date of Birth:</strong> {formData.dateOfBirth}</Text>
                  <Text><strong>Place of Birth:</strong> {formData.placeOfBirth}</Text>
                  <Text><strong>Nationality:</strong> {formData.nationality}</Text>
                  <Text><strong>Gender:</strong> {formData.gender}</Text>
                  <Text><strong>Phone:</strong> {formData.phoneNumber}</Text>
                  <Text><strong>Address:</strong> {formData.address}</Text>
                  <Text><strong>Passport Type:</strong> {formData.passportType}</Text>
                </VStack>
              </Box>

              <VStack spacing={2}>
                <Button
                  colorScheme="teal"
                  onClick={handleSubmit}
                  isLoading={loading}
                  width="full"
                >
                  Submit Application
                </Button>
                <Button variant="outline" onClick={handleBack} width="full">
                  Back
                </Button>
              </VStack>
            </>
          )}
        </VStack>
      </Box>

      {/* AI Document Scanner Modal */}
      <AIDocumentScanner
        isOpen={scannerOpen}
        onClose={onScannerClose}
        onScanComplete={handleAIScanComplete}
      />
    </Container>
  );
};

export default ApplyNewPassportPage;
