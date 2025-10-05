import React, { useState, useEffect } from 'react';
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
  Select,
  FormControl,
  FormLabel,
  useToast,
  HStack,
  Badge,
  SimpleGrid,
} from '@chakra-ui/react';
import { format, addDays, setHours, setMinutes, isBefore, isAfter, startOfDay } from 'date-fns';
import Calendar from 'react-calendar';
import 'react-calendar/dist/Calendar.css';
import { collection, addDoc, query, where, getDocs } from 'firebase/firestore';
import { db } from '../firebaseConfig';
import { useAuth } from '../contexts/AuthContext';
import smsService from '../services/smsService';

const AppointmentBooking = ({ isOpen, onClose, applicationId }) => {
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [selectedTime, setSelectedTime] = useState('');
  const [selectedLocation, setSelectedLocation] = useState('');
  const [loading, setLoading] = useState(false);
  const [availableSlots, setAvailableSlots] = useState([]);
  const [bookedSlots, setBookedSlots] = useState([]);
  const toast = useToast();
  const { currentUser } = useAuth();

  // Office locations
  const locations = [
    { id: 'lusaka', name: 'Lusaka Immigration Office', address: 'Cairo Road, Lusaka' },
    { id: 'ndola', name: 'Ndola Immigration Office', address: 'Buteko Avenue, Ndola' },
    { id: 'kitwe', name: 'Kitwe Immigration Office', address: 'Freedom Avenue, Kitwe' },
    { id: 'livingstone', name: 'Livingstone Immigration Office', address: 'Mosi-oa-Tunya Road, Livingstone' },
  ];

  // Available time slots (9 AM - 4 PM, 30-minute intervals)
  const generateTimeSlots = () => {
    const slots = [];
    for (let hour = 9; hour <= 16; hour++) {
      for (let minute of [0, 30]) {
        if (hour === 16 && minute === 30) break; // Don't include 4:30 PM
        const time = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
        slots.push(time);
      }
    }
    return slots;
  };

  // Fetch booked appointments for selected date and location
  useEffect(() => {
    const fetchBookedAppointments = async () => {
      if (!selectedDate || !selectedLocation) return;

      try {
        const startOfSelectedDay = startOfDay(selectedDate);
        const endOfSelectedDay = new Date(startOfSelectedDay);
        endOfSelectedDay.setHours(23, 59, 59, 999);

        const q = query(
          collection(db, 'appointments'),
          where('location', '==', selectedLocation),
          where('appointmentDate', '>=', startOfSelectedDay.toISOString()),
          where('appointmentDate', '<=', endOfSelectedDay.toISOString())
        );

        const snapshot = await getDocs(q);
        const booked = snapshot.docs.map(doc => {
          const data = doc.data();
          const dateTime = new Date(data.appointmentDate);
          return format(dateTime, 'HH:mm');
        });

        setBookedSlots(booked);
      } catch (error) {
        console.error('Error fetching appointments:', error);
      }
    };

    fetchBookedAppointments();
  }, [selectedDate, selectedLocation]);

  // Check if date is available for booking (not in the past, not Sunday, max 30 days ahead)
  const isDateAvailable = (date) => {
    const today = startOfDay(new Date());
    const maxDate = addDays(today, 30);
    const dayOfWeek = date.getDay();

    return (
      !isBefore(date, today) &&
      !isAfter(date, maxDate) &&
      dayOfWeek !== 0 // Not Sunday
    );
  };

  const handleBookAppointment = async () => {
    if (!selectedDate || !selectedTime || !selectedLocation) {
      toast({
        title: 'Missing Information',
        description: 'Please select date, time, and location',
        status: 'warning',
        duration: 3000,
        isClosable: true,
      });
      return;
    }

    setLoading(true);

    try {
      // Create appointment date-time
      const [hours, minutes] = selectedTime.split(':');
      const appointmentDateTime = setMinutes(setHours(selectedDate, parseInt(hours)), parseInt(minutes));

      // Save appointment to Firestore
      const appointmentData = {
        userId: currentUser.uid,
        applicationId: applicationId || 'N/A',
        appointmentDate: appointmentDateTime.toISOString(),
        location: selectedLocation,
        locationName: locations.find(l => l.id === selectedLocation)?.name,
        status: 'scheduled',
        createdAt: new Date().toISOString(),
      };

      const docRef = await addDoc(collection(db, 'appointments'), appointmentData);

      // Send SMS confirmation
      // Get user's phone number from Firestore
      const userDoc = await getDocs(
        query(collection(db, 'users'), where('__name__', '==', currentUser.uid))
      );

      if (!userDoc.empty) {
        const userData = userDoc.docs[0].data();
        if (userData.phoneNumber) {
          const locationName = locations.find(l => l.id === selectedLocation)?.name;
          const formattedDate = format(appointmentDateTime, 'MMMM dd, yyyy \'at\' h:mm a');
          await smsService.sendAppointmentReminderSMS(
            userData.phoneNumber,
            formattedDate,
            locationName
          );
        }
      }

      toast({
        title: 'Appointment Booked',
        description: `Your appointment is confirmed for ${format(appointmentDateTime, 'MMMM dd, yyyy \'at\' h:mm a')}`,
        status: 'success',
        duration: 5000,
        isClosable: true,
      });

      onClose();
    } catch (error) {
      console.error('Error booking appointment:', error);
      toast({
        title: 'Booking Failed',
        description: error.message,
        status: 'error',
        duration: 5000,
        isClosable: true,
      });
    } finally {
      setLoading(false);
    }
  };

  const allTimeSlots = generateTimeSlots();

  return (
    <Modal isOpen={isOpen} onClose={onClose} size="xl" isCentered>
      <ModalOverlay backdropFilter="blur(4px)" />
      <ModalContent border="2px solid black" borderRadius="xl" maxH="90vh" overflowY="auto">
        <ModalHeader borderBottom="2px solid" borderColor="gray.200">
          <Text fontSize="xl" fontWeight="black">Book Appointment</Text>
          <Text fontSize="sm" fontWeight="normal" color="gray.600" mt={1}>
            Schedule your passport collection or interview
          </Text>
        </ModalHeader>
        <ModalCloseButton />
        <ModalBody py={6}>
          <VStack spacing={6} align="stretch">
            {/* Location Selection */}
            <FormControl isRequired>
              <FormLabel fontWeight="bold">Select Office Location</FormLabel>
              <Select
                placeholder="Choose office location"
                value={selectedLocation}
                onChange={(e) => setSelectedLocation(e.target.value)}
                size="lg"
                borderWidth="2px"
              >
                {locations.map((location) => (
                  <option key={location.id} value={location.id}>
                    {location.name}
                  </option>
                ))}
              </Select>
              {selectedLocation && (
                <Text fontSize="sm" color="gray.600" mt={2}>
                  📍 {locations.find(l => l.id === selectedLocation)?.address}
                </Text>
              )}
            </FormControl>

            {/* Calendar */}
            <FormControl isRequired>
              <FormLabel fontWeight="bold">Select Date</FormLabel>
              <Box
                border="2px solid"
                borderColor="black"
                borderRadius="lg"
                p={4}
                className="custom-calendar"
              >
                <Calendar
                  onChange={setSelectedDate}
                  value={selectedDate}
                  tileDisabled={({ date }) => !isDateAvailable(date)}
                  minDate={new Date()}
                  maxDate={addDays(new Date(), 30)}
                />
              </Box>
              <Text fontSize="xs" color="gray.600" mt={2}>
                * Sundays are not available. Appointments can be booked up to 30 days in advance.
              </Text>
            </FormControl>

            {/* Time Slots */}
            {selectedDate && selectedLocation && (
              <FormControl isRequired>
                <FormLabel fontWeight="bold">
                  Select Time - {format(selectedDate, 'MMMM dd, yyyy')}
                </FormLabel>
                <SimpleGrid columns={3} spacing={3}>
                  {allTimeSlots.map((time) => {
                    const isBooked = bookedSlots.includes(time);
                    const isSelected = selectedTime === time;

                    return (
                      <Button
                        key={time}
                        onClick={() => !isBooked && setSelectedTime(time)}
                        variant={isSelected ? 'solid' : 'outline'}
                        isDisabled={isBooked}
                        size="md"
                        position="relative"
                      >
                        {time}
                        {isBooked && (
                          <Badge
                            position="absolute"
                            top="-8px"
                            right="-8px"
                            colorScheme="red"
                            fontSize="8px"
                          >
                            Booked
                          </Badge>
                        )}
                      </Button>
                    );
                  })}
                </SimpleGrid>
              </FormControl>
            )}

            {/* Summary */}
            {selectedDate && selectedTime && selectedLocation && (
              <Box
                p={4}
                bg="gray.50"
                borderRadius="lg"
                border="2px solid black"
              >
                <Text fontWeight="bold" mb={2}>Appointment Summary</Text>
                <VStack align="stretch" spacing={1}>
                  <HStack justify="space-between">
                    <Text fontSize="sm" color="gray.600">Date:</Text>
                    <Text fontWeight="medium">{format(selectedDate, 'MMMM dd, yyyy')}</Text>
                  </HStack>
                  <HStack justify="space-between">
                    <Text fontSize="sm" color="gray.600">Time:</Text>
                    <Text fontWeight="medium">{selectedTime}</Text>
                  </HStack>
                  <HStack justify="space-between">
                    <Text fontSize="sm" color="gray.600">Location:</Text>
                    <Text fontWeight="medium" fontSize="sm">
                      {locations.find(l => l.id === selectedLocation)?.name}
                    </Text>
                  </HStack>
                </VStack>
              </Box>
            )}

            {/* Action Buttons */}
            <HStack spacing={3}>
              <Button
                variant="solid"
                size="lg"
                width="full"
                onClick={handleBookAppointment}
                isLoading={loading}
                isDisabled={!selectedDate || !selectedTime || !selectedLocation}
              >
                Confirm Appointment
              </Button>
              <Button
                variant="outline"
                size="lg"
                onClick={onClose}
                isDisabled={loading}
              >
                Cancel
              </Button>
            </HStack>
          </VStack>
        </ModalBody>
      </ModalContent>

      <style>{`
        .custom-calendar {
          width: 100%;
        }
        .custom-calendar .react-calendar {
          width: 100%;
          border: none;
        }
        .custom-calendar .react-calendar__tile--active {
          background: black !important;
          color: white;
        }
        .custom-calendar .react-calendar__tile--now {
          background: #f7f7f7;
        }
        .custom-calendar .react-calendar__tile:disabled {
          background: #f5f5f5;
          color: #ccc;
        }
      `}</style>
    </Modal>
  );
};

export default AppointmentBooking;
