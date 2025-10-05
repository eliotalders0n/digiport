import React, { useState } from 'react';
import {
  Box,
  Container,
  Input,
  InputGroup,
  InputLeftElement,
  InputRightElement,
  Button,
  Text,
  IconButton,
  FormControl,
  FormLabel,
  Stack,
  Image,
  useToast,
  Link as ChakraLink,
} from '@chakra-ui/react';
import { LockIcon, EmailIcon } from '@chakra-ui/icons';
import { FaUserAlt } from 'react-icons/fa';
import { HiEye, HiEyeOff } from 'react-icons/hi';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { doc, setDoc } from 'firebase/firestore';
import { db } from '../firebaseConfig';

const AccountCreationPage = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [loading, setLoading] = useState(false);
  const { signup } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();

  const handleShowClick = () => setShowPassword(!showPassword);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.fullName || !formData.email || !formData.password || !formData.confirmPassword) {
      toast({
        title: 'Error',
        description: 'Please fill in all fields',
        status: 'error',
        duration: 3000,
        isClosable: true,
      });
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      toast({
        title: 'Error',
        description: 'Passwords do not match',
        status: 'error',
        duration: 3000,
        isClosable: true,
      });
      return;
    }

    if (formData.password.length < 6) {
      toast({
        title: 'Error',
        description: 'Password must be at least 6 characters',
        status: 'error',
        duration: 3000,
        isClosable: true,
      });
      return;
    }

    try {
      setLoading(true);
      const userCredential = await signup(formData.email, formData.password);

      // Create user profile in Firestore
      await setDoc(doc(db, 'users', userCredential.user.uid), {
        fullName: formData.fullName,
        email: formData.email,
        createdAt: new Date().toISOString(),
      });

      toast({
        title: 'Success',
        description: 'Account created successfully',
        status: 'success',
        duration: 3000,
        isClosable: true,
      });
      navigate('/');
    } catch (error) {
      toast({
        title: 'Sign Up Failed',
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
    <Box
      minH="100vh"
      bgGradient="linear(to-br, purple.500, pink.500, orange.500)"
      display="flex"
      justifyContent="center"
      alignItems="center"
      position="relative"
      overflow="hidden"
    >
      {/* Animated background elements */}
      <Box
        position="absolute"
        top="-10%"
        left="-5%"
        width="400px"
        height="400px"
        borderRadius="full"
        bgGradient="radial(pink.400, transparent)"
        opacity="0.3"
        filter="blur(60px)"
        animation="float 8s ease-in-out infinite"
      />
      <Box
        position="absolute"
        bottom="-10%"
        right="-5%"
        width="500px"
        height="500px"
        borderRadius="full"
        bgGradient="radial(orange.400, transparent)"
        opacity="0.3"
        filter="blur(80px)"
        animation="float 6s ease-in-out infinite"
      />

      <Container maxW="md" p={6}>
        <Box
          bg="whiteAlpha.100"
          backdropFilter="blur(20px)"
          borderRadius="3xl"
          p={8}
          boxShadow="2xl"
          border="1px solid"
          borderColor="whiteAlpha.200"
          transition="all 0.3s ease"
          _hover={{
            transform: 'translateY(-4px)',
            boxShadow: '3xl',
          }}
        >
          <Box textAlign="center" mb={6}>
            <Image
              src="/assets/R.png"
              alt="Passport Logo"
              width="100px"
              height="100px"
              mx="auto"
              mb={3}
              filter="drop-shadow(0 4px 8px rgba(0,0,0,0.2))"
            />
            <Text
              color="white"
              fontSize="xl"
              fontWeight="bold"
              textShadow="0 2px 10px rgba(0,0,0,0.3)"
            >
              REPUBLIC OF ZAMBIA
            </Text>
          </Box>

          <form onSubmit={handleSubmit}>
            <Stack spacing={5}>
              <Box textAlign="center" mb={2}>
                <Text fontSize="2xl" color="white" fontWeight="bold">
                  Create Account
                </Text>
                <Text fontSize="sm" color="whiteAlpha.800">
                  Register for your digital passport
                </Text>
              </Box>

              <FormControl isRequired>
                <FormLabel color="whiteAlpha.900" fontWeight="medium" fontSize="sm">
                  Full Name
                </FormLabel>
                <InputGroup size="lg">
                  <InputLeftElement pointerEvents="none">
                    <FaUserAlt color="rgba(255,255,255,0.5)" />
                  </InputLeftElement>
                  <Input
                    type="text"
                    name="fullName"
                    placeholder="Enter your full name"
                    value={formData.fullName}
                    onChange={handleChange}
                    color="white"
                    bg="whiteAlpha.100"
                    border="1px solid"
                    borderColor="whiteAlpha.200"
                    focusBorderColor="white"
                    _hover={{ bg: 'whiteAlpha.200' }}
                    _focus={{ bg: 'whiteAlpha.200', boxShadow: '0 0 0 3px rgba(255,255,255,0.1)' }}
                    _placeholder={{ color: 'whiteAlpha.600' }}
                  />
                </InputGroup>
              </FormControl>

              <FormControl isRequired>
                <FormLabel color="whiteAlpha.900" fontWeight="medium" fontSize="sm">
                  Email
                </FormLabel>
                <InputGroup size="lg">
                  <InputLeftElement pointerEvents="none">
                    <EmailIcon color="rgba(255,255,255,0.5)" />
                  </InputLeftElement>
                  <Input
                    type="email"
                    name="email"
                    placeholder="Enter your email"
                    value={formData.email}
                    onChange={handleChange}
                    color="white"
                    bg="whiteAlpha.100"
                    border="1px solid"
                    borderColor="whiteAlpha.200"
                    focusBorderColor="white"
                    _hover={{ bg: 'whiteAlpha.200' }}
                    _focus={{ bg: 'whiteAlpha.200', boxShadow: '0 0 0 3px rgba(255,255,255,0.1)' }}
                    _placeholder={{ color: 'whiteAlpha.600' }}
                  />
                </InputGroup>
              </FormControl>

              <FormControl isRequired>
                <FormLabel color="whiteAlpha.900" fontWeight="medium" fontSize="sm">
                  Password
                </FormLabel>
                <InputGroup size="lg">
                  <InputLeftElement pointerEvents="none">
                    <LockIcon color="rgba(255,255,255,0.5)" />
                  </InputLeftElement>
                  <Input
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    placeholder="Create password (min. 6 characters)"
                    value={formData.password}
                    onChange={handleChange}
                    color="white"
                    bg="whiteAlpha.100"
                    border="1px solid"
                    borderColor="whiteAlpha.200"
                    focusBorderColor="white"
                    _hover={{ bg: 'whiteAlpha.200' }}
                    _focus={{ bg: 'whiteAlpha.200', boxShadow: '0 0 0 3px rgba(255,255,255,0.1)' }}
                    _placeholder={{ color: 'whiteAlpha.600' }}
                  />
                  <InputRightElement>
                    <IconButton
                      variant="ghost"
                      icon={showPassword ? <HiEyeOff color="white" /> : <HiEye color="white" />}
                      onClick={handleShowClick}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      _hover={{ bg: 'whiteAlpha.200' }}
                    />
                  </InputRightElement>
                </InputGroup>
              </FormControl>

              <FormControl isRequired>
                <FormLabel color="whiteAlpha.900" fontWeight="medium" fontSize="sm">
                  Confirm Password
                </FormLabel>
                <InputGroup size="lg">
                  <InputLeftElement pointerEvents="none">
                    <LockIcon color="rgba(255,255,255,0.5)" />
                  </InputLeftElement>
                  <Input
                    type={showPassword ? 'text' : 'password'}
                    name="confirmPassword"
                    placeholder="Confirm password"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    color="white"
                    bg="whiteAlpha.100"
                    border="1px solid"
                    borderColor="whiteAlpha.200"
                    focusBorderColor="white"
                    _hover={{ bg: 'whiteAlpha.200' }}
                    _focus={{ bg: 'whiteAlpha.200', boxShadow: '0 0 0 3px rgba(255,255,255,0.1)' }}
                    _placeholder={{ color: 'whiteAlpha.600' }}
                  />
                </InputGroup>
              </FormControl>

              <Button
                type="submit"
                variant="gradient"
                size="lg"
                width="full"
                isLoading={loading}
                fontSize="md"
                fontWeight="bold"
                mt={2}
              >
                Create Account
              </Button>

              <Text color="whiteAlpha.900" fontSize="sm" textAlign="center">
                Already have an account?{' '}
                <ChakraLink
                  as={Link}
                  to="/login"
                  color="white"
                  fontWeight="bold"
                  _hover={{ textDecoration: 'underline' }}
                >
                  Sign In
                </ChakraLink>
              </Text>
            </Stack>
          </form>
        </Box>
      </Container>
    </Box>
  );
};

export default AccountCreationPage;
