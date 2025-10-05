import { useState, useRef, useEffect } from "react";
import {
  Box,
  VStack,
  HStack,
  IconButton,
  Input,
  Text,
  Avatar,
  useDisclosure,
  Collapse,
  Badge,
  Spinner,
  Tooltip,
} from "@chakra-ui/react";
import { MessageCircle, X, Send, Sparkles } from "lucide-react";
import { collection, query, where, getDocs, doc, getDoc } from "firebase/firestore";
import { db } from "../firebaseConfig";
import aiService from "../services/aiService";
import { useAuth } from "../contexts/AuthContext";
import { useRBAC } from "../contexts/RBACContext";

const AIChatbot = () => {
  const { isOpen, onToggle } = useDisclosure();
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content:
        "Hello! 👋 I'm your AI passport assistant. How can I help you today?",
    },
  ]);
  const [inputMessage, setInputMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [userData, setUserData] = useState(null);
  const [userApplications, setUserApplications] = useState([]);
  const messagesEndRef = useRef(null);
  const { currentUser } = useAuth();
  const { userRole, getRoleName } = useRBAC();

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Fetch user data and applications when chatbot opens
  useEffect(() => {
    const fetchUserContext = async () => {
      if (!currentUser || !isOpen) return;

      try {
        // Fetch user profile from Firestore
        const userDocRef = doc(db, "users", currentUser.uid);
        const userDocSnap = await getDoc(userDocRef);

        let userData = null;
        if (userDocSnap.exists()) {
          userData = userDocSnap.data();
          setUserData(userData);
        }

        // Fetch user's applications
        const appsQuery = query(
          collection(db, "applications"),
          where("userId", "==", currentUser.uid)
        );
        const appsSnapshot = await getDocs(appsQuery);
        const apps = appsSnapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        setUserApplications(apps);

        // Update greeting with personalized info if this is the first open
        if (messages.length === 1 && userData) {
          const userName = userData.fullName || "there";
          const appCount = apps.length;
          const greeting = appCount > 0
            ? `Hello ${userName}! 👋 I'm your AI passport assistant. I can see you have ${appCount} application${appCount !== 1 ? 's' : ''} with us. How can I help you today?`
            : `Hello ${userName}! 👋 I'm your AI passport assistant. How can I help you today?`;

          setMessages([
            {
              role: "assistant",
              content: greeting,
            },
          ]);
        }
      } catch (error) {
        console.error("Error fetching user context:", error);
      }
    };

    fetchUserContext();
  }, [currentUser, isOpen]);

  const sendMessage = async () => {
    if (!inputMessage.trim() || isLoading) return;

    const userMessage = inputMessage.trim();
    setInputMessage("");

    // Add user message
    setMessages((prev) => [...prev, { role: "user", content: userMessage }]);
    setIsLoading(true);

    try {
      // Prepare user context for the AI
      const userContext = {
        email: currentUser?.email,
        role: userRole,
        roleName: getRoleName(),
        hasProfile: !!userData,
        profileData: userData
          ? {
              fullName: userData.fullName,
              phoneNumber: userData.phoneNumber,
              address: userData.address,
              dateOfBirth: userData.dateOfBirth,
            }
          : null,
        applicationsCount: userApplications.length,
        applications: userApplications.map((app) => ({
          id: app.id,
          type: app.applicationType,
          status: app.status,
          createdAt: app.createdAt,
          trackingNumber: app.trackingNumber,
        })),
      };

      // Get conversation history for context (skip the initial greeting)
      const conversationHistory = messages
        .slice(1) // Skip first message (assistant's greeting)
        .map((msg) => ({
          role: msg.role === "assistant" ? "model" : "user",
          parts: [{ text: msg.content }],
        }));

      // Enhanced prompt with user context
      const contextualMessage = `User Context:
${JSON.stringify(userContext, null, 2)}

User Question: ${userMessage}`;

      // Get AI response with context
      const response = await aiService.chatbotResponse(
        contextualMessage,
        conversationHistory
      );

      // Add AI response
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: response },
      ]);
    } catch (error) {
      console.error("AI Chatbot Error:", error);
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content:
            "Sorry, I encountered an error. Please try again or contact support.",
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  // Quick action suggestions based on user context
  const getQuickActions = () => {
    if (userApplications.length > 0) {
      return [
        "What's my application status?",
        "What documents do I need?",
        "How long until my passport is ready?",
        "How do I renew my passport?",
      ];
    }
    return [
      "How do I apply for a passport?",
      "What documents do I need?",
      "How much does it cost?",
      "How long does it take?",
    ];
  };

  const quickActions = getQuickActions();

  const handleQuickAction = (action) => {
    setInputMessage(action);
  };

  return (
    <>
      {/* Chat Toggle Button */}
      <Box position="fixed" bottom="70px" right="20px" zIndex={9999}>
        <Tooltip label="AI Assistant" placement="left">
          <IconButton
            icon={isOpen ? <X size={24} /> : <MessageCircle size={24} />}
            onClick={onToggle}
            size="lg"
            colorScheme="blackAlpha"
            bg="black"
            color="white"
            borderRadius="full"
            boxShadow="lg"
            _hover={{ transform: "scale(1.1)" }}
            transition="all 0.2s"
          >
            <Badge
              position="absolute"
              top="-1"
              right="-1"
              colorScheme="green"
              borderRadius="full"
              boxSize="12px"
            >
              <Sparkles size={8} />
            </Badge>
          </IconButton>
        </Tooltip>
      </Box>

      {/* Chat Window */}
      <Collapse in={isOpen} animateOpacity>
        <Box
          position="fixed"
          bottom="120px"
          right="20px"
          width={{ base: "90vw", md: "400px" }}
          height="600px"
          bg="white"
          borderRadius="lg"
          boxShadow="2xl"
          border="2px solid black"
          display="flex"
          flexDirection="column"
        >
          {/* Header */}
          <HStack
            p={4}
            borderBottom="2px solid black"
            bg="black"
            color="white"
            borderTopRadius="lg"
          >
            <Sparkles size={20} />
            <VStack align="start" spacing={0} flex={1}>
              <Text fontWeight="bold">AI Assistant</Text>
              <Text fontSize="xs" color="gray.300">
                Powered by Gemini
              </Text>
            </VStack>
            <IconButton
              icon={<X size={20} />}
              onClick={onToggle}
              size="sm"
              variant="ghost"
              color="white"
              _hover={{ bg: "whiteAlpha.200" }}
            />
          </HStack>

          {/* Messages */}
          <VStack
            flex={1}
            overflowY="auto"
            p={4}
            spacing={4}
            align="stretch"
            bg="gray.50"
          >
            {messages.map((message, index) => (
              <HStack
                key={index}
                align="start"
                justify={message.role === "user" ? "flex-end" : "flex-start"}
              >
                {message.role === "assistant" && (
                  <Avatar
                    size="sm"
                    bg="black"
                    color="white"
                    icon={<Sparkles size={16} />}
                  />
                )}
                <Box
                  maxW="80%"
                  bg={message.role === "user" ? "black" : "white"}
                  color={message.role === "user" ? "white" : "black"}
                  p={3}
                  borderRadius="lg"
                  border={message.role === "assistant" ? "1px solid" : "none"}
                  borderColor="gray.200"
                >
                  <Text fontSize="sm" whiteSpace="pre-wrap">
                    {message.content}
                  </Text>
                </Box>
                {message.role === "user" && (
                  <Avatar size="sm" name={currentUser?.email} bg="gray.600" />
                )}
              </HStack>
            ))}

            {isLoading && (
              <HStack align="start">
                <Avatar
                  size="sm"
                  bg="black"
                  color="white"
                  icon={<Sparkles size={16} />}
                />
                <Box
                  bg="white"
                  p={3}
                  borderRadius="lg"
                  border="1px solid"
                  borderColor="gray.200"
                >
                  <Spinner size="sm" />
                </Box>
              </HStack>
            )}

            <div ref={messagesEndRef} />
          </VStack>

          {/* Quick Actions */}
          {messages.length <= 2 && (
            <HStack
              p={2}
              spacing={2}
              overflowX="auto"
              borderTop="1px solid"
              borderColor="gray.200"
            >
              {quickActions.map((action, index) => (
                <Box
                  key={index}
                  as="button"
                  onClick={() => handleQuickAction(action)}
                  px={3}
                  py={1}
                  fontSize="xs"
                  bg="gray.100"
                  border="1px solid"
                  borderColor="gray.300"
                  borderRadius="full"
                  whiteSpace="nowrap"
                  _hover={{ bg: "gray.200" }}
                >
                  {action}
                </Box>
              ))}
            </HStack>
          )}

          {/* Input */}
          <HStack p={3} borderTop="2px solid black">
            <Input
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask me anything..."
              size="md"
              border="2px solid"
              borderColor="gray.300"
              _focus={{ borderColor: "black" }}
              disabled={isLoading}
            />
            <IconButton
              icon={<Send size={20} />}
              onClick={sendMessage}
              colorScheme="blackAlpha"
              bg="black"
              color="white"
              isLoading={isLoading}
              _hover={{ bg: "gray.800" }}
            />
          </HStack>
        </Box>
      </Collapse>
    </>
  );
};

export default AIChatbot;
