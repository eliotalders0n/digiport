import React, { useState, useEffect, useRef } from 'react';
import {
  Box,
  VStack,
  HStack,
  Text,
  Input,
  IconButton,
  Avatar,
  Badge,
  Collapse,
  useToast,
  Tooltip,
  Flex,
} from '@chakra-ui/react';
import { ChevronDownIcon, ChevronUpIcon } from '@chakra-ui/icons';
import {
  collection,
  addDoc,
  query,
  where,
  orderBy,
  onSnapshot,
  serverTimestamp,
  updateDoc,
  doc,
} from 'firebase/firestore';
import { db } from '../firebaseConfig';
import { useAuth } from '../contexts/AuthContext';
import { format } from 'date-fns';

const LiveChatSupport = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);
  const { currentUser } = useAuth();
  const toast = useToast();

  // Scroll to bottom when new messages arrive
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Listen to chat messages
  useEffect(() => {
    if (!currentUser) return;

    const q = query(
      collection(db, 'chatMessages'),
      where('userId', '==', currentUser.uid),
      orderBy('createdAt', 'asc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const msgs = [];
      let unread = 0;

      snapshot.forEach((doc) => {
        const data = doc.data();
        msgs.push({ id: doc.id, ...data });

        // Count unread messages from support
        if (data.sender === 'support' && !data.read) {
          unread++;
        }
      });

      setMessages(msgs);
      setUnreadCount(unread);

      // Mark messages as read when chat is open
      if (isOpen) {
        markAsRead();
      }
    });

    return () => unsubscribe();
  }, [currentUser, isOpen]);

  // Mark all support messages as read
  const markAsRead = async () => {
    if (!currentUser) return;

    try {
      const unreadMessages = messages.filter(
        (msg) => msg.sender === 'support' && !msg.read
      );

      for (const msg of unreadMessages) {
        await updateDoc(doc(db, 'chatMessages', msg.id), {
          read: true,
        });
      }

      setUnreadCount(0);
    } catch (error) {
      console.error('Error marking messages as read:', error);
    }
  };

  // Send message
  const handleSendMessage = async (e) => {
    e.preventDefault();

    if (!newMessage.trim()) return;

    setLoading(true);

    try {
      await addDoc(collection(db, 'chatMessages'), {
        userId: currentUser.uid,
        sender: 'user',
        message: newMessage.trim(),
        createdAt: serverTimestamp(),
        read: false,
      });

      setNewMessage('');

      // Auto-response for demo purposes
      setTimeout(async () => {
        await addDoc(collection(db, 'chatMessages'), {
          userId: currentUser.uid,
          sender: 'support',
          message: 'Thank you for your message. A support agent will respond shortly.',
          createdAt: serverTimestamp(),
          read: false,
        });
      }, 2000);
    } catch (error) {
      console.error('Error sending message:', error);
      toast({
        title: 'Failed to send',
        description: error.message,
        status: 'error',
        duration: 3000,
        isClosable: true,
      });
    } finally {
      setLoading(false);
    }
  };

  const toggleChat = () => {
    setIsOpen(!isOpen);
    if (!isOpen) {
      markAsRead();
    }
  };

  return (
    <Box
      position="fixed"
      bottom={{ base: "80px", md: "100px" }}
      right={{ base: "10px", md: "20px" }}
      zIndex="1000"
    >
      {/* Chat Window */}
      <Collapse in={isOpen} animateOpacity>
        <Box
          width={{ base: "calc(100vw - 20px)", md: "350px" }}
          maxWidth="350px"
          height={{ base: "450px", md: "500px" }}
          bg="white"
          border="2px solid black"
          borderRadius="xl"
          overflow="hidden"
          boxShadow="2xl"
          mb={2}
        >
          {/* Header */}
          <Box
            bg="black"
            color="white"
            p={{ base: 3, md: 4 }}
            borderBottom="2px solid black"
          >
            <HStack justify="space-between">
              <HStack spacing={{ base: 2, md: 3 }}>
                <Avatar size={{ base: "xs", md: "sm" }} name="Support" bg="white" color="black" />
                <VStack align="start" spacing={0}>
                  <Text fontWeight="bold" fontSize={{ base: "xs", md: "sm" }}>
                    Digiport Support
                  </Text>
                  <Text fontSize={{ base: "2xs", md: "xs" }} color="gray.300">
                    Online now
                  </Text>
                </VStack>
              </HStack>
              <IconButton
                icon={<ChevronDownIcon />}
                variant="ghost"
                color="white"
                onClick={toggleChat}
                size="sm"
                aria-label="Minimize chat"
                _hover={{ bg: 'whiteAlpha.200' }}
              />
            </HStack>
          </Box>

          {/* Messages */}
          <Box
            flex="1"
            overflowY="auto"
            p={{ base: 3, md: 4 }}
            bg="gray.50"
            height={{ base: "320px", md: "370px" }}
          >
            {messages.length === 0 ? (
              <VStack spacing={3} justify="center" height="full">
                <Text fontSize={{ base: "xs", md: "sm" }} color="gray.500" textAlign="center">
                  Welcome to Digiport Support! 👋
                </Text>
                <Text fontSize={{ base: "2xs", md: "xs" }} color="gray.400" textAlign="center">
                  How can we help you today?
                </Text>
              </VStack>
            ) : (
              <VStack spacing={{ base: 2, md: 3 }} align="stretch">
                {messages.map((msg) => (
                  <Flex
                    key={msg.id}
                    justify={msg.sender === 'user' ? 'flex-end' : 'flex-start'}
                  >
                    <Box
                      maxW="80%"
                      p={{ base: 2, md: 3 }}
                      borderRadius="lg"
                      bg={msg.sender === 'user' ? 'black' : 'white'}
                      color={msg.sender === 'user' ? 'white' : 'black'}
                      border={msg.sender === 'support' ? '2px solid' : 'none'}
                      borderColor="gray.300"
                    >
                      <Text fontSize={{ base: "xs", md: "sm" }}>{msg.message}</Text>
                      <Text
                        fontSize={{ base: "2xs", md: "xs" }}
                        color={msg.sender === 'user' ? 'whiteAlpha.700' : 'gray.500'}
                        mt={1}
                      >
                        {msg.createdAt && format(msg.createdAt.toDate(), 'h:mm a')}
                      </Text>
                    </Box>
                  </Flex>
                ))}
                <div ref={messagesEndRef} />
              </VStack>
            )}
          </Box>

          {/* Input */}
          <Box
            as="form"
            onSubmit={handleSendMessage}
            p={{ base: 2, md: 3 }}
            borderTop="2px solid"
            borderColor="gray.200"
            bg="white"
          >
            <HStack spacing={2}>
              <Input
                placeholder="Type your message..."
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                size={{ base: "sm", md: "md" }}
                fontSize={{ base: "xs", md: "sm" }}
                borderWidth="2px"
                isDisabled={loading}
              />
              <IconButton
                type="submit"
                icon={<Text fontSize={{ base: "md", md: "lg" }}>➤</Text>}
                variant="solid"
                isLoading={loading}
                size={{ base: "sm", md: "md" }}
                aria-label="Send message"
              />
            </HStack>
          </Box>
        </Box>
      </Collapse>

      {/* Chat Button */}
      <Tooltip label="Chat with support" placement="left">
        <Box position="relative">
          <IconButton
            icon={isOpen ? <ChevronDownIcon boxSize={{ base: 5, md: 6 }} /> : <Text fontSize={{ base: "xl", md: "2xl" }}>💬</Text>}
            onClick={toggleChat}
            size={{ base: "md", md: "lg" }}
            bg="black"
            color="white"
            borderRadius="full"
            boxShadow="2xl"
            _hover={{ bg: 'gray.800' }}
            width={{ base: "50px", md: "60px" }}
            height={{ base: "50px", md: "60px" }}
            aria-label="Toggle chat"
          />

          {/* Unread Badge */}
          {unreadCount > 0 && !isOpen && (
            <Badge
              position="absolute"
              top="-5px"
              right="-5px"
              colorScheme="red"
              borderRadius="full"
              fontSize={{ base: "2xs", md: "xs" }}
              minW={{ base: "20px", md: "24px" }}
              height={{ base: "20px", md: "24px" }}
              display="flex"
              alignItems="center"
              justifyContent="center"
              fontWeight="bold"
            >
              {unreadCount}
            </Badge>
          )}
        </Box>
      </Tooltip>
    </Box>
  );
};

export default LiveChatSupport;
