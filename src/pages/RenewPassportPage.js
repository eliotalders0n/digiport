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
} from '@chakra-ui/react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { collection, addDoc } from 'firebase/firestore';
import { db } from '../firebaseConfig';

const RenewPassportPage = () => {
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
    currentPassportNumber: '',
    passportIssueDate: '',
    passportExpiryDate: '',
    reasonForRenewal: 'expired',
  });

  const { currentUser } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();
  const cardBg = useColorModeValue('white', 'gray.700');

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleNext = () => {
    if (step === 1) {
      if (!formData.currentPassportNumber || !formData.passportExpiryDate) {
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
    if (step === 3) {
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
        type: 'Passport Renewal',
        status: 'pending',
        createdAt: new Date().toISOString(),
      });

      toast({
        title: 'Success',
        description: 'Your passport renewal application has been submitted',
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
    <Container maxW="md" p={{ base: 3, md: 4 }} minH="100vh" mb="80px">
      <Box bg={cardBg} p={{ base: 4, md: 6 }} rounded="xl" shadow="md">
        <Box textAlign="center" mb={{ base: 4, md: 6 }}>
          <Image
            src="https://firebasestorage.googleapis.com/v0/b/digiport-dc.appspot.com/o/R.png?alt=media&token=7507c4fc-4c95-49e6-af0a-bc9ae76f2b50"
            alt="Passport"
            maxH={{ base: "60px", md: "80px" }}
            mx="auto"
          />
          <Heading size={{ base: "sm", md: "md" }} mt={4}>Renew Passport</Heading>
          <Text fontSize={{ base: "xs", md: "sm" }} color="gray.500">Step {step} of 4</Text>
        </Box>

        <Progress value={(step / 4) * 100} colorScheme="teal" mb={{ base: 4, md: 6 }} rounded="full" />

        <VStack spacing={{ base: 3, md: 4 }} align="stretch">
          {/* Step 1: Current Passport Information */}
          {step === 1 && (
            <>
              <FormControl isRequired>
                <FormLabel fontSize={{ base: "sm", md: "md" }}>Current Passport Number</FormLabel>
                <Input
                  name="currentPassportNumber"
                  value={formData.currentPassportNumber}
                  onChange={handleChange}
                  placeholder="e.g., ZN1234567"
                  size={{ base: "md", md: "lg" }}
                />
              </FormControl>

              <FormControl isRequired>
                <FormLabel fontSize={{ base: "sm", md: "md" }}>Passport Issue Date</FormLabel>
                <Input
                  type="date"
                  name="passportIssueDate"
                  value={formData.passportIssueDate}
                  onChange={handleChange}
                  size={{ base: "md", md: "lg" }}
                />
              </FormControl>

              <FormControl isRequired>
                <FormLabel fontSize={{ base: "sm", md: "md" }}>Passport Expiry Date</FormLabel>
                <Input
                  type="date"
                  name="passportExpiryDate"
                  value={formData.passportExpiryDate}
                  onChange={handleChange}
                  size={{ base: "md", md: "lg" }}
                />
              </FormControl>

              <FormControl isRequired>
                <FormLabel fontSize={{ base: "sm", md: "md" }}>Reason for Renewal</FormLabel>
                <Select
                  name="reasonForRenewal"
                  value={formData.reasonForRenewal}
                  onChange={handleChange}
                  size={{ base: "md", md: "lg" }}
                >
                  <option value="expired">Passport Expired</option>
                  <option value="expiring-soon">Expiring Soon (within 6 months)</option>
                  <option value="full">No Blank Pages</option>
                  <option value="damaged">Damaged Passport</option>
                  <option value="lost">Lost/Stolen Passport</option>
                </Select>
              </FormControl>

              <Button colorScheme="teal" onClick={handleNext} size={{ base: "md", md: "lg" }}>
                Next
              </Button>
            </>
          )}

          {/* Step 2: Personal Information */}
          {step === 2 && (
            <>
              <FormControl isRequired>
                <FormLabel fontSize={{ base: "sm", md: "md" }}>Full Name</FormLabel>
                <Input
                  name="fullName"
                  value={formData.fullName}
                  onChange={handleChange}
                  placeholder="Enter full name as per current passport"
                  size={{ base: "md", md: "lg" }}
                />
              </FormControl>

              <FormControl isRequired>
                <FormLabel fontSize={{ base: "sm", md: "md" }}>Date of Birth</FormLabel>
                <Input
                  type="date"
                  name="dateOfBirth"
                  value={formData.dateOfBirth}
                  onChange={handleChange}
                  size={{ base: "md", md: "lg" }}
                />
              </FormControl>

              <FormControl isRequired>
                <FormLabel fontSize={{ base: "sm", md: "md" }}>Place of Birth</FormLabel>
                <Input
                  name="placeOfBirth"
                  value={formData.placeOfBirth}
                  onChange={handleChange}
                  placeholder="City, Country"
                  size={{ base: "md", md: "lg" }}
                />
              </FormControl>

              <FormControl>
                <FormLabel fontSize={{ base: "sm", md: "md" }}>Nationality</FormLabel>
                <Input
                  name="nationality"
                  value={formData.nationality}
                  onChange={handleChange}
                  isReadOnly
                  size={{ base: "md", md: "lg" }}
                />
              </FormControl>

              <VStack spacing={2}>
                <Button colorScheme="teal" onClick={handleNext} width="full" size={{ base: "md", md: "lg" }}>
                  Next
                </Button>
                <Button variant="outline" onClick={handleBack} width="full" size={{ base: "md", md: "lg" }}>
                  Back
                </Button>
              </VStack>
            </>
          )}

          {/* Step 3: Contact Information */}
          {step === 3 && (
            <>
              <FormControl isRequired>
                <FormLabel fontSize={{ base: "sm", md: "md" }}>Gender</FormLabel>
                <Select
                  name="gender"
                  value={formData.gender}
                  onChange={handleChange}
                  placeholder="Select gender"
                  size={{ base: "md", md: "lg" }}
                >
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </Select>
              </FormControl>

              <FormControl isRequired>
                <FormLabel fontSize={{ base: "sm", md: "md" }}>Phone Number</FormLabel>
                <Input
                  name="phoneNumber"
                  value={formData.phoneNumber}
                  onChange={handleChange}
                  placeholder="+260"
                  size={{ base: "md", md: "lg" }}
                />
              </FormControl>

              <FormControl isRequired>
                <FormLabel fontSize={{ base: "sm", md: "md" }}>Address</FormLabel>
                <Input
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                  placeholder="Full address"
                  size={{ base: "md", md: "lg" }}
                />
              </FormControl>

              <FormControl>
                <FormLabel fontSize={{ base: "sm", md: "md" }}>New Passport Type</FormLabel>
                <Select
                  name="passportType"
                  value={formData.passportType}
                  onChange={handleChange}
                  size={{ base: "md", md: "lg" }}
                >
                  <option value="32-page">32-page Ordinary Passport</option>
                  <option value="64-page">64-page Ordinary Passport</option>
                </Select>
              </FormControl>

              <VStack spacing={2}>
                <Button colorScheme="teal" onClick={handleNext} width="full" size={{ base: "md", md: "lg" }}>
                  Review Application
                </Button>
                <Button variant="outline" onClick={handleBack} width="full" size={{ base: "md", md: "lg" }}>
                  Back
                </Button>
              </VStack>
            </>
          )}

          {/* Step 4: Review */}
          {step === 4 && (
            <>
              <Box p={{ base: 3, md: 4 }} bg="gray.50" rounded="md">
                <VStack spacing={2} align="stretch">
                  <Text fontWeight="bold" fontSize={{ base: "sm", md: "md" }} mb={2}>Current Passport</Text>
                  <Text fontSize={{ base: "xs", md: "sm" }}>
                    <strong>Passport Number:</strong> {formData.currentPassportNumber}
                  </Text>
                  <Text fontSize={{ base: "xs", md: "sm" }}>
                    <strong>Expiry Date:</strong> {formData.passportExpiryDate}
                  </Text>
                  <Text fontSize={{ base: "xs", md: "sm" }}>
                    <strong>Reason:</strong> {formData.reasonForRenewal}
                  </Text>

                  <Text fontWeight="bold" fontSize={{ base: "sm", md: "md" }} mt={3} mb={2}>Personal Information</Text>
                  <Text fontSize={{ base: "xs", md: "sm" }}>
                    <strong>Full Name:</strong> {formData.fullName}
                  </Text>
                  <Text fontSize={{ base: "xs", md: "sm" }}>
                    <strong>Date of Birth:</strong> {formData.dateOfBirth}
                  </Text>
                  <Text fontSize={{ base: "xs", md: "sm" }}>
                    <strong>Place of Birth:</strong> {formData.placeOfBirth}
                  </Text>
                  <Text fontSize={{ base: "xs", md: "sm" }}>
                    <strong>Nationality:</strong> {formData.nationality}
                  </Text>
                  <Text fontSize={{ base: "xs", md: "sm" }}>
                    <strong>Gender:</strong> {formData.gender}
                  </Text>

                  <Text fontWeight="bold" fontSize={{ base: "sm", md: "md" }} mt={3} mb={2}>Contact Information</Text>
                  <Text fontSize={{ base: "xs", md: "sm" }}>
                    <strong>Phone:</strong> {formData.phoneNumber}
                  </Text>
                  <Text fontSize={{ base: "xs", md: "sm" }}>
                    <strong>Address:</strong> {formData.address}
                  </Text>
                  <Text fontSize={{ base: "xs", md: "sm" }}>
                    <strong>New Passport Type:</strong> {formData.passportType}
                  </Text>
                </VStack>
              </Box>

              <VStack spacing={2}>
                <Button
                  colorScheme="teal"
                  onClick={handleSubmit}
                  isLoading={loading}
                  width="full"
                  size={{ base: "md", md: "lg" }}
                >
                  Submit Renewal Application
                </Button>
                <Button variant="outline" onClick={handleBack} width="full" size={{ base: "md", md: "lg" }}>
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

export default RenewPassportPage;
