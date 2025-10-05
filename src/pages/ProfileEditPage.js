import React, { useState, useEffect } from 'react';
import {
  Box,
  Container,
  VStack,
  HStack,
  Button,
  FormControl,
  FormLabel,
  Input,
  Heading,
  useToast,
  Avatar,
  useColorModeValue,
  Divider,
  Text,
} from '@chakra-ui/react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { db } from '../firebaseConfig';
import FileUpload from '../components/FileUpload';
import { DashboardSkeleton } from '../components/LoadingSkeleton';

const ProfileEditPage = () => {
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [photoURL, setPhotoURL] = useState(null);
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();
  const cardBg = useColorModeValue('white', 'gray.700');

  useEffect(() => {
    fetchUserData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUser]);

  const fetchUserData = async () => {
    if (!currentUser) return;

    try {
      const userDoc = await getDoc(doc(db, 'users', currentUser.uid));
      if (userDoc.exists()) {
        const data = userDoc.data();
        setUserData(data);
        setPhotoURL(data.photoURL || null);
      }
    } catch (error) {
      console.error('Error fetching user data:', error);
      toast({
        title: 'Error',
        description: 'Failed to load profile data',
        status: 'error',
        duration: 3000,
        isClosable: true,
      });
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setUserData({ ...userData, [e.target.name]: e.target.value });
  };

  const handlePhotoUpload = (url) => {
    setPhotoURL(url);
  };

  const handleSave = async () => {
    if (!currentUser) return;

    setSaving(true);
    try {
      const updateData = {
        fullName: userData?.fullName || '',
        phoneNumber: userData?.phoneNumber || '',
        address: userData?.address || '',
        dateOfBirth: userData?.dateOfBirth || '',
        nationality: userData?.nationality || 'Zambian',
        updatedAt: new Date().toISOString(),
      };

      if (photoURL) {
        updateData.photoURL = photoURL;
      }

      await updateDoc(doc(db, 'users', currentUser.uid), updateData);

      toast({
        title: 'Success',
        description: 'Profile updated successfully',
        status: 'success',
        duration: 3000,
        isClosable: true,
      });

      setTimeout(() => navigate('/profile-page'), 1000);
    } catch (error) {
      console.error('Save error:', error);
      toast({
        title: 'Error',
        description: error.message || 'Failed to update profile',
        status: 'error',
        duration: 3000,
        isClosable: true,
      });
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <DashboardSkeleton />;

  return (
    <Container maxW="2xl" p={4} mb="80px">
      <VStack spacing={6} align="stretch">
        <Heading size="lg">Edit Profile</Heading>

        <Box bg={cardBg} p={6} rounded="xl" shadow="md">
          <VStack spacing={6} align="stretch">
            {/* Profile Photo */}
            <VStack spacing={4}>
              <Avatar
                size="2xl"
                name={userData?.fullName}
                src={photoURL}
                bg="teal.500"
              />
              <Text fontSize="sm" fontWeight="bold">Profile Photo</Text>
              <FileUpload
                onUploadComplete={handlePhotoUpload}
                acceptedTypes="image/*"
                maxSize={2}
                folder="profile-photos"
              />
            </VStack>

            <Divider />

            {/* Personal Information */}
            <VStack spacing={4} align="stretch">
              <Text fontSize="lg" fontWeight="bold">Personal Information</Text>

              <FormControl isRequired>
                <FormLabel>Full Name</FormLabel>
                <Input
                  name="fullName"
                  value={userData?.fullName || ''}
                  onChange={handleChange}
                  placeholder="Enter full name"
                />
              </FormControl>

              <FormControl>
                <FormLabel>Email</FormLabel>
                <Input
                  value={currentUser?.email || ''}
                  isReadOnly
                  bg="gray.100"
                />
                <Text fontSize="xs" color="gray.500" mt={1}>
                  Email cannot be changed
                </Text>
              </FormControl>

              <FormControl>
                <FormLabel>Phone Number</FormLabel>
                <Input
                  name="phoneNumber"
                  value={userData?.phoneNumber || ''}
                  onChange={handleChange}
                  placeholder="+260"
                />
              </FormControl>

              <FormControl>
                <FormLabel>Address</FormLabel>
                <Input
                  name="address"
                  value={userData?.address || ''}
                  onChange={handleChange}
                  placeholder="Enter address"
                />
              </FormControl>

              <FormControl>
                <FormLabel>Date of Birth</FormLabel>
                <Input
                  name="dateOfBirth"
                  type="date"
                  value={userData?.dateOfBirth || ''}
                  onChange={handleChange}
                />
              </FormControl>

              <FormControl>
                <FormLabel>Nationality</FormLabel>
                <Input
                  name="nationality"
                  value={userData?.nationality || 'Zambian'}
                  onChange={handleChange}
                />
              </FormControl>
            </VStack>

            {/* Action Buttons */}
            <Divider />
            <Text fontSize="sm" color="gray.500">
              Click "Save Changes" to update your profile information
            </Text>
            <HStack spacing={3} pt={2}>
              <Button
                variant="outline"
                onClick={() => navigate('/profile-page')}
                flex={1}
                isDisabled={saving}
              >
                Cancel
              </Button>
              <Button
                colorScheme="teal"
                onClick={handleSave}
                isLoading={saving}
                loadingText="Saving..."
                flex={1}
              >
                Save Changes
              </Button>
            </HStack>
          </VStack>
        </Box>
      </VStack>
    </Container>
  );
};

export default ProfileEditPage;
