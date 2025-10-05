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
  Heading,
  IconButton,
  FormControl,
  FormLabel,
  Stack,
  Image,
  useToast,
  Link as ChakraLink,
} from '@chakra-ui/react';
import { LockIcon } from '@chakra-ui/icons';
import { FaUserAlt } from 'react-icons/fa';
import { HiEye, HiEyeOff } from 'react-icons/hi';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const LoginPage = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();

  const handleShowClick = () => setShowPassword(!showPassword);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!email || !password) {
      toast({
        title: 'Error',
        description: 'Please fill in all fields',
        status: 'error',
        duration: 3000,
        isClosable: true,
      });
      return;
    }

    try {
      setLoading(true);
      await login(email, password);
      toast({
        title: 'Success',
        description: 'Logged in successfully',
        status: 'success',
        duration: 3000,
        isClosable: true,
      });
      navigate('/');
    } catch (error) {
      toast({
        title: 'Login Failed',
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
      bg="white"
      display="flex"
      justifyContent="center"
      alignItems="center"
    >

      <Container maxW="md" p={6}>
        <Box
          bg="white"
          borderRadius="2xl"
          p={10}
          border="2px solid"
          borderColor="black"
        >
          <Box textAlign="center" mb={10}>
            <Image
              src="/assets/R.png"
              alt="Passport Logo"
              width="80px"
              height="80px"
              mx="auto"
              mb={4}
            />
            <Heading
              color="black"
              fontSize="2xl"
              fontWeight="black"
              mb={1}
              letterSpacing="tight"
            >
              REPUBLIC OF ZAMBIA
            </Heading>
            <Text color="gray.600" fontSize="sm" fontWeight="medium">
              Digital Passport Portal
            </Text>
          </Box>

          <form onSubmit={handleSubmit}>
            <Stack spacing={5}>
              <Heading fontSize="lg" color="black" textAlign="center" mb={2} fontWeight="bold">
                Sign In
              </Heading>

              <FormControl isRequired>
                <FormLabel color="black" fontWeight="semibold" fontSize="sm">Email</FormLabel>
                <InputGroup size="lg">
                  <InputLeftElement pointerEvents="none">
                    <FaUserAlt color="gray" />
                  </InputLeftElement>
                  <Input
                    type="email"
                    placeholder="Enter your email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </InputGroup>
              </FormControl>

              <FormControl isRequired>
                <FormLabel color="black" fontWeight="semibold" fontSize="sm">Password</FormLabel>
                <InputGroup size="lg">
                  <InputLeftElement pointerEvents="none">
                    <LockIcon color="gray" />
                  </InputLeftElement>
                  <Input
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                  <InputRightElement>
                    <IconButton
                      variant="ghost"
                      size="sm"
                      icon={showPassword ? <HiEyeOff /> : <HiEye />}
                      onClick={handleShowClick}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    />
                  </InputRightElement>
                </InputGroup>
              </FormControl>

              <ChakraLink
                as={Link}
                to="/forgot-password"
                color="black"
                fontSize="sm"
                textAlign="right"
                fontWeight="medium"
                _hover={{ textDecoration: 'underline' }}
              >
                Forgot password?
              </ChakraLink>

              <Button
                type="submit"
                variant="solid"
                size="lg"
                width="full"
                isLoading={loading}
              >
                Sign In
              </Button>

              <Text color="gray.600" fontSize="sm" textAlign="center">
                Don't have an account?{' '}
                <ChakraLink
                  as={Link}
                  to="/create-account"
                  color="black"
                  fontWeight="bold"
                  _hover={{ textDecoration: 'underline' }}
                >
                  Create Account
                </ChakraLink>
              </Text>
            </Stack>
          </form>
        </Box>
      </Container>
    </Box>
  );
};

export default LoginPage;
