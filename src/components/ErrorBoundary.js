import React from 'react';
import {
  Box,
  Container,
  Heading,
  Text,
  Button,
  VStack,
  Icon,
} from '@chakra-ui/react';
import { AlertTriangle } from 'lucide-react';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    console.error('Error caught by boundary:', error, errorInfo);
    this.setState({
      error,
      errorInfo,
    });

    // Log to error tracking service (e.g., Sentry)
    // logErrorToService(error, errorInfo);
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null, errorInfo: null });
    window.location.href = '/';
  };

  render() {
    if (this.state.hasError) {
      return (
        <Box
          minH="100vh"
          bg="gray.50"
          display="flex"
          alignItems="center"
          justifyContent="center"
        >
          <Container maxW="md">
            <VStack spacing={6} textAlign="center">
              <Icon
                as={AlertTriangle}
                w={20}
                h={20}
                color="red.500"
              />
              <Heading size="xl">Oops! Something went wrong</Heading>
              <Text color="gray.600">
                We're sorry, but something unexpected happened. Our team has been notified.
              </Text>

              {process.env.NODE_ENV === 'development' && this.state.error && (
                <Box
                  p={4}
                  bg="red.50"
                  borderRadius="md"
                  textAlign="left"
                  width="100%"
                  overflowX="auto"
                >
                  <Text fontWeight="bold" color="red.600" mb={2}>
                    Error Details:
                  </Text>
                  <Text fontSize="sm" fontFamily="mono" color="red.700">
                    {this.state.error.toString()}
                  </Text>
                  {this.state.errorInfo && (
                    <Text fontSize="xs" fontFamily="mono" color="red.600" mt={2}>
                      {this.state.errorInfo.componentStack}
                    </Text>
                  )}
                </Box>
              )}

              <VStack spacing={3} width="100%">
                <Button
                  colorScheme="teal"
                  size="lg"
                  onClick={this.handleReset}
                  width="100%"
                >
                  Go to Home
                </Button>
                <Button
                  variant="outline"
                  size="lg"
                  onClick={() => window.location.reload()}
                  width="100%"
                >
                  Reload Page
                </Button>
              </VStack>
            </VStack>
          </Container>
        </Box>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
