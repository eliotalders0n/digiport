import React, { useState, useEffect } from 'react';
import {
  Box,
  VStack,
  Text,
  Grid,
  GridItem,
  Badge,
  Button,
  useDisclosure,
  Image,
  HStack,
  IconButton,
  useToast,
  SimpleGrid,
  Heading,
  Container,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  ModalCloseButton,
  Select,
  FormControl,
  FormLabel,
} from '@chakra-ui/react';
import { AddIcon, DeleteIcon, DownloadIcon } from '@chakra-ui/icons';
import { collection, query, where, getDocs, addDoc, deleteDoc, doc } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL, deleteObject } from 'firebase/storage';
import { db, storage } from '../firebaseConfig';
import { useAuth } from '../contexts/AuthContext';
import FileUpload from '../components/FileUpload';
import AIDocumentScanner from '../components/AIDocumentScanner';
import { useTranslation } from 'react-i18next';

const DocumentsPage = () => {
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [selectedDocType, setSelectedDocType] = useState('general');
  const [selectedDoc, setSelectedDoc] = useState(null);
  const { currentUser } = useAuth();
  const { t } = useTranslation();
  const { isOpen, onOpen, onClose } = useDisclosure();
  const {
    isOpen: scannerOpen,
    onOpen: onScannerOpen,
    onClose: onScannerClose,
  } = useDisclosure();
  const {
    isOpen: viewOpen,
    onOpen: onViewOpen,
    onClose: onViewClose,
  } = useDisclosure();
  const toast = useToast();

  useEffect(() => {
    fetchDocuments();
    // eslint-disable-next-line
  }, [currentUser]);

  const fetchDocuments = async () => {
    if (!currentUser) return;

    try {
      const docsQuery = query(
        collection(db, 'documents'),
        where('userId', '==', currentUser.uid)
      );
      const snapshot = await getDocs(docsQuery);
      const docsData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
      }));
      setDocuments(docsData);
    } catch (error) {
      console.error('Error fetching documents:', error);
      toast({
        title: 'Error',
        description: 'Failed to fetch documents',
        status: 'error',
        duration: 3000,
        isClosable: true,
      });
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = async (file, documentType = 'general') => {
    if (!file || !currentUser) return;

    setUploading(true);

    try {
      // Upload to Firebase Storage
      const timestamp = Date.now();
      const fileName = `documents/${currentUser.uid}/${documentType}_${timestamp}_${file.name}`;
      const storageRef = ref(storage, fileName);

      await uploadBytes(storageRef, file);
      const downloadURL = await getDownloadURL(storageRef);

      // Save metadata to Firestore
      await addDoc(collection(db, 'documents'), {
        userId: currentUser.uid,
        fileName: file.name,
        fileType: file.type,
        fileSize: file.size,
        documentType: documentType,
        url: downloadURL,
        storagePath: fileName,
        createdAt: new Date().toISOString(),
      });

      toast({
        title: 'Success',
        description: 'Document uploaded successfully',
        status: 'success',
        duration: 3000,
        isClosable: true,
      });

      // Refresh documents
      fetchDocuments();
      onClose();
    } catch (error) {
      console.error('Upload error:', error);
      toast({
        title: 'Upload Failed',
        description: error.message,
        status: 'error',
        duration: 5000,
        isClosable: true,
      });
    } finally {
      setUploading(false);
    }
  };

  const handleScanComplete = async (scanData) => {
    try {
      // Save AI-scanned document to Firestore with extracted data and verification
      await addDoc(collection(db, 'documents'), {
        userId: currentUser.uid,
        fileName: `AI_Scanned_${scanData.documentType}_${Date.now()}.jpg`,
        fileType: 'image/jpeg',
        documentType: scanData.documentType,
        url: scanData.imageUrl,
        extractedText: JSON.stringify(scanData.extractedData),
        aiVerified: scanData.verification?.isAuthentic || false,
        verificationConfidence: scanData.verification?.confidence || 0,
        createdAt: new Date().toISOString(),
      });

      const verificationStatus = scanData.verification?.isAuthentic
        ? '✅ Verified authentic'
        : '⚠️ Verification uncertain';

      toast({
        title: `🤖 AI Document Scanned`,
        description: `${verificationStatus} (${scanData.verification?.confidence}% confidence)`,
        status: scanData.verification?.isAuthentic ? 'success' : 'warning',
        duration: 5000,
        isClosable: true,
      });

      fetchDocuments();
      onScannerClose();
    } catch (error) {
      console.error('Error saving AI-scanned document:', error);
      toast({
        title: 'Error',
        description: 'Failed to save scanned document',
        status: 'error',
        duration: 3000,
        isClosable: true,
      });
    }
  };

  const handleDelete = async (document) => {
    try {
      // Delete from Storage
      if (document.storagePath) {
        const storageRef = ref(storage, document.storagePath);
        await deleteObject(storageRef);
      }

      // Delete from Firestore
      await deleteDoc(doc(db, 'documents', document.id));

      toast({
        title: 'Deleted',
        description: 'Document deleted successfully',
        status: 'success',
        duration: 3000,
        isClosable: true,
      });

      fetchDocuments();
    } catch (error) {
      console.error('Delete error:', error);
      toast({
        title: 'Delete Failed',
        description: error.message,
        status: 'error',
        duration: 3000,
        isClosable: true,
      });
    }
  };

  const documentTypes = [
    { type: 'national_id', label: 'National ID', icon: '🆔' },
    { type: 'birth_certificate', label: 'Birth Certificate', icon: '📜' },
    { type: 'proof_of_residence', label: 'Proof of Residence', icon: '🏠' },
    { type: 'passport_photo', label: 'Passport Photo', icon: '📸' },
    { type: 'other', label: 'Other', icon: '📄' },
  ];

  const getDocumentsByType = (type) => {
    return documents.filter(doc => doc.documentType === type);
  };

  return (
    <Container maxW="4xl" p={{ base: 4, md: 6 }} mb="80px">
      <VStack spacing={{ base: 4, md: 6 }} align="stretch">
        {/* Header */}
        <Box>
          <Heading size={{ base: "md", md: "lg" }} mb={2}>{t('documents.title')}</Heading>
          <Text fontSize={{ base: "sm", md: "md" }} color="gray.600">
            Manage your uploaded documents and scan new ones
          </Text>
        </Box>

        {/* Upload Buttons */}
        <HStack spacing={{ base: 2, md: 4 }} flexWrap="wrap">
          <Button
            leftIcon={<AddIcon />}
            variant="solid"
            onClick={onOpen}
            isLoading={loading}
            size={{ base: "sm", md: "md" }}
            flex={{ base: "1", md: "0" }}
          >
            {t('documents.uploadDocument')}
          </Button>
          <Button
            leftIcon={<Text>📷</Text>}
            variant="outline"
            onClick={onScannerOpen}
            size={{ base: "sm", md: "md" }}
            flex={{ base: "1", md: "0" }}
          >
            Scan
          </Button>
        </HStack>

        {/* Document Types Grid */}
        <SimpleGrid columns={{ base: 1, md: 2, lg: 3 }} spacing={{ base: 4, md: 6 }}>
          {documentTypes.map((docType) => {
            const docsOfType = getDocumentsByType(docType.type);
            return (
              <Box
                key={docType.type}
                bg="white"
                p={{ base: 4, md: 6 }}
                rounded="2xl"
                border="2px solid"
                borderColor="gray.200"
                _hover={{
                  borderColor: 'black',
                  boxShadow: 'md',
                }}
                transition="all 0.2s"
              >
                <VStack align="stretch" spacing={{ base: 2, md: 3 }}>
                  <HStack justify="space-between">
                    <Text fontSize={{ base: "2xl", md: "3xl" }}>{docType.icon}</Text>
                    <Badge
                      colorScheme={docsOfType.length > 0 ? 'green' : 'gray'}
                      fontSize={{ base: "xs", md: "sm" }}
                    >
                      {docsOfType.length} {docsOfType.length === 1 ? 'file' : 'files'}
                    </Badge>
                  </HStack>
                  <Text fontSize={{ base: "sm", md: "md" }} fontWeight="bold">
                    {docType.label}
                  </Text>

                  {/* Quick upload button for this document type */}
                  <Button
                    size="sm"
                    leftIcon={<AddIcon />}
                    variant="outline"
                    onClick={() => {
                      setSelectedDocType(docType.type);
                      onOpen();
                    }}
                    width="full"
                  >
                    Upload
                  </Button>

                  {docsOfType.length > 0 && (
                    <VStack align="stretch" spacing={2} mt={2}>
                      {docsOfType.map((doc) => (
                        <Box
                          key={doc.id}
                          p={2}
                          bg="gray.50"
                          borderRadius="md"
                          fontSize={{ base: "xs", md: "sm" }}
                        >
                          <HStack justify="space-between" align="center">
                            <Text isTruncated maxW={{ base: "100px", md: "150px" }} fontSize={{ base: "xs", sm: "sm" }}>
                              {doc.fileName}
                            </Text>
                            <HStack spacing={{ base: 0, md: 1 }}>
                              <IconButton
                                icon={<Text fontSize="xs">👁️</Text>}
                                size="xs"
                                variant="ghost"
                                onClick={() => {
                                  setSelectedDoc(doc);
                                  onViewOpen();
                                }}
                                aria-label="View"
                              />
                              <IconButton
                                icon={<DownloadIcon />}
                                size="xs"
                                variant="ghost"
                                as="a"
                                href={doc.url}
                                target="_blank"
                                aria-label="Download"
                              />
                              <IconButton
                                icon={<DeleteIcon />}
                                size="xs"
                                variant="ghost"
                                colorScheme="red"
                                onClick={() => handleDelete(doc)}
                                aria-label="Delete"
                              />
                            </HStack>
                          </HStack>
                        </Box>
                      ))}
                    </VStack>
                  )}
                </VStack>
              </Box>
            );
          })}
        </SimpleGrid>

        {/* All Documents List */}
        {documents.length > 0 && (
          <Box>
            <Heading size={{ base: "sm", md: "md" }} mb={4}>All Documents ({documents.length})</Heading>
            <VStack spacing={3} align="stretch">
              {documents.map((doc) => (
                <Box
                  key={doc.id}
                  p={{ base: 3, md: 4 }}
                  bg="white"
                  border="2px solid"
                  borderColor="gray.200"
                  borderRadius="xl"
                >
                  <VStack spacing={3} align="stretch">
                    <HStack spacing={{ base: 2, md: 4 }}>
                      {doc.url && doc.fileType?.startsWith('image/') && (
                        <Image
                          src={doc.url}
                          alt={doc.fileName}
                          boxSize={{ base: "50px", md: "60px" }}
                          objectFit="cover"
                          borderRadius="md"
                        />
                      )}
                      <VStack align="start" spacing={1} flex="1">
                        <Text fontWeight="bold" fontSize={{ base: "sm", md: "md" }} noOfLines={1}>
                          {doc.fileName}
                        </Text>
                        <HStack flexWrap="wrap">
                          <Badge colorScheme="blue" fontSize={{ base: "xs", md: "sm" }}>
                            {doc.documentType}
                          </Badge>
                          <Text fontSize="xs" color="gray.500">
                            {new Date(doc.createdAt).toLocaleDateString()}
                          </Text>
                        </HStack>
                      </VStack>
                    </HStack>
                    <HStack spacing={2} justify="flex-end">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setSelectedDoc(doc);
                          onViewOpen();
                        }}
                        flex={{ base: "1", md: "0" }}
                      >
                        View
                      </Button>
                      <IconButton
                        icon={<DownloadIcon />}
                        variant="outline"
                        as="a"
                        href={doc.url}
                        target="_blank"
                        aria-label="Download"
                        size="sm"
                      />
                      <IconButton
                        icon={<DeleteIcon />}
                        variant="outline"
                        colorScheme="red"
                        onClick={() => handleDelete(doc)}
                        aria-label="Delete"
                        size="sm"
                      />
                    </HStack>
                  </VStack>
                </Box>
              ))}
            </VStack>
          </Box>
        )}

        {!loading && documents.length === 0 && (
          <Box textAlign="center" py={12}>
            <Text fontSize="4xl" mb={4}>📄</Text>
            <Text fontSize="lg" color="gray.600" mb={4}>
              {t('documents.noDocuments')}
            </Text>
            <Button variant="solid" onClick={onOpen}>
              {t('documents.uploadYourFirst')}
            </Button>
          </Box>
        )}
      </VStack>

      {/* File Upload Modal */}
      <Modal isOpen={isOpen} onClose={onClose} size={{ base: "full", md: "lg" }}>
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>{t('documents.uploadDocument')}</ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            <VStack spacing={4} align="stretch">
              <FormControl isRequired>
                <FormLabel>{t('documents.selectType')}</FormLabel>
                <Select
                  value={selectedDocType}
                  onChange={(e) => setSelectedDocType(e.target.value)}
                >
                  <option value="national_id">National ID</option>
                  <option value="birth_certificate">Birth Certificate</option>
                  <option value="proof_of_residence">Proof of Residence</option>
                  <option value="passport_photo">Passport Photo</option>
                  <option value="other">Other</option>
                </Select>
              </FormControl>

              <FileUpload
                onUploadComplete={(url, file) => handleFileUpload(file, selectedDocType)}
                acceptedTypes="image/*,application/pdf"
                maxSize={5}
                folder="documents"
              />
            </VStack>
          </ModalBody>
          <ModalFooter>
            <Button variant="ghost" onClick={onClose}>
              Cancel
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>

      {/* AI Document Scanner */}
      <AIDocumentScanner
        isOpen={scannerOpen}
        onClose={onScannerClose}
        onScanComplete={handleScanComplete}
      />

      {/* Document Preview Modal */}
      <Modal isOpen={viewOpen} onClose={onViewClose} size={{ base: "full", md: "4xl" }}>
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>
            {selectedDoc?.fileName}
          </ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            {selectedDoc && (
              <VStack spacing={4} align="stretch">
                {/* Document metadata */}
                <HStack spacing={4} wrap="wrap">
                  <Badge colorScheme="blue">{selectedDoc.documentType}</Badge>
                  <Text fontSize="sm" color="gray.500">
                    Uploaded: {new Date(selectedDoc.createdAt).toLocaleDateString()}
                  </Text>
                  {selectedDoc.fileSize && (
                    <Text fontSize="sm" color="gray.500">
                      Size: {(selectedDoc.fileSize / 1024 / 1024).toFixed(2)} MB
                    </Text>
                  )}
                </HStack>

                {/* Document preview */}
                {selectedDoc.fileType?.startsWith('image/') ? (
                  <Image
                    src={selectedDoc.url}
                    alt={selectedDoc.fileName}
                    maxH={{ base: "400px", md: "600px" }}
                    objectFit="contain"
                    borderRadius="md"
                    border="2px solid"
                    borderColor="gray.200"
                    width="100%"
                  />
                ) : selectedDoc.fileType === 'application/pdf' ? (
                  <Box
                    as="iframe"
                    src={selectedDoc.url}
                    width="100%"
                    height={{ base: "400px", md: "600px" }}
                    border="2px solid"
                    borderColor="gray.200"
                    borderRadius="md"
                  />
                ) : (
                  <Box
                    p={12}
                    textAlign="center"
                    border="2px dashed"
                    borderColor="gray.300"
                    borderRadius="md"
                  >
                    <Text fontSize="4xl" mb={4}>📄</Text>
                    <Text fontSize="lg" color="gray.600" mb={2}>
                      Preview not available
                    </Text>
                    <Text fontSize="sm" color="gray.500">
                      Click download to view this file
                    </Text>
                  </Box>
                )}

                {/* Extracted text from OCR if available */}
                {selectedDoc.extractedText && (
                  <Box
                    p={4}
                    bg="gray.50"
                    borderRadius="md"
                    border="1px solid"
                    borderColor="gray.200"
                  >
                    <Text fontSize="sm" fontWeight="bold" mb={2}>
                      Extracted Text (OCR):
                    </Text>
                    <Text fontSize="sm" color="gray.700">
                      {selectedDoc.extractedText}
                    </Text>
                  </Box>
                )}
              </VStack>
            )}
          </ModalBody>
          <ModalFooter>
            <VStack spacing={2} width={{ base: "full", md: "auto" }}>
              <HStack spacing={2} width={{ base: "full", md: "auto" }} flexWrap={{ base: "wrap", md: "nowrap" }}>
                <Button
                  as="a"
                  href={selectedDoc?.url}
                  target="_blank"
                  leftIcon={<DownloadIcon />}
                  variant="outline"
                  size={{ base: "sm", md: "md" }}
                  flex={{ base: "1", md: "0" }}
                >
                  Download
                </Button>
                <Button
                  colorScheme="red"
                  variant="outline"
                  leftIcon={<DeleteIcon />}
                  onClick={() => {
                    if (selectedDoc) {
                      handleDelete(selectedDoc);
                      onViewClose();
                    }
                  }}
                  size={{ base: "sm", md: "md" }}
                  flex={{ base: "1", md: "0" }}
                >
                  Delete
                </Button>
              </HStack>
              <Button onClick={onViewClose} width={{ base: "full", md: "auto" }} size={{ base: "sm", md: "md" }}>
                Close
              </Button>
            </VStack>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </Container>
  );
};

export default DocumentsPage;
