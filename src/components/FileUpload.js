import React, { useState, useRef } from 'react';
import {
  Box,
  Button,
  Image,
  VStack,
  Text,
  Icon,
  useToast,
  Progress,
  HStack,
  IconButton,
} from '@chakra-ui/react';
import { Upload, X, FileText } from 'lucide-react';
import { ref, uploadBytesResumable, getDownloadURL } from 'firebase/storage';
import { storage } from '../firebaseConfig';

const FileUpload = ({ onUploadComplete, acceptedTypes = 'image/*', maxSize = 5, folder = 'uploads' }) => {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const fileInputRef = useRef();
  const toast = useToast();

  const handleFileSelect = (e) => {
    const selectedFile = e.target.files[0];
    if (!selectedFile) return;

    // Validate file size (in MB)
    if (selectedFile.size > maxSize * 1024 * 1024) {
      toast({
        title: 'File too large',
        description: `File size must be less than ${maxSize}MB`,
        status: 'error',
        duration: 3000,
        isClosable: true,
      });
      return;
    }

    setFile(selectedFile);

    // Create preview for images
    if (selectedFile.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result);
      };
      reader.readAsDataURL(selectedFile);
    } else {
      setPreview(null);
    }
  };

  const handleUpload = async () => {
    if (!file) return;

    setUploading(true);
    const fileName = `${folder}/${Date.now()}_${file.name}`;
    const storageRef = ref(storage, fileName);
    const uploadTask = uploadBytesResumable(storageRef, file);

    uploadTask.on(
      'state_changed',
      (snapshot) => {
        const prog = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
        setProgress(prog);
      },
      (error) => {
        console.error('Upload error:', error);
        toast({
          title: 'Upload failed',
          description: error.message,
          status: 'error',
          duration: 5000,
          isClosable: true,
        });
        setUploading(false);
      },
      async () => {
        const downloadURL = await getDownloadURL(uploadTask.snapshot.ref);
        toast({
          title: 'Upload successful',
          description: 'File uploaded successfully',
          status: 'success',
          duration: 3000,
          isClosable: true,
        });
        setUploading(false);
        setProgress(0);
        if (onUploadComplete) {
          onUploadComplete(downloadURL, file);
        }
      }
    );
  };

  const handleRemove = () => {
    setFile(null);
    setPreview(null);
    setProgress(0);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <VStack spacing={4} width="100%">
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileSelect}
        accept={acceptedTypes}
        style={{ display: 'none' }}
      />

      {!file ? (
        <Box
          width="100%"
          p={8}
          border="2px dashed"
          borderColor="gray.300"
          borderRadius="md"
          textAlign="center"
          cursor="pointer"
          _hover={{ borderColor: 'teal.400', bg: 'gray.50' }}
          onClick={() => fileInputRef.current?.click()}
        >
          <VStack spacing={2}>
            <Icon as={Upload} w={10} h={10} color="gray.400" />
            <Text fontWeight="medium">Click to upload or drag and drop</Text>
            <Text fontSize="sm" color="gray.500">
              Max file size: {maxSize}MB
            </Text>
          </VStack>
        </Box>
      ) : (
        <Box width="100%" p={4} border="1px solid" borderColor="gray.200" borderRadius="md">
          <HStack spacing={4} justify="space-between" mb={2}>
            <HStack spacing={3}>
              {preview ? (
                <Image
                  src={preview}
                  alt="Preview"
                  boxSize="60px"
                  objectFit="cover"
                  borderRadius="md"
                />
              ) : (
                <Icon as={FileText} w={10} h={10} color="gray.400" />
              )}
              <VStack align="start" spacing={0}>
                <Text fontWeight="medium" fontSize="sm" noOfLines={1}>
                  {file.name}
                </Text>
                <Text fontSize="xs" color="gray.500">
                  {(file.size / 1024 / 1024).toFixed(2)} MB
                </Text>
              </VStack>
            </HStack>
            <IconButton
              icon={<X />}
              size="sm"
              variant="ghost"
              onClick={handleRemove}
              isDisabled={uploading}
            />
          </HStack>

          {uploading && (
            <Progress value={progress} size="sm" colorScheme="teal" borderRadius="full" />
          )}

          {!uploading && progress === 0 && (
            <Button
              colorScheme="teal"
              size="sm"
              width="100%"
              mt={2}
              onClick={handleUpload}
            >
              Upload
            </Button>
          )}
        </Box>
      )}
    </VStack>
  );
};

export default FileUpload;
