import React, { useState, useEffect } from 'react';
import {
  Box,
  Container,
  VStack,
  Text,
  Heading,
  useColorModeValue,
  SimpleGrid,
  Badge,
  HStack,
  Icon,
  Divider,
  Button,
} from '@chakra-ui/react';
import { collection, query, where, getDocs, orderBy } from 'firebase/firestore';
import { db } from '../firebaseConfig';
import { useAuth } from '../contexts/AuthContext';
import { FileText, Edit } from 'lucide-react';
import ApplicationTimeline from '../components/ApplicationTimeline';
import { DashboardSkeleton } from '../components/LoadingSkeleton';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

const TrackApplicationPage = () => {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const { currentUser } = useAuth();
  const { t } = useTranslation();
  const cardBg = useColorModeValue('white', 'gray.700');
  const navigate = useNavigate();

  useEffect(() => {
    fetchApplications();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUser]);

  const fetchApplications = async () => {
    if (!currentUser) {
      setLoading(false);
      return;
    }

    try {
      // Try with orderBy first
      let appsQuery = query(
        collection(db, 'applications'),
        where('userId', '==', currentUser.uid)
      );

      // Try to order by createdAt if available
      try {
        appsQuery = query(
          collection(db, 'applications'),
          where('userId', '==', currentUser.uid),
          orderBy('createdAt', 'desc')
        );
      } catch (err) {
        console.log('Using query without orderBy due to missing index');
      }

      const snapshot = await getDocs(appsQuery);
      const appsData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));

      console.log('Fetched applications for user:', currentUser.uid);
      console.log('Total applications found:', appsData.length);

      // Sort in memory if we couldn't use orderBy
      appsData.sort((a, b) => {
        const dateA = a.createdAt ? new Date(a.createdAt) : new Date(0);
        const dateB = b.createdAt ? new Date(b.createdAt) : new Date(0);
        return dateB - dateA;
      });

      setApplications(appsData);
    } catch (error) {
      console.error('Error fetching applications:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    const colors = {
      pending: 'orange',
      processing: 'blue',
      approved: 'green',
      rejected: 'red',
    };
    return (
      <Badge colorScheme={colors[status] || 'gray'} fontSize="sm">
        {status?.toUpperCase() || 'PENDING'}
      </Badge>
    );
  };

  if (loading) return <DashboardSkeleton />;

  return (
    <Container maxW="4xl" p={{ base: 3, md: 4 }} mb="80px">
      <VStack spacing={{ base: 4, md: 6 }} align="stretch">
        <Heading size={{ base: "md", md: "lg" }}>{t('application.trackApplications')}</Heading>

        {applications.length === 0 ? (
          <Box bg={cardBg} p={{ base: 8, md: 12 }} rounded="xl" textAlign="center">
            <Icon as={FileText} w={{ base: 12, md: 16 }} h={{ base: 12, md: 16 }} color="gray.400" mb={4} />
            <Text fontSize={{ base: "md", md: "lg" }} color="gray.500" mb={2}>
              {t('application.noApplicationsYet')}
            </Text>
            <Text fontSize={{ base: "xs", md: "sm" }} color="gray.400" mb={6}>
              {t('application.startByApplying')}
            </Text>
            <Button
              colorScheme="teal"
              size={{ base: "md", md: "lg" }}
              onClick={() => navigate('/apply-new-passport')}
            >
              {t('passport.applyForPassport')}
            </Button>
          </Box>
        ) : (
          <SimpleGrid columns={{ base: 1, lg: 1 }} spacing={{ base: 4, md: 6 }}>
            {applications.map((app) => (
              <Box key={app.id} bg={cardBg} p={{ base: 4, md: 6 }} rounded="xl" shadow="md">
                <VStack align="stretch" spacing={{ base: 3, md: 4 }}>
                  {/* Header */}
                  <HStack justify="space-between" flexWrap={{ base: "wrap", md: "nowrap" }} gap={2}>
                    <VStack align="start" spacing={1}>
                      <Text fontSize={{ base: "md", md: "lg" }} fontWeight="bold">
                        {app.type || 'Passport Application'}
                      </Text>
                      <Text fontSize={{ base: "xs", md: "sm" }} color="gray.500">
                        {t('application.applicationId')}: {app.id.slice(0, 8).toUpperCase()}
                      </Text>
                    </VStack>
                    <HStack>
                      {app.status === 'pending' && (
                        <Button
                          size={{ base: "xs", md: "sm" }}
                          leftIcon={<Icon as={Edit} />}
                          variant="outline"
                          colorScheme="teal"
                          onClick={() => navigate(`/edit-application/${app.id}`)}
                        >
                          {t('common.edit')}
                        </Button>
                      )}
                      {getStatusBadge(app.status)}
                    </HStack>
                  </HStack>

                  <Divider />

                  {/* Details */}
                  <SimpleGrid columns={{ base: 1, md: 2 }} spacing={{ base: 3, md: 4 }}>
                    <VStack align="start" spacing={2}>
                      <Text fontSize={{ base: "xs", md: "sm" }} fontWeight="bold">{t('application.personalInformation')}</Text>
                      <Text fontSize={{ base: "xs", md: "sm" }}>
                        <strong>{t('passport.fullName')}:</strong> {app.fullName}
                      </Text>
                      <Text fontSize={{ base: "xs", md: "sm" }}>
                        <strong>{t('passport.dateOfBirth')}:</strong> {app.dateOfBirth}
                      </Text>
                      <Text fontSize={{ base: "xs", md: "sm" }}>
                        <strong>{t('passport.type')}:</strong> {app.passportType}
                      </Text>
                    </VStack>

                    <VStack align="start" spacing={2}>
                      <Text fontSize={{ base: "xs", md: "sm" }} fontWeight="bold">{t('application.contactInformation')}</Text>
                      <Text fontSize={{ base: "xs", md: "sm" }}>
                        <strong>{t('form.phone')}:</strong> {app.phoneNumber}
                      </Text>
                      <Text fontSize={{ base: "xs", md: "sm" }}>
                        <strong>{t('form.address')}:</strong> {app.address}
                      </Text>
                    </VStack>
                  </SimpleGrid>

                  <Divider />

                  {/* Timeline */}
                  <Box>
                    <Text fontSize={{ base: "xs", md: "sm" }} fontWeight="bold" mb={{ base: 3, md: 4 }}>
                      {t('application.applicationTimeline')}
                    </Text>
                    <ApplicationTimeline
                      status={app.status}
                      createdAt={app.createdAt}
                      updatedAt={app.updatedAt}
                    />
                  </Box>
                </VStack>
              </Box>
            ))}
          </SimpleGrid>
        )}
      </VStack>
    </Container>
  );
};

export default TrackApplicationPage;
