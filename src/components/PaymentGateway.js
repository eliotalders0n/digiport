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
  RadioGroup,
  Radio,
  Stack,
  Input,
  FormControl,
  FormLabel,
  useToast,
  Divider,
  HStack,
  Badge,
} from '@chakra-ui/react';
import { loadStripe } from '@stripe/stripe-js';
import { Elements, CardElement, useStripe, useElements } from '@stripe/react-stripe-js';

// Initialize Stripe (use environment variable in production)
const stripePromise = loadStripe(process.env.REACT_APP_STRIPE_PUBLIC_KEY || 'pk_test_placeholder');

// Card payment form component
const CardPaymentForm = ({ amount, onSuccess, onCancel }) => {
  const stripe = useStripe();
  const elements = useElements();
  const [loading, setLoading] = useState(false);
  const toast = useToast();

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!stripe || !elements) {
      return;
    }

    setLoading(true);

    try {
      const cardElement = elements.getElement(CardElement);

      // Create payment method
      const { error, paymentMethod } = await stripe.createPaymentMethod({
        type: 'card',
        card: cardElement,
      });

      if (error) {
        throw new Error(error.message);
      }

      // In production, send paymentMethod.id to your backend
      // For now, simulate success
      toast({
        title: 'Payment Successful',
        description: `Payment of $${amount} processed successfully`,
        status: 'success',
        duration: 5000,
        isClosable: true,
      });

      onSuccess(paymentMethod);
    } catch (error) {
      toast({
        title: 'Payment Failed',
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
    <form onSubmit={handleSubmit}>
      <VStack spacing={4} align="stretch">
        <Box
          p={4}
          border="2px solid"
          borderColor="gray.300"
          borderRadius="lg"
        >
          <CardElement
            options={{
              style: {
                base: {
                  fontSize: '16px',
                  color: '#000',
                  '::placeholder': {
                    color: '#aab7c4',
                  },
                },
                invalid: {
                  color: '#fa755a',
                },
              },
            }}
          />
        </Box>

        <HStack spacing={3}>
          <Button
            type="submit"
            variant="solid"
            size="lg"
            width="full"
            isLoading={loading}
            isDisabled={!stripe}
          >
            Pay ${amount}
          </Button>
          <Button
            variant="outline"
            size="lg"
            onClick={onCancel}
            isDisabled={loading}
          >
            Cancel
          </Button>
        </HStack>
      </VStack>
    </form>
  );
};

// Main payment gateway component
const PaymentGateway = ({ isOpen, onClose, amount, applicationId, onPaymentSuccess }) => {
  const [paymentMethod, setPaymentMethod] = useState('card');
  const [mobileNumber, setMobileNumber] = useState('');
  const [loading, setLoading] = useState(false);
  const toast = useToast();

  const handleMobileMoneyPayment = async () => {
    if (!mobileNumber || mobileNumber.length < 10) {
      toast({
        title: 'Invalid Number',
        description: 'Please enter a valid mobile number',
        status: 'error',
        duration: 3000,
        isClosable: true,
      });
      return;
    }

    setLoading(true);

    try {
      // Simulate mobile money payment
      // In production, integrate with MTN/Airtel API
      await new Promise(resolve => setTimeout(resolve, 2000));

      toast({
        title: 'Payment Initiated',
        description: 'Check your phone to complete the payment',
        status: 'info',
        duration: 5000,
        isClosable: true,
      });

      // Simulate successful payment after 3 seconds
      setTimeout(() => {
        toast({
          title: 'Payment Successful',
          description: `Payment of $${amount} completed via Mobile Money`,
          status: 'success',
          duration: 5000,
          isClosable: true,
        });

        onPaymentSuccess({
          method: paymentMethod,
          amount,
          mobileNumber,
          timestamp: new Date().toISOString(),
        });

        onClose();
      }, 3000);
    } catch (error) {
      toast({
        title: 'Payment Failed',
        description: error.message,
        status: 'error',
        duration: 5000,
        isClosable: true,
      });
    } finally {
      setLoading(false);
    }
  };

  const handleCardPaymentSuccess = (paymentMethod) => {
    onPaymentSuccess({
      method: 'card',
      amount,
      paymentMethodId: paymentMethod.id,
      timestamp: new Date().toISOString(),
    });
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} size="lg" isCentered>
      <ModalOverlay backdropFilter="blur(4px)" />
      <ModalContent border="2px solid black" borderRadius="xl">
        <ModalHeader borderBottom="2px solid" borderColor="gray.200">
          <Text fontSize="xl" fontWeight="black">Complete Payment</Text>
          <Text fontSize="sm" fontWeight="normal" color="gray.600" mt={1}>
            Application ID: {applicationId}
          </Text>
        </ModalHeader>
        <ModalCloseButton />
        <ModalBody py={6}>
          <VStack spacing={6} align="stretch">
            {/* Amount Display */}
            <Box
              p={4}
              bg="gray.50"
              borderRadius="lg"
              border="2px solid"
              borderColor="black"
            >
              <HStack justify="space-between">
                <Text fontWeight="bold">Total Amount:</Text>
                <Text fontSize="2xl" fontWeight="black">${amount}</Text>
              </HStack>
            </Box>

            {/* Payment Method Selection */}
            <FormControl>
              <FormLabel fontWeight="bold">Select Payment Method</FormLabel>
              <RadioGroup value={paymentMethod} onChange={setPaymentMethod}>
                <Stack spacing={3}>
                  <Radio value="card" borderColor="black">
                    <HStack>
                      <Text fontWeight="medium">Credit/Debit Card</Text>
                      <Badge colorScheme="green">Instant</Badge>
                    </HStack>
                  </Radio>
                  <Radio value="mtn" borderColor="black">
                    <HStack>
                      <Text fontWeight="medium">MTN Mobile Money</Text>
                      <Badge colorScheme="yellow">Zambia</Badge>
                    </HStack>
                  </Radio>
                  <Radio value="airtel" borderColor="black">
                    <HStack>
                      <Text fontWeight="medium">Airtel Money</Text>
                      <Badge colorScheme="red">Zambia</Badge>
                    </HStack>
                  </Radio>
                </Stack>
              </RadioGroup>
            </FormControl>

            <Divider />

            {/* Payment Forms */}
            {paymentMethod === 'card' ? (
              <Elements stripe={stripePromise}>
                <CardPaymentForm
                  amount={amount}
                  onSuccess={handleCardPaymentSuccess}
                  onCancel={onClose}
                />
              </Elements>
            ) : (
              <VStack spacing={4} align="stretch">
                <FormControl isRequired>
                  <FormLabel fontWeight="semibold">Mobile Number</FormLabel>
                  <Input
                    type="tel"
                    placeholder="e.g., +260 97 123 4567"
                    value={mobileNumber}
                    onChange={(e) => setMobileNumber(e.target.value)}
                    size="lg"
                  />
                  <Text fontSize="xs" color="gray.600" mt={2}>
                    You will receive a prompt on your phone to complete the payment
                  </Text>
                </FormControl>

                <HStack spacing={3}>
                  <Button
                    variant="solid"
                    size="lg"
                    width="full"
                    isLoading={loading}
                    onClick={handleMobileMoneyPayment}
                  >
                    Pay ${amount}
                  </Button>
                  <Button
                    variant="outline"
                    size="lg"
                    onClick={onClose}
                    isDisabled={loading}
                  >
                    Cancel
                  </Button>
                </HStack>
              </VStack>
            )}
          </VStack>
        </ModalBody>
      </ModalContent>
    </Modal>
  );
};

export default PaymentGateway;
