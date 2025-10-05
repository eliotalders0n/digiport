import React, { useEffect, useState } from "react";
import {
  Box,
  Container,
  Button,
  Text,
  VStack,
  HStack,
  useColorMode,
  useColorModeValue,
  IconButton,
  Stack,
  Heading,
  Avatar,
  Divider,
  SimpleGrid,
  Icon,
  Badge,
} from "@chakra-ui/react";
import { FaMoon, FaSun } from "react-icons/fa";
import { Edit, Mail, Phone, MapPin, Calendar, Shield } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { doc, getDoc } from "firebase/firestore";
import { db } from "../firebaseConfig";
import { DashboardSkeleton } from "../components/LoadingSkeleton";
import LanguageSwitcher from "../components/LanguageSwitcher";
import { useTranslation } from "react-i18next";

const ProfilePage = () => {
  const { colorMode, toggleColorMode } = useColorMode();
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);
  const { currentUser, logout } = useAuth();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const bgColor = useColorModeValue("gray.50", "gray.800");
  const cardBg = useColorModeValue("white", "gray.700");

  useEffect(() => {
    fetchUserData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUser]);

  const fetchUserData = async () => {
    if (!currentUser) return;

    try {
      const userDoc = await getDoc(doc(db, "users", currentUser.uid));
      if (userDoc.exists()) {
        setUserData(userDoc.data());
      }
    } catch (error) {
      console.error("Error fetching user data:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
      navigate("/login");
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  if (loading) return <DashboardSkeleton />;

  return (
    <Container maxW="4xl" p={4} bg={bgColor} minH="100vh" mb="80px">
      <VStack spacing={6} align="stretch">
        {/* Profile Header */}
        <Box bg={cardBg} rounded="2xl" shadow="lg" p={6}>
          <HStack spacing={6} mb={6}>
            <Avatar
              size="2xl"
              name={userData?.fullName || currentUser?.email}
              src={userData?.photoURL}
              bg="teal.500"
            />
            <VStack align="start" flex={1} spacing={1}>
              <Heading size="lg">{userData?.fullName || "User"}</Heading>
              <HStack>
                <Icon as={Mail} w={4} h={4} color="gray.500" />
                <Text color="gray.600">{currentUser?.email}</Text>
              </HStack>
              {currentUser?.emailVerified && (
                <Badge colorScheme="green" fontSize="xs">
                  <HStack spacing={1}>
                    <Icon as={Shield} w={3} h={3} />
                    <Text>{t('profile.verified')}</Text>
                  </HStack>
                </Badge>
              )}
            </VStack>
            <Button
              leftIcon={<Icon as={Edit} />}
              colorScheme="teal"
              variant="outline"
              onClick={() => navigate("/profile-edit")}
            >
              {t('profile.editProfile')}
            </Button>
          </HStack>

          <Divider mb={6} />

          {/* Contact Information */}
          <SimpleGrid columns={{ base: 1, md: 2 }} spacing={4}>
            <HStack spacing={3}>
              <Icon as={Phone} w={5} h={5} color="teal.500" />
              <VStack align="start" spacing={0}>
                <Text fontSize="xs" color="gray.500">{t('form.phone')}</Text>
                <Text fontSize="sm">{userData?.phoneNumber || t('profile.notProvided')}</Text>
              </VStack>
            </HStack>

            <HStack spacing={3}>
              <Icon as={MapPin} w={5} h={5} color="teal.500" />
              <VStack align="start" spacing={0}>
                <Text fontSize="xs" color="gray.500">{t('form.address')}</Text>
                <Text fontSize="sm">{userData?.address || t('profile.notProvided')}</Text>
              </VStack>
            </HStack>

            <HStack spacing={3}>
              <Icon as={Calendar} w={5} h={5} color="teal.500" />
              <VStack align="start" spacing={0}>
                <Text fontSize="xs" color="gray.500">{t('form.dob')}</Text>
                <Text fontSize="sm">{userData?.dateOfBirth || t('profile.notProvided')}</Text>
              </VStack>
            </HStack>

            <HStack spacing={3}>
              <Icon as={Shield} w={5} h={5} color="teal.500" />
              <VStack align="start" spacing={0}>
                <Text fontSize="xs" color="gray.500">{t('passport.nationality')}</Text>
                <Text fontSize="sm">{userData?.nationality || "Zambian"}</Text>
              </VStack>
            </HStack>
          </SimpleGrid>
        </Box>

        {/* Settings */}
        <Box bg={cardBg} rounded="2xl" shadow="lg" p={6}>
          <Heading size="md" mb={6}>{t('profile.settings')}</Heading>

          <Stack spacing={4}>
            {/* Language Switcher */}
            <HStack justify="space-between" p={3} rounded="md" bg={bgColor}>
              <VStack align="start" spacing={0}>
                <Text fontWeight="bold">{t('profile.language')}</Text>
                <Text fontSize="sm" color="gray.500">
                  {t('profile.chooseLanguage')}
                </Text>
              </VStack>
              <LanguageSwitcher />
            </HStack>

            {/* Theme Toggle */}
            <HStack justify="space-between" p={3} rounded="md" bg={bgColor}>
              <VStack align="start" spacing={0}>
                <Text fontWeight="bold">{t('profile.theme')}</Text>
                <Text fontSize="sm" color="gray.500">
                  {colorMode === "light" ? t('profile.lightMode') : t('profile.darkMode')}
                </Text>
              </VStack>
              <IconButton
                aria-label="Toggle dark mode"
                onClick={toggleColorMode}
                icon={colorMode === "light" ? <FaMoon /> : <FaSun />}
                colorScheme="teal"
                variant="ghost"
              />
            </HStack>

            {/* Password Reset */}
            <HStack justify="space-between" p={3} rounded="md" bg={bgColor}>
              <VStack align="start" spacing={0}>
                <Text fontWeight="bold">{t('profile.password')}</Text>
                <Text fontSize="sm" color="gray.500">
                  {t('profile.changePassword')}
                </Text>
              </VStack>
              <Button
                size="sm"
                colorScheme="blue"
                variant="outline"
                onClick={() => navigate("/forgot-password")}
              >
                {t('profile.reset')}
              </Button>
            </HStack>

            {/* Account Status */}
            <HStack justify="space-between" p={3} rounded="md" bg={bgColor}>
              <VStack align="start" spacing={0}>
                <Text fontWeight="bold">{t('profile.accountStatus')}</Text>
                <Text fontSize="sm" color="gray.500">
                  {t('profile.memberSince')} {new Date(userData?.createdAt).toLocaleDateString()}
                </Text>
              </VStack>
              <Badge colorScheme="green">{t('profile.active')}</Badge>
            </HStack>
          </Stack>
        </Box>

        {/* Danger Zone */}
        <Box bg={cardBg} rounded="2xl" shadow="lg" p={6}>
          <Heading size="md" mb={4} color="red.500">{t('profile.dangerZone')}</Heading>
          <VStack spacing={3}>
            <Button
              colorScheme="red"
              size="lg"
              width="full"
              onClick={handleLogout}
            >
              {t('auth.logout')}
            </Button>
          </VStack>
        </Box>
      </VStack>
    </Container>
  );
};

export default ProfilePage;
