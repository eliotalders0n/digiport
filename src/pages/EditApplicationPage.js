import React, { useState, useEffect } from 'react';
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
} from '@chakra-ui/react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { db } from '../firebaseConfig';

const EditApplicationPage = () => {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [fetchingData, setFetchingData] = useState(true);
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

  const { applicationId } = useParams();
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();
  const cardBg = useColorModeValue('white', 'gray.700');

  useEffect(() => {
    fetchApplicationData();
    // eslint-disable-next-line
  }, [applicationId]);

  const fetchApplicationData = async () => {
    try {
      const appDoc = await getDoc(doc(db, 'applications', applicationId));

      if (!appDoc.exists()) {
        toast({
          title: 'Error',
          description: 'Application not found',
          status: 'error',
          duration: 3000,
          isClosable: true,
        });
        navigate('/track-application');
        return;
      }

      const appData = appDoc.data();

      // Check if user owns this application
      if (appData.userId !== currentUser.uid) {
        toast({
          title: 'Unauthorized',
          description: 'You do not have permission to edit this application',
          status: 'error',
          duration: 3000,
          isClosable: true,
        });
        navigate('/track-application');
        return;
      }

      // Only allow editing if status is pending
      if (appData.status !== 'pending') {
        toast({
          title: 'Cannot Edit',
          description: `Applications with status "${appData.status}" cannot be edited`,
          status: 'warning',
          duration: 5000,
          isClosable: true,
        });
        navigate('/track-application');
        return;
      }

      setFormData({
        fullName: appData.fullName || '',
        dateOfBirth: appData.dateOfBirth || '',
        placeOfBirth: appData.placeOfBirth || '',
        nationality: appData.nationality || 'Zambian',
        gender: appData.gender || '',
        phoneNumber: appData.phoneNumber || '',
        address: appData.address || '',
        passportType: appData.passportType || '32-page',
      });
    } catch (error) {
      console.error('Error fetching application:', error);
      toast({
        title: 'Error',
        description: 'Failed to load application data',
        status: 'error',
        duration: 3000,
        isClosable: true,
      });
      navigate('/track-application');
    } finally {
      setFetchingData(false);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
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
      await updateDoc(doc(db, 'applications', applicationId), {
        ...formData,
        updatedAt: new Date().toISOString(),
      });

      toast({
        title: 'Success',
        description: 'Your application has been updated successfully',
        status: 'success',
        duration: 5000,
        isClosable: true,
      });
      navigate('/track-application');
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

  if (fetchingData) {
    return (
      <Container maxW="md" p={4} minH="100vh" mb="80px">
        <Box bg={cardBg} p={6} rounded="xl" shadow="md" textAlign="center">
          <Text>Loading application data...</Text>
        </Box>
      </Container>
    );
  }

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
          <Heading size="md" mt={4}>Edit Application</Heading>
          <Text fontSize="sm" color="gray.500">Step {step} of 3</Text>
        </Box>

        <Progress value={(step / 3) * 100} colorScheme="teal" mb={6} rounded="full" />

        <VStack spacing={4} align="stretch">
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

              <VStack spacing={2}>
                <Button colorScheme="teal" onClick={handleNext} width="full">
                  Next
                </Button>
                <Button variant="outline" onClick={() => navigate('/track-application')} width="full">
                  Cancel
                </Button>
              </VStack>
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
                  Review Changes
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
                  Update Application
                </Button>
                <Button variant="outline" onClick={handleBack} width="full">
                  Back
                </Button>
              </VStack>
            </>
          )}
        </VStack>
      </Box>
    </Container>
  );
};

export default EditApplicationPage;
