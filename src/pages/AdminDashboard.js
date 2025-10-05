import React, { useEffect, useState } from 'react';
import {
  Box,
  Container,
  VStack,
  HStack,
  Text,
  Button,
  Heading,
  Table,
  Thead,
  Tbody,
  Tr,
  Th,
  Td,
  Badge,
  Select,
  Input,
  InputGroup,
  InputLeftElement,
  useColorModeValue,
  useToast,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  ModalCloseButton,
  useDisclosure,
  Tabs,
  TabList,
  TabPanels,
  Tab,
  TabPanel,
  Icon,
  Stat,
  StatLabel,
  StatNumber,
  SimpleGrid,
} from '@chakra-ui/react';
import { Search, FileText, Users, Clock, CheckCircle } from 'lucide-react';
import { collection, getDocs, doc, updateDoc, query, orderBy } from 'firebase/firestore';
import { db } from '../firebaseConfig';
import { DashboardSkeleton } from '../components/LoadingSkeleton';

const AdminDashboard = () => {
  const [applications, setApplications] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedApp, setSelectedApp] = useState(null);
  const { isOpen, onOpen, onClose } = useDisclosure();
  const toast = useToast();
  const cardBg = useColorModeValue('white', 'gray.700');

  useEffect(() => {
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchData = async () => {
    try {
      // Fetch all applications (without orderBy to avoid index requirement)
      let appsQuery = query(collection(db, 'applications'));

      // Try to use orderBy if index exists
      try {
        appsQuery = query(collection(db, 'applications'), orderBy('createdAt', 'desc'));
      } catch (err) {
        console.log('Using query without orderBy');
      }

      const appsSnapshot = await getDocs(appsQuery);
      const appsData = appsSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));

      // Sort in memory
      appsData.sort((a, b) => {
        const dateA = a.createdAt ? new Date(a.createdAt) : new Date(0);
        const dateB = b.createdAt ? new Date(b.createdAt) : new Date(0);
        return dateB - dateA;
      });

      setApplications(appsData);

      // Fetch all users
      const usersSnapshot = await getDocs(collection(db, 'users'));
      const usersData = usersSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setUsers(usersData);

      console.log('Fetched applications:', appsData.length);
      console.log('Fetched users:', usersData.length);
    } catch (error) {
      console.error('Error fetching data:', error);
      toast({
        title: 'Error',
        description: error.message || 'Failed to fetch data',
        status: 'error',
        duration: 5000,
        isClosable: true,
      });
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (appId, newStatus) => {
    try {
      await updateDoc(doc(db, 'applications', appId), {
        status: newStatus,
        updatedAt: new Date().toISOString(),
      });

      setApplications(prev =>
        prev.map(app => app.id === appId ? { ...app, status: newStatus } : app)
      );

      toast({
        title: 'Success',
        description: `Application ${newStatus}`,
        status: 'success',
        duration: 3000,
        isClosable: true,
      });

      onClose();
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to update status',
        status: 'error',
        duration: 3000,
        isClosable: true,
      });
    }
  };

  const getStatusBadge = (status) => {
    const colors = {
      pending: 'orange',
      approved: 'green',
      rejected: 'red',
      processing: 'blue',
    };
    return (
      <Badge colorScheme={colors[status] || 'gray'}>
        {status?.toUpperCase() || 'PENDING'}
      </Badge>
    );
  };

  const filteredApplications = applications.filter(app => {
    const matchesSearch = app.fullName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         app.email?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || app.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const stats = [
    {
      label: 'Total Applications',
      value: applications.length,
      icon: FileText,
      color: 'blue.500',
    },
    {
      label: 'Pending',
      value: applications.filter(a => a.status === 'pending').length,
      icon: Clock,
      color: 'orange.500',
    },
    {
      label: 'Approved',
      value: applications.filter(a => a.status === 'approved').length,
      icon: CheckCircle,
      color: 'green.500',
    },
    {
      label: 'Total Users',
      value: users.length,
      icon: Users,
      color: 'purple.500',
    },
  ];

  if (loading) return <DashboardSkeleton />;

  return (
    <Container maxW="full" p={4} mb="80px">
      <VStack spacing={6} align="stretch">
        <Heading size="lg">Admin Dashboard</Heading>

        {/* Stats */}
        <SimpleGrid columns={{ base: 1, md: 2, lg: 4 }} spacing={4}>
          {stats.map((stat, index) => (
            <Box key={index} bg={cardBg} p={6} rounded="xl" shadow="md">
              <Stat>
                <HStack justify="space-between">
                  <Box>
                    <StatLabel>{stat.label}</StatLabel>
                    <StatNumber>{stat.value}</StatNumber>
                  </Box>
                  <Icon as={stat.icon} w={10} h={10} color={stat.color} />
                </HStack>
              </Stat>
            </Box>
          ))}
        </SimpleGrid>

        {/* Tabs */}
        <Box bg={cardBg} p={6} rounded="xl" shadow="md">
          <Tabs colorScheme="teal">
            <TabList>
              <Tab>Applications</Tab>
              <Tab>Users</Tab>
            </TabList>

            <TabPanels>
              {/* Applications Tab */}
              <TabPanel>
                <VStack spacing={4} align="stretch">
                  {/* Filters */}
                  <HStack spacing={4}>
                    <InputGroup flex={1}>
                      <InputLeftElement>
                        <Icon as={Search} color="gray.400" />
                      </InputLeftElement>
                      <Input
                        placeholder="Search by name or email"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                      />
                    </InputGroup>
                    <Select
                      value={statusFilter}
                      onChange={(e) => setStatusFilter(e.target.value)}
                      maxW="200px"
                    >
                      <option value="all">All Status</option>
                      <option value="pending">Pending</option>
                      <option value="approved">Approved</option>
                      <option value="rejected">Rejected</option>
                      <option value="processing">Processing</option>
                    </Select>
                  </HStack>

                  {/* Applications Table */}
                  <Box overflowX="auto">
                    <Table variant="simple">
                      <Thead>
                        <Tr>
                          <Th>Applicant</Th>
                          <Th>Type</Th>
                          <Th>Date</Th>
                          <Th>Status</Th>
                          <Th>Actions</Th>
                        </Tr>
                      </Thead>
                      <Tbody>
                        {filteredApplications.map((app) => (
                          <Tr key={app.id}>
                            <Td>
                              <Text fontWeight="medium">{app.fullName}</Text>
                              <Text fontSize="sm" color="gray.500">{app.phoneNumber}</Text>
                            </Td>
                            <Td>{app.type || 'New Passport'}</Td>
                            <Td>{new Date(app.createdAt).toLocaleDateString()}</Td>
                            <Td>{getStatusBadge(app.status)}</Td>
                            <Td>
                              <Button
                                size="sm"
                                colorScheme="blue"
                                onClick={() => {
                                  setSelectedApp(app);
                                  onOpen();
                                }}
                              >
                                Review
                              </Button>
                            </Td>
                          </Tr>
                        ))}
                      </Tbody>
                    </Table>
                  </Box>

                  {filteredApplications.length === 0 && (
                    <Text textAlign="center" color="gray.500" py={8}>
                      No applications found
                    </Text>
                  )}
                </VStack>
              </TabPanel>

              {/* Users Tab */}
              <TabPanel>
                <Box overflowX="auto">
                  <Table variant="simple">
                    <Thead>
                      <Tr>
                        <Th>Name</Th>
                        <Th>Email</Th>
                        <Th>Joined</Th>
                        <Th>Applications</Th>
                      </Tr>
                    </Thead>
                    <Tbody>
                      {users.map((user) => (
                        <Tr key={user.id}>
                          <Td>{user.fullName}</Td>
                          <Td>{user.email}</Td>
                          <Td>{new Date(user.createdAt).toLocaleDateString()}</Td>
                          <Td>
                            {applications.filter(a => a.userId === user.id).length}
                          </Td>
                        </Tr>
                      ))}
                    </Tbody>
                  </Table>
                </Box>
              </TabPanel>
            </TabPanels>
          </Tabs>
        </Box>
      </VStack>

      {/* Review Modal */}
      <Modal isOpen={isOpen} onClose={onClose} size="xl">
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>Application Details</ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            {selectedApp && (
              <VStack spacing={3} align="stretch">
                <HStack justify="space-between">
                  <Text fontWeight="bold">Status:</Text>
                  {getStatusBadge(selectedApp.status)}
                </HStack>
                <HStack justify="space-between">
                  <Text fontWeight="bold">Full Name:</Text>
                  <Text>{selectedApp.fullName}</Text>
                </HStack>
                <HStack justify="space-between">
                  <Text fontWeight="bold">Date of Birth:</Text>
                  <Text>{selectedApp.dateOfBirth}</Text>
                </HStack>
                <HStack justify="space-between">
                  <Text fontWeight="bold">Place of Birth:</Text>
                  <Text>{selectedApp.placeOfBirth}</Text>
                </HStack>
                <HStack justify="space-between">
                  <Text fontWeight="bold">Nationality:</Text>
                  <Text>{selectedApp.nationality}</Text>
                </HStack>
                <HStack justify="space-between">
                  <Text fontWeight="bold">Gender:</Text>
                  <Text>{selectedApp.gender}</Text>
                </HStack>
                <HStack justify="space-between">
                  <Text fontWeight="bold">Phone:</Text>
                  <Text>{selectedApp.phoneNumber}</Text>
                </HStack>
                <HStack justify="space-between">
                  <Text fontWeight="bold">Address:</Text>
                  <Text>{selectedApp.address}</Text>
                </HStack>
                <HStack justify="space-between">
                  <Text fontWeight="bold">Passport Type:</Text>
                  <Text>{selectedApp.passportType}</Text>
                </HStack>
                <HStack justify="space-between">
                  <Text fontWeight="bold">Applied:</Text>
                  <Text>{new Date(selectedApp.createdAt).toLocaleString()}</Text>
                </HStack>
              </VStack>
            )}
          </ModalBody>
          <ModalFooter>
            <HStack spacing={2}>
              <Button
                colorScheme="green"
                onClick={() => handleStatusUpdate(selectedApp.id, 'approved')}
              >
                Approve
              </Button>
              <Button
                colorScheme="blue"
                onClick={() => handleStatusUpdate(selectedApp.id, 'processing')}
              >
                Processing
              </Button>
              <Button
                colorScheme="red"
                onClick={() => handleStatusUpdate(selectedApp.id, 'rejected')}
              >
                Reject
              </Button>
              <Button variant="ghost" onClick={onClose}>
                Close
              </Button>
            </HStack>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </Container>
  );
};

export default AdminDashboard;
