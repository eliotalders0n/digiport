import React from 'react';
import {
  Box,
  Container,
  Input,
  Button,
  Text,
  FormControl,
  FormLabel,
  Stack,
  Image,
  useToast,
  Link as ChakraLink,
  FormErrorMessage,
} from '@chakra-ui/react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { passwordResetSchema } from '../utils/validationSchemas';
import { usePasswordReset } from '../hooks/usePasswordReset';

const ForgotPasswordPage = () => {
  const { resetPassword, loading } = usePasswordReset();
  const navigate = useNavigate();
  const toast = useToast();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(passwordResetSchema),
  });

  const onSubmit = async (data) => {
    const result = await resetPassword(data.email);

    if (result.success) {
      toast({
        title: 'Email Sent',
        description: 'Password reset link has been sent to your email',
        status: 'success',
        duration: 5000,
        isClosable: true,
      });
      setTimeout(() => navigate('/login'), 2000);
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
    <Box minH="100vh" bg="gray.800" display="flex" justifyContent="center" alignItems="center">
      <Container maxW="sm" p={6}>
        <Box textAlign="center" mb={4}>
          <Image src="/assets/R.png" alt="Passport Logo" width="100%" height="100%" />
          <Text color="teal.400" fontSize="lg" fontWeight="bold">
            REPUBLIC OF ZAMBIA
          </Text>
        </Box>

        <form onSubmit={handleSubmit(onSubmit)}>
          <Stack spacing={6}>
            <Text fontSize="20px" color="white" textAlign="center">
              Reset Password
            </Text>
            <Text fontSize="sm" color="gray.500" textAlign="center">
              Enter your email to receive a password reset link
            </Text>

            <FormControl isInvalid={errors.email}>
              <FormLabel color="gray.300">Email Address</FormLabel>
              <Input
                {...register('email')}
                type="email"
                placeholder="Enter your email"
                color="gray.300"
                focusBorderColor="teal.400"
                _placeholder={{ color: 'gray.500' }}
              />
              <FormErrorMessage>{errors.email?.message}</FormErrorMessage>
            </FormControl>

            <Button
              type="submit"
              bg="teal.500"
              size="lg"
              width="full"
              _hover={{ bg: 'teal.600' }}
              color='white'
              isLoading={loading}
            >
              Send Reset Link
            </Button>

            <Text color="gray.400" fontSize="sm" textAlign="center">
              Remember your password?{' '}
              <ChakraLink as={Link} to="/login" color="teal.400">
                Login
              </ChakraLink>
            </Text>
          </Stack>
        </form>
      </Container>
    </Box>
  );
};

export default ForgotPasswordPage;
