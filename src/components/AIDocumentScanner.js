import React, { useState, useRef } from 'react';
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
  useToast,
  Progress,
  Badge,
  Select,
  Alert,
  AlertIcon,
  AlertDescription,
} from '@chakra-ui/react';
import { Camera, Upload, Sparkles, CheckCircle, XCircle } from 'lucide-react';
import Webcam from 'react-webcam';
import aiService from '../services/aiService';
import { ref, uploadString, getDownloadURL } from 'firebase/storage';
import { storage } from '../firebaseConfig';
import { useAuth } from '../contexts/AuthContext';

const AIDocumentScanner = ({ isOpen, onClose, onScanComplete }) => {
  const [step, setStep] = useState('select'); // select, capture, processing, results
  const [documentType, setDocumentType] = useState('national_id');
  const [imageData, setImageData] = useState(null);
  const [extractedData, setExtractedData] = useState(null);
  const [verificationResult, setVerificationResult] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const webcamRef = useRef(null);
  const fileInputRef = useRef(null);
  const { currentUser } = useAuth();
  const toast = useToast();

  const documentTypes = [
    { value: 'national_id', label: 'National ID' },
    { value: 'birth_certificate', label: 'Birth Certificate' },
    { value: 'proof_of_residence', label: 'Proof of Residence' },
    { value: 'old_passport', label: 'Old Passport' },
  ];

  const captureImage = () => {
    const imageSrc = webcamRef.current.getScreenshot();
    setImageData(imageSrc);
    setStep('processing');
    processDocument(imageSrc);
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      setImageData(event.target.result);
      setStep('processing');
      processDocument(event.target.result);
    };
    reader.readAsDataURL(file);
  };

  const processDocument = async (imageData) => {
    setIsProcessing(true);
    setProgress(0);

    try {
      // Step 1: Extract data (40%)
      setProgress(20);
      toast({
        title: '🤖 AI is analyzing document...',
        status: 'info',
        duration: 2000,
      });

      const extracted = await aiService.extractDocumentData(
        imageData,
        documentType
      );
      setExtractedData(extracted);
      setProgress(40);

      // Step 2: Verify authenticity (80%)
      setProgress(60);
      toast({
        title: '🔍 Verifying document authenticity...',
        status: 'info',
        duration: 2000,
      });

      const verification = await aiService.verifyDocument(
        imageData,
        documentType
      );
      setVerificationResult(verification);
      setProgress(80);

      // Step 3: Upload to Firebase Storage (100%)
      setProgress(90);
      const storageRef = ref(
        storage,
        `documents/${currentUser.uid}/${documentType}_${Date.now()}.jpg`
      );
      await uploadString(storageRef, imageData, 'data_url');
      const downloadURL = await getDownloadURL(storageRef);

      setProgress(100);
      setStep('results');

      // Success
      toast({
        title: '✅ Document processed successfully!',
        status: 'success',
        duration: 3000,
      });

      // Return results to parent
      if (onScanComplete) {
        onScanComplete({
          imageUrl: downloadURL,
          extractedData: extracted,
          verification: verification,
          documentType: documentType,
        });
      }
    } catch (error) {
      console.error('Document processing error:', error);
      toast({
        title: '❌ Processing failed',
        description: error.message || 'Please try again',
        status: 'error',
        duration: 5000,
      });
      setStep('capture');
    } finally {
      setIsProcessing(false);
    }
  };

  const reset = () => {
    setStep('select');
    setImageData(null);
    setExtractedData(null);
    setVerificationResult(null);
    setProgress(0);
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose} size="xl">
      <ModalOverlay />
      <ModalContent>
        <ModalHeader>
          <HStack>
            <Sparkles size={20} />
            <Text>AI Document Scanner</Text>
          </HStack>
        </ModalHeader>
        <ModalCloseButton />

        <ModalBody>
          <VStack spacing={4} align="stretch">
            {/* Step 1: Select Document Type */}
            {step === 'select' && (
              <>
                <Text fontWeight="medium">Select Document Type:</Text>
                <Select
                  value={documentType}
                  onChange={(e) => setDocumentType(e.target.value)}
                  border="2px solid"
                  borderColor="gray.300"
                >
                  {documentTypes.map((type) => (
                    <option key={type.value} value={type.value}>
                      {type.label}
                    </option>
                  ))}
                </Select>

                <Alert status="info" borderRadius="md">
                  <AlertIcon />
                  <AlertDescription fontSize="sm">
                    AI will automatically extract data and verify authenticity
                  </AlertDescription>
                </Alert>

                <HStack spacing={3}>
                  <Button
                    flex={1}
                    leftIcon={<Camera size={20} />}
                    onClick={() => setStep('capture')}
                    bg="black"
                    color="white"
                    _hover={{ bg: 'gray.800' }}
                  >
                    Use Camera
                  </Button>
                  <Button
                    flex={1}
                    leftIcon={<Upload size={20} />}
                    onClick={() => fileInputRef.current?.click()}
                    variant="outline"
                    borderColor="black"
                    borderWidth="2px"
                    _hover={{ bg: 'gray.100' }}
                  >
                    Upload File
                  </Button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleFileUpload}
                    style={{ display: 'none' }}
                  />
                </HStack>
              </>
            )}

            {/* Step 2: Capture Image */}
            {step === 'capture' && (
              <>
                <Box
                  border="2px solid black"
                  borderRadius="md"
                  overflow="hidden"
                >
                  <Webcam
                    ref={webcamRef}
                    screenshotFormat="image/jpeg"
                    width="100%"
                    videoConstraints={{
                      facingMode: 'environment',
                    }}
                  />
                </Box>

                <Alert status="warning" borderRadius="md">
                  <AlertIcon />
                  <AlertDescription fontSize="sm">
                    Ensure document is clearly visible and well-lit
                  </AlertDescription>
                </Alert>

                <HStack>
                  <Button onClick={() => setStep('select')} variant="ghost">
                    Back
                  </Button>
                  <Button
                    flex={1}
                    onClick={captureImage}
                    bg="black"
                    color="white"
                    _hover={{ bg: 'gray.800' }}
                  >
                    Capture
                  </Button>
                </HStack>
              </>
            )}

            {/* Step 3: Processing */}
            {step === 'processing' && (
              <>
                <Box border="2px solid" borderColor="gray.200" borderRadius="md" p={2}>
                  <img src={imageData} alt="Captured" style={{ width: '100%' }} />
                </Box>

                <VStack spacing={2}>
                  <Text fontWeight="medium">Processing with AI...</Text>
                  <Progress
                    value={progress}
                    size="sm"
                    colorScheme="blackAlpha"
                    width="100%"
                  />
                  <Text fontSize="xs" color="gray.600">
                    {progress < 40 && '🤖 Extracting data...'}
                    {progress >= 40 && progress < 80 && '🔍 Verifying document...'}
                    {progress >= 80 && '☁️ Uploading to cloud...'}
                  </Text>
                </VStack>
              </>
            )}

            {/* Step 4: Results */}
            {step === 'results' && (
              <>
                <Box border="2px solid" borderColor="gray.200" borderRadius="md" p={2}>
                  <img src={imageData} alt="Processed" style={{ width: '100%' }} />
                </Box>

                {/* Verification Status */}
                <Alert
                  status={verificationResult?.isAuthentic ? 'success' : 'error'}
                  borderRadius="md"
                >
                  <AlertIcon />
                  <VStack align="start" spacing={1}>
                    <Text fontWeight="bold">
                      {verificationResult?.isAuthentic
                        ? '✅ Document Verified'
                        : '❌ Verification Failed'}
                    </Text>
                    <Text fontSize="xs">
                      Confidence: {verificationResult?.confidence}%
                    </Text>
                  </VStack>
                </Alert>

                {/* Extracted Data */}
                <Box
                  border="2px solid"
                  borderColor="gray.200"
                  borderRadius="md"
                  p={3}
                >
                  <Text fontWeight="bold" mb={2}>
                    📋 Extracted Information:
                  </Text>
                  {extractedData && !extractedData.error ? (
                    <VStack align="stretch" spacing={1}>
                      {Object.entries(extractedData).map(([key, value]) => (
                        <HStack key={key} justify="space-between">
                          <Text fontSize="sm" color="gray.600">
                            {key.replace(/([A-Z])/g, ' $1').trim()}:
                          </Text>
                          <Text fontSize="sm" fontWeight="medium">
                            {value || 'N/A'}
                          </Text>
                        </HStack>
                      ))}
                    </VStack>
                  ) : (
                    <Text fontSize="sm" color="gray.500">
                      {extractedData?.error || 'No data extracted'}
                    </Text>
                  )}
                </Box>

                {/* Issues/Warnings */}
                {verificationResult?.issues?.length > 0 && (
                  <Box
                    border="2px solid"
                    borderColor="orange.200"
                    bg="orange.50"
                    borderRadius="md"
                    p={3}
                  >
                    <Text fontWeight="bold" mb={2}>
                      ⚠️ Issues Found:
                    </Text>
                    <VStack align="stretch" spacing={1}>
                      {verificationResult.issues.map((issue, idx) => (
                        <Text key={idx} fontSize="sm">
                          • {issue}
                        </Text>
                      ))}
                    </VStack>
                  </Box>
                )}
              </>
            )}
          </VStack>
        </ModalBody>

        <ModalFooter>
          {step === 'results' ? (
            <HStack>
              <Button onClick={reset} variant="outline">
                Scan Another
              </Button>
              <Button
                bg="black"
                color="white"
                onClick={handleClose}
                _hover={{ bg: 'gray.800' }}
              >
                Done
              </Button>
            </HStack>
          ) : (
            <Button onClick={handleClose} variant="ghost">
              Cancel
            </Button>
          )}
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
};

export default AIDocumentScanner;
