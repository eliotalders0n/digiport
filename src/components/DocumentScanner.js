import React, { useState, useRef, useCallback } from 'react';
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
  useToast,
  HStack,
  Progress,
  Image as ChakraImage,
  Badge,
} from '@chakra-ui/react';
import Webcam from 'react-webcam';
import { createWorker } from 'tesseract.js';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { storage } from '../firebaseConfig';
import { useAuth } from '../contexts/AuthContext';

const DocumentScanner = ({ isOpen, onClose, onScanComplete, documentType = 'general' }) => {
  const webcamRef = useRef(null);
  const [image, setImage] = useState(null);
  const [scanning, setScanning] = useState(false);
  const [progress, setProgress] = useState(0);
  const [extractedText, setExtractedText] = useState('');
  const [uploadedUrl, setUploadedUrl] = useState('');
  const toast = useToast();
  const { currentUser } = useAuth();

  const videoConstraints = {
    width: 1280,
    height: 720,
    facingMode: 'environment', // Use back camera on mobile
  };

  const capture = useCallback(() => {
    const imageSrc = webcamRef.current.getScreenshot();
    setImage(imageSrc);
  }, [webcamRef]);

  const retake = () => {
    setImage(null);
    setExtractedText('');
    setProgress(0);
  };

  const processImage = async () => {
    if (!image) return;

    setScanning(true);
    setProgress(0);

    try {
      // Create Tesseract worker for OCR
      const worker = await createWorker('eng', 1, {
        logger: (m) => {
          if (m.status === 'recognizing text') {
            setProgress(Math.round(m.progress * 100));
          }
        },
      });

      // Perform OCR
      const { data: { text } } = await worker.recognize(image);
      setExtractedText(text);
      await worker.terminate();

      // Upload to Firebase Storage
      const uploadResult = await uploadToFirebase(image);
      setUploadedUrl(uploadResult);

      toast({
        title: 'Document Scanned',
        description: 'Document processed and uploaded successfully',
        status: 'success',
        duration: 5000,
        isClosable: true,
      });

      // Call callback with results
      if (onScanComplete) {
        onScanComplete({
          imageUrl: uploadResult,
          extractedText: text,
          documentType,
          timestamp: new Date().toISOString(),
        });
      }
    } catch (error) {
      console.error('Scanning error:', error);
      toast({
        title: 'Scanning Failed',
        description: error.message,
        status: 'error',
        duration: 5000,
        isClosable: true,
      });
    } finally {
      setScanning(false);
    }
  };

  const uploadToFirebase = async (base64Image) => {
    try {
      // Convert base64 to blob
      const response = await fetch(base64Image);
      const blob = await response.blob();

      // Create storage reference
      const timestamp = Date.now();
      const fileName = `documents/${currentUser.uid}/${documentType}_${timestamp}.jpg`;
      const storageRef = ref(storage, fileName);

      // Upload file
      await uploadBytes(storageRef, blob, {
        contentType: 'image/jpeg',
      });

      // Get download URL
      const downloadURL = await getDownloadURL(storageRef);
      return downloadURL;
    } catch (error) {
      console.error('Upload error:', error);
      throw new Error('Failed to upload document');
    }
  };

  const handleClose = () => {
    retake();
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose} size="xl" isCentered>
      <ModalOverlay backdropFilter="blur(4px)" />
      <ModalContent border="2px solid black" borderRadius="xl">
        <ModalHeader borderBottom="2px solid" borderColor="gray.200">
          <HStack justify="space-between">
            <Text fontSize="xl" fontWeight="black">Document Scanner</Text>
            <Badge colorScheme="blue">{documentType.toUpperCase()}</Badge>
          </HStack>
          <Text fontSize="sm" fontWeight="normal" color="gray.600" mt={1}>
            Scan and extract text from documents
          </Text>
        </ModalHeader>
        <ModalCloseButton />
        <ModalBody py={6}>
          <VStack spacing={6} align="stretch">
            {!image ? (
              <>
                {/* Camera View */}
                <Box
                  border="2px solid black"
                  borderRadius="lg"
                  overflow="hidden"
                  position="relative"
                >
                  <Webcam
                    audio={false}
                    ref={webcamRef}
                    screenshotFormat="image/jpeg"
                    videoConstraints={videoConstraints}
                    style={{ width: '100%', display: 'block' }}
                  />

                  {/* Overlay guides */}
                  <Box
                    position="absolute"
                    top="50%"
                    left="50%"
                    transform="translate(-50%, -50%)"
                    border="4px dashed white"
                    borderRadius="lg"
                    width="80%"
                    height="60%"
                    pointerEvents="none"
                  />
                </Box>

                <Text fontSize="sm" color="gray.600" textAlign="center">
                  Position document within the frame and ensure good lighting
                </Text>

                <Button
                  variant="solid"
                  size="lg"
                  onClick={capture}
                >
                  📸 Capture Document
                </Button>
              </>
            ) : (
              <>
                {/* Preview */}
                <Box
                  border="2px solid black"
                  borderRadius="lg"
                  overflow="hidden"
                >
                  <ChakraImage
                    src={image}
                    alt="Captured document"
                    width="100%"
                  />
                </Box>

                {/* Progress */}
                {scanning && (
                  <Box>
                    <Text fontSize="sm" fontWeight="medium" mb={2}>
                      Processing document... {progress}%
                    </Text>
                    <Progress
                      value={progress}
                      size="sm"
                      colorScheme="blackAlpha"
                      borderRadius="full"
                    />
                  </Box>
                )}

                {/* Extracted Text */}
                {extractedText && (
                  <Box>
                    <Text fontWeight="bold" mb={2}>Extracted Text:</Text>
                    <Box
                      p={4}
                      bg="gray.50"
                      borderRadius="lg"
                      border="2px solid"
                      borderColor="gray.300"
                      maxH="200px"
                      overflowY="auto"
                    >
                      <Text fontSize="sm" whiteSpace="pre-wrap">
                        {extractedText || 'No text detected'}
                      </Text>
                    </Box>
                  </Box>
                )}

                {/* Action Buttons */}
                <HStack spacing={3}>
                  {!extractedText ? (
                    <>
                      <Button
                        variant="solid"
                        size="lg"
                        flex={1}
                        onClick={processImage}
                        isLoading={scanning}
                      >
                        Process Document
                      </Button>
                      <Button
                        variant="outline"
                        size="lg"
                        onClick={retake}
                        isDisabled={scanning}
                      >
                        Retake
                      </Button>
                    </>
                  ) : (
                    <>
                      <Button
                        variant="solid"
                        size="lg"
                        flex={1}
                        onClick={handleClose}
                      >
                        Done
                      </Button>
                      <Button
                        variant="outline"
                        size="lg"
                        onClick={retake}
                      >
                        Scan Another
                      </Button>
                    </>
                  )}
                </HStack>
              </>
            )}

            {/* Instructions */}
            <Box
              p={4}
              bg="blue.50"
              borderRadius="lg"
              border="2px solid"
              borderColor="blue.200"
            >
              <Text fontWeight="bold" fontSize="sm" mb={2}>
                📋 Tips for best results:
              </Text>
              <VStack align="stretch" spacing={1} fontSize="xs" color="gray.700">
                <Text>• Ensure good lighting</Text>
                <Text>• Place document on flat surface</Text>
                <Text>• Avoid shadows and glare</Text>
                <Text>• Keep document fully in frame</Text>
              </VStack>
            </Box>
          </VStack>
        </ModalBody>
      </ModalContent>
    </Modal>
  );
};

export default DocumentScanner;
