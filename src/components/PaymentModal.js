import React, { useState } from 'react';
import {
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  ModalCloseButton,
  Button,
  VStack,
  HStack,
  Text,
  Box,
  Select,
  useToast,
  Divider,
  Badge,
} from '@chakra-ui/react';

const PaymentModal = ({ isOpen, onClose, amount, applicationId, onSuccess }) => {
  const [paymentMethod, setPaymentMethod] = useState('');
  const [loading, setLoading] = useState(false);
  const toast = useToast();

  const paymentMethods = [
    { value: 'card', label: 'Credit/Debit Card', available: true },
    { value: 'mobile_money', label: 'Mobile Money (MTN/Airtel)', available: true },
    { value: 'bank_transfer', label: 'Bank Transfer', available: true },
  ];

  const handlePayment = async () => {
    if (!paymentMethod) {
      toast({
        title: 'Error',
        description: 'Please select a payment method',
        status: 'error',
        duration: 3000,
        isClosable: true,
      });
      return;
    }

    setLoading(true);

    try {
      // Simulate payment processing
      await new Promise(resolve => setTimeout(resolve, 2000));

      // Here you would integrate with actual payment gateway
      // For Stripe: const { error } = await stripe.confirmCardPayment(...)
      // For Mobile Money: API call to MTN/Airtel

      toast({
        title: 'Payment Successful',
        description: `Your payment of ZMW ${amount} has been processed`,
        status: 'success',
        duration: 5000,
        isClosable: true,
      });

      if (onSuccess) {
        onSuccess({
          applicationId,
          amount,
          method: paymentMethod,
          transactionId: `TXN${Date.now()}`,
        });
      }

      onClose();
    } catch (error) {
      toast({
        title: 'Payment Failed',
        description: error.message || 'An error occurred during payment',
        status: 'error',
        duration: 5000,
        isClosable: true,
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} isCentered>
      <ModalOverlay />
      <ModalContent>
        <ModalHeader>Complete Payment</ModalHeader>
        <ModalCloseButton />
        <ModalBody>
          <VStack spacing={4} align="stretch">
            {/* Amount Summary */}
            <Box p={4} bg="teal.50" borderRadius="md">
              <HStack justify="space-between">
                <Text fontWeight="bold">Total Amount:</Text>
                <Text fontSize="2xl" fontWeight="bold" color="teal.600">
                  ZMW {amount.toFixed(2)}
                </Text>
              </HStack>
            </Box>

            <Divider />

            {/* Fee Breakdown */}
            <VStack align="stretch" spacing={2} fontSize="sm">
              <HStack justify="space-between">
                <Text color="gray.600">Passport Fee:</Text>
                <Text>ZMW {(amount * 0.9).toFixed(2)}</Text>
              </HStack>
              <HStack justify="space-between">
                <Text color="gray.600">Processing Fee:</Text>
                <Text>ZMW {(amount * 0.1).toFixed(2)}</Text>
              </HStack>
            </VStack>

            <Divider />

            {/* Payment Method Selection */}
            <VStack align="stretch" spacing={3}>
              <Text fontWeight="bold">Select Payment Method</Text>
              <Select
                placeholder="Choose payment method"
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
                size="lg"
              >
                {paymentMethods.map((method) => (
                  <option key={method.value} value={method.value} disabled={!method.available}>
                    {method.label} {!method.available && '(Coming Soon)'}
                  </option>
                ))}
              </Select>
            </VStack>

            {/* Payment Instructions */}
            {paymentMethod === 'mobile_money' && (
              <Box p={3} bg="blue.50" borderRadius="md" fontSize="sm">
                <Text fontWeight="bold" mb={2}>Mobile Money Instructions:</Text>
                <Text>1. Dial *123# on your MTN/Airtel line</Text>
                <Text>2. Select "Pay Bill"</Text>
                <Text>3. Enter business code: 12345</Text>
                <Text>4. Enter amount: ZMW {amount.toFixed(2)}</Text>
                <Text>5. Enter reference: {applicationId?.slice(0, 8)}</Text>
              </Box>
            )}

            {paymentMethod === 'bank_transfer' && (
              <Box p={3} bg="purple.50" borderRadius="md" fontSize="sm">
                <Text fontWeight="bold" mb={2}>Bank Transfer Details:</Text>
                <Text>Bank: Zanaco Bank</Text>
                <Text>Account Name: Digiport Services</Text>
                <Text>Account Number: 1234567890</Text>
                <Text>Reference: {applicationId?.slice(0, 8)}</Text>
              </Box>
            )}

            {/* Security Badge */}
            <HStack justify="center" spacing={2}>
              <Badge colorScheme="green">Secure Payment</Badge>
              <Badge colorScheme="blue">256-bit Encryption</Badge>
            </HStack>
          </VStack>
        </ModalBody>

        <ModalFooter>
          <HStack spacing={3}>
            <Button variant="ghost" onClick={onClose}>
              Cancel
            </Button>
            <Button
              colorScheme="teal"
              onClick={handlePayment}
              isLoading={loading}
              loadingText="Processing..."
            >
              Pay ZMW {amount.toFixed(2)}
            </Button>
          </HStack>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
};

export default PaymentModal;
