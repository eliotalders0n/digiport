import React, { useState, useEffect } from "react";
import {
  Box,
  VStack,
  Text,
  Button,
  Container,
  Heading,
  Flex,
  Image,
  useColorModeValue,
  Modal,
  ModalOverlay,
  ModalContent,
  useDisclosure,
  Spinner,
  useToast,
} from "@chakra-ui/react";
import { QRCodeCanvas } from "qrcode.react";
import { useAuth } from "../contexts/AuthContext";
import { collection, query, where, getDocs } from "firebase/firestore";
import { db } from "../firebaseConfig";
import { useTranslation } from "react-i18next";

const PassportPage = () => {
  const { isOpen, onOpen, onClose } = useDisclosure();
  const bgColor = useColorModeValue("gray.50", "gray.800");
  const cardBg = useColorModeValue("white", "gray.700");
  const cardBgSecondary = useColorModeValue("gray.300", "gray.600");
  const { currentUser } = useAuth();
  const toast = useToast();
  const { t } = useTranslation();
  const [loading, setLoading] = useState(true);
  const [passportData, setPassportData] = useState(null);

  useEffect(() => {
    fetchPassportData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUser]);

  const fetchPassportData = async () => {
    if (!currentUser) {
      setLoading(false);
      return;
    }

    try {
      // Fetch approved passport applications for the current user
      const q = query(
        collection(db, "applications"),
        where("userId", "==", currentUser.uid),
        where("status", "==", "approved")
      );

      const snapshot = await getDocs(q);

      if (!snapshot.empty) {
        // Get the most recent approved application
        const applications = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));

        // Sort by createdAt and get the most recent
        applications.sort((a, b) => {
          const dateA = a.createdAt ? new Date(a.createdAt) : new Date(0);
          const dateB = b.createdAt ? new Date(b.createdAt) : new Date(0);
          return dateB - dateA;
        });

        const latestPassport = applications[0];

        // Generate a passport number if not present
        const passportNumber =
          latestPassport.passportNumber ||
          `ZN${Math.floor(100000 + Math.random() * 900000)}`;

        // Extract data from nested structure
        const passportInfo = {
          ...latestPassport,
          passportNumber,
          // Extract from personalInfo if exists
          fullName: latestPassport.personalInfo?.fullName || latestPassport.fullName,
          nrcNumber: latestPassport.personalInfo?.nrcNumber || latestPassport.nrcNumber,
          phoneNumber: latestPassport.personalInfo?.phone || latestPassport.phoneNumber,
          dateOfBirth: latestPassport.personalInfo?.dob || latestPassport.dateOfBirth,
          // Extract photo from documents.photo
          photo: latestPassport.documents?.photo || latestPassport.photo,
          // Extract passport type
          passportType: latestPassport.paymentInfo?.passportType || latestPassport.passportType,
        };

        setPassportData(passportInfo);
      } else {
        toast({
          title: t('passport.noPassportFound'),
          description: t('passport.noApprovedPassport'),
          status: "info",
          duration: 5000,
          isClosable: true,
        });
      }
    } catch (error) {
      console.error("Error fetching passport data:", error);
      toast({
        title: t('common.error'),
        description: "Failed to load passport data",
        status: "error",
        duration: 5000,
        isClosable: true,
      });
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Box
        bgGradient="gradient.zambian"
        minH="100vh"
        display="flex"
        alignItems="center"
        justifyContent="center"
      >
        <Spinner size="xl" color="white" thickness="4px" />
      </Box>
    );
  }

  if (!passportData) {
    return (
      <Box bgGradient="gradient.zambian" minH="100vh" py={8}>
        <Container maxW="md" p={4}>
          <Box bg="white" rounded="3xl" shadow="2xl" p={8} textAlign="center">
            <Heading size="md" mb={4}>
              {t('passport.noPassportFound')}
            </Heading>
            <Text color="gray.600" mb={6}>
              {t('passport.noApprovedPassport')}
            </Text>
            <Button
              colorScheme="teal"
              onClick={() => (window.location.href = "/apply-new-passport")}
            >
              {t('passport.applyForPassport')}
            </Button>
          </Box>
        </Container>
      </Box>
    );
  }

  return (
    <Box bgGradient="gradient.zambian" minH="100vh" py={8}>
      <Container maxW="md" p={4}>
        <Box
          bg="white"
          rounded="3xl"
          shadow="2xl"
          p={8}
          transform="perspective(1000px) rotateX(2deg)"
          transition="all 0.5s ease"
          _hover={{
            transform: "perspective(1000px) rotateX(0deg) translateY(-8px)",
            boxShadow: "3xl",
          }}
          border="2px solid"
          borderColor="zambian.copper"
          position="relative"
          overflow="hidden"
        >
          {/* Decorative corner */}
          <Box
            position="absolute"
            top="0"
            right="0"
            width="100px"
            height="100px"
            bgGradient="linear(to-br, zambian.orange, zambian.copper)"
            opacity="0.1"
            transform="rotate(45deg) translate(50%, -50%)"
          />

          <Heading
            size="lg"
            mb={6}
            color="black"
            textAlign="center"
            letterSpacing="wide"
          >
            {t('passport.title').toUpperCase()}
          </Heading>

          {/* Photo and Coat of Arms section */}
          <Flex
            mb={8}
            justify="space-between"
            align="center"
            bgGradient="linear(to-r, zambian.green, zambian.copper)"
            p={4}
            borderRadius="2xl"
            position="relative"
            overflow="hidden"
          >
            {/* Animated background shimmer */}
            <Box
              position="absolute"
              top="-50%"
              left="-50%"
              width="200%"
              height="200%"
              bgGradient="linear(45deg, transparent, whiteAlpha.300, transparent)"
              animation="shimmer 3s infinite"
            />

            {/* Left side - Photo */}
            <Box
              w="120px"
              h="160px"
              bg="white"
              rounded="xl"
              overflow="hidden"
              position="relative"
              border="3px solid white"
              boxShadow="lg"
              transform="translateZ(20px)"
              transition="all 0.3s ease"
              _hover={{ transform: "translateZ(30px) scale(1.05)" }}
            >
              <Image
                src={
                  passportData.photo ||
                  "https://firebasestorage.googleapis.com/v0/b/digiport-dc.appspot.com/o/IMG_8161.JPG?alt=media&token=f6f48d78-7b86-48de-bb48-49518bfb2eb8"
                }
                alt="Passport photo"
                w="100%"
                h="100%"
                objectFit="cover"
              />
            </Box>

            <Text
              color="white"
              fontSize="xl"
              marginLeft="-25px"
              fontWeight="black"
              transform="rotate(-90deg)"
              textShadow="0 2px 4px rgba(0,0,0,0.3)"
              letterSpacing="widest"
            >
              {passportData.passportNumber}
            </Text>

            {/* Right side - Coat of Arms */}
            <VStack spacing={2} position="relative" zIndex="1">
              <Box
                w="90px"
                h="90px"
                bg="white"
                borderRadius="full"
                p={2}
                boxShadow="md"
              >
                <Image
                  src="https://firebasestorage.googleapis.com/v0/b/digiport-dc.appspot.com/o/R.png?alt=media&token=7507c4fc-4c95-49e6-af0a-bc9ae76f2b50"
                  alt="Coat of Arms"
                  w="100%"
                  h="100%"
                  objectFit="contain"
                />
              </Box>
              <Text
                fontSize="xs"
                fontWeight="bold"
                color="white"
                textAlign="center"
                textShadow="0 1px 2px rgba(0,0,0,0.3)"
              >
                {t('passport.republic').toUpperCase()}
                <br />
                {t('passport.zambia').toUpperCase()}
              </Text>
            </VStack>
          </Flex>

          <VStack spacing={5} align="stretch">
            {(() => {
              // Format date of birth from Firestore timestamp or string
              let dobDisplay = "N/A";
              if (passportData.dateOfBirth) {
                if (passportData.dateOfBirth.toDate) {
                  // Firestore timestamp
                  dobDisplay = passportData.dateOfBirth.toDate().toLocaleDateString();
                } else if (typeof passportData.dateOfBirth === 'string') {
                  dobDisplay = passportData.dateOfBirth;
                }
              }

              return [
                [t('passport.fullName').toUpperCase(), passportData.fullName || "N/A"],
                [
                  t('passport.type').toUpperCase(),
                  passportData.passportType === "32-page"
                    ? "P (32-page)"
                    : passportData.passportType === "64-page"
                    ? "P (64-page)"
                    : passportData.passportType === "ordinary"
                    ? "P (Ordinary)"
                    : "P",
                ],
                [t('passport.countryCode').toUpperCase(), "ZMB"],
                [t('passport.nationality').toUpperCase(), passportData.nationality || "Zambian"],
                [t('passport.sex').toUpperCase(), passportData.gender || "N/A"],
                [t('passport.dateOfBirth').toUpperCase(), dobDisplay],
                [t('passport.placeOfBirth').toUpperCase(), passportData.placeOfBirth || "N/A"],
                [
                  t('passport.dateOfIssue').toUpperCase(),
                  passportData.issueDate || new Date().toLocaleDateString(),
                ],
                [
                  t('passport.dateExpired').toUpperCase(),
                  passportData.expiryDate ||
                    new Date(
                      new Date().setFullYear(new Date().getFullYear() + 5)
                    ).toLocaleDateString(),
                ],
                [
                  t('passport.issueOffice').toUpperCase(),
                  passportData.issueOffice || "Immigration Department",
                ],
                [
                  t('passport.regNo').toUpperCase(),
                  passportData.nrcNumber ||
                    passportData.registrationNumber ||
                    passportData.id?.slice(0, 11) ||
                    "N/A",
                ],
              ];
            })().map(([label, value]) => (
              <Box
                key={label}
                p={3}
                borderRadius="lg"
                bg="gray.50"
                display="flex"
                justifyContent="space-between"
                alignItems="center"
                transition="all 0.2s ease"
                _hover={{
                  bg: "gray.100",
                  transform: "translateX(4px)",
                }}
              >
                <Text
                  fontSize="xs"
                  color="zambian.green"
                  fontWeight="bold"
                  letterSpacing="wide"
                >
                  {label}
                </Text>
                <Text fontSize="sm" fontWeight="semibold" color="gray.700">
                  {value}
                </Text>
              </Box>
            ))}
          </VStack>

          <Box mt={8}>
            <Button
              onClick={onOpen}
              variant="zambian"
              size="lg"
              width="full"
              py={8}
              fontSize="lg"
              fontWeight="black"
              letterSpacing="wider"
            >
              {t('passport.passportNumber').toUpperCase()}
              <br />
              {passportData.passportNumber}
            </Button>
          </Box>
        </Box>
      </Container>

      <Modal
        isOpen={isOpen}
        onClose={onClose}
        isCentered
        motionPreset="scale"
        size="sm"
      >
        <ModalOverlay backdropFilter="blur(8px)" bg="blackAlpha.600" />
        <ModalContent
          bg="white"
          borderRadius="3xl"
          p={8}
          boxShadow="2xl"
          border="2px solid"
          borderColor="zambian.copper"
        >
          <Heading
            size="md"
            mb={6}
            textAlign="center"
            bgGradient="gradient.zambian"
            bgClip="text"
          >
            {t('passport.passportNumber').toUpperCase()}
          </Heading>
          <Box
            w="full"
            p={6}
            bg="white"
            rounded="2xl"
            display="flex"
            alignItems="center"
            justifyContent="center"
            border="4px solid"
            borderColor="zambian.green"
            boxShadow="lg"
          >
            <QRCodeCanvas value={passportData.passportNumber} size={220} />
          </Box>

          <Text
            textAlign="center"
            mt={6}
            bgGradient="gradient.zambian"
            bgClip="text"
            fontSize="2xl"
            fontWeight="black"
            letterSpacing="widest"
          >
            {passportData.passportNumber}
          </Text>

          <Text
            textAlign="center"
            mt={2}
            color="zambian.copper"
            fontSize="sm"
            fontWeight="bold"
            textTransform="uppercase"
          >
            🔒 {t('passport.securedVerified')}
          </Text>
        </ModalContent>
      </Modal>
    </Box>
  );
};

export default PassportPage;
