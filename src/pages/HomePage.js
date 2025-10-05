import React from "react";
import {
  Box,
  VStack,
  Text,
  Icon,
  Container,
  Heading,
  Button,
  useColorModeValue,
  Image,
} from "@chakra-ui/react";
import { Link } from "react-router-dom";
import { User, Globe, FileText, FilePlus, RefreshCw } from "lucide-react";
import { useAuth } from "../contexts/AuthContext";
import { useTranslation } from "react-i18next";

// Home Page Component
const HomePage = () => {
  const { currentUser } = useAuth();
  const { t } = useTranslation();
  const bgColor = useColorModeValue("gray.50", "gray.800");
  const bgSecondaryColor = useColorModeValue("white", "gray.600");
  const cardBg = useColorModeValue("white", "gray.700");

  return (
    <Box
      minH="100vh"
      bgGradient="linear(to-br, gray.50, white, gray.100)"
      pb="80px"
      position="relative"
      overflow="hidden"
    >
      {/* Decorative background elements */}
      <Box
        position="absolute"
        top="10%"
        right="-5%"
        width="300px"
        height="300px"
        borderRadius="full"
        bgGradient="radial(zambian.green, transparent)"
        opacity="0.1"
        filter="blur(60px)"
        animation="float 6s ease-in-out infinite"
      />
      <Box
        position="absolute"
        bottom="20%"
        left="-5%"
        width="250px"
        height="250px"
        borderRadius="full"
        bgGradient="radial(zambian.copper, transparent)"
        opacity="0.1"
        filter="blur(60px)"
        animation="float 8s ease-in-out infinite"
      />

      <Container maxW="md" p={6}>
        {/* Hero Section */}
        <Box
          textAlign="center"
          py={8}
          px={6}
          mb={8}
          bgGradient="gradient.zambian"
          borderRadius="3xl"
          position="relative"
          overflow="hidden"
          boxShadow="2xl"
        >
          {/* Shimmer effect */}
          <Box
            position="absolute"
            top="-50%"
            left="-50%"
            width="200%"
            height="200%"
            bgGradient="linear(45deg, transparent, whiteAlpha.300, transparent)"
            animation="shimmer 3s infinite"
          />

          <Box position="relative" zIndex="1">
            <Box display="inline-block" bg="white" p={4} mb={4}>
              <Image
                src="https://firebasestorage.googleapis.com/v0/b/digiport-dc.appspot.com/o/R.png?alt=media&token=7507c4fc-4c95-49e6-af0a-bc9ae76f2b50"
                alt="Passport"
                width="150px"
                height="130px"
              />
            </Box>
            <Heading
              size="2xl"
              mb={2}
              color="white"
              fontWeight="black"
              textShadow="0 2px 10px rgba(0,0,0,0.6)"
            >
              {t("home.digiport")}
            </Heading>
            <Text
              fontSize="md"
              color="blackAlpha.900"
              mb={4}
              textShadow="0 1px 5px rgba(0,0,0,0.2)"
              fontWeight="medium"
            >
              {t("home.republicOfZambia")}
            </Text>
            {currentUser && (
              <Box
                bg="whiteAlpha.200"
                backdropFilter="blur(10px)"
                borderRadius="full"
                px={4}
                py={2}
                display="inline-block"
              >
                <Text fontSize="sm" color="blackAlpha.700" fontWeight="medium">
                  {t("common.welcome")}, {currentUser.email?.split("@")[0]}
                </Text>
              </Box>
            )}
          </Box>
        </Box>

        {/* Quick Actions */}
        <VStack spacing={4} align="stretch">
          {[
            {
              to: "/apply-new-passport",
              icon: FilePlus,
              labelKey: "home.applyForPassport",
              gradient: "linear(to-r, green.500, teal.500)",
            },
            {
              to: "/renew-passport",
              icon: RefreshCw,
              labelKey: "home.renewPassport",
              gradient: "linear(to-r, green.500, teal.500)",
            },
            {
              to: "/track-application",
              icon: Globe,
              labelKey: "home.trackApplication",
              gradient: "linear(to-r, green.500, teal.500)",
            },
            {
              to: "/documents",
              icon: FileText,
              labelKey: "home.myDocuments",
              gradient: "linear(to-r, green.500, teal.500)",
            },
            {
              to: "/emergency-contacts",
              icon: User,
              labelKey: "home.emergencyContacts",
              gradient: "linear(to-r, green.500, teal.500)",
            },
          ].map(({ to, icon, labelKey, gradient }, index) => (
            <Button
              key={to}
              as={Link}
              to={to}
              leftIcon={<Icon as={icon} boxSize={5} />}
              justifyContent="flex-start"
              size="lg"
              h="70px"
              bg="white"
              color="gray.700"
              shadow="lg"
              borderRadius="2xl"
              position="relative"
              overflow="hidden"
              transition="all 0.3s ease"
              _hover={{
                transform: "translateY(-4px)",
                boxShadow: "2xl",
              }}
              _before={{
                content: '""',
                position: "absolute",
                left: 0,
                top: 0,
                bottom: 0,
                width: "6px",
                bgGradient: gradient,
              }}
              animation={`fadeInUp 0.5s ease ${index * 0.1}s backwards`}
            >
              <Text fontWeight="bold" fontSize="md" ml={2}>
                {t(labelKey).toUpperCase()}
              </Text>
            </Button>
          ))}
        </VStack>
      </Container>
    </Box>
  );
};

export default HomePage;
