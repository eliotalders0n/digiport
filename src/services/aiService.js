// AI Service using Firebase Generative AI
import { initializeApp } from "firebase/app";
import { getAI, getGenerativeModel } from "firebase/ai";

// Initialize Firebase AI
const firebaseConfig = {
  apiKey: process.env.REACT_APP_FIREBASE_API_KEY,
  authDomain: process.env.REACT_APP_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.REACT_APP_FIREBASE_PROJECT_ID,
  storageBucket: process.env.REACT_APP_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.REACT_APP_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.REACT_APP_FIREBASE_APP_ID,
};

const app = initializeApp(firebaseConfig);
const ai = getAI(app);

// Get the Gemini Pro model
const model = getGenerativeModel(ai, {
  model: "gemini-2.5-flash", // or 'gemini-1.5-pro'
});

const aiService = {
  /**
   * Generate text response from AI
   * @param {string} prompt - The user's prompt
   * @returns {Promise<string>} AI generated response
   */
  async generateText(prompt) {
    try {
      const result = await model.generateContent(prompt);
      const response = await result.response;
      return response.text();
    } catch (error) {
      console.error("AI Generation Error:", error);
      throw error;
    }
  },

  /**
   * Generate streaming text response
   * @param {string} prompt - The user's prompt
   * @param {function} onChunk - Callback for each chunk
   */
  async generateTextStream(prompt, onChunk) {
    try {
      const result = await model.generateContentStream(prompt);

      for await (const chunk of result.stream) {
        const chunkText = chunk.text();
        onChunk(chunkText);
      }

      const response = await result.response;
      return response.text();
    } catch (error) {
      console.error("AI Streaming Error:", error);
      throw error;
    }
  },

  /**
   * Start a chat session
   * @param {Array} history - Previous chat history
   * @returns {Object} Chat session
   */
  startChat(history = []) {
    return model.startChat({
      history: history,
      generationConfig: {
        maxOutputTokens: 1000,
      },
    });
  },

  /**
   * Analyze an image with AI
   * @param {string} imageData - Base64 image data or URL
   * @param {string} prompt - What to ask about the image
   */
  async analyzeImage(imageData, prompt) {
    try {
      const imageParts = [
        {
          inlineData: {
            data: imageData.split(",")[1], // Remove data:image/jpeg;base64, prefix
            mimeType: "image/jpeg",
          },
        },
      ];

      const result = await model.generateContent([prompt, ...imageParts]);
      const response = await result.response;
      return response.text();
    } catch (error) {
      console.error("Image Analysis Error:", error);
      throw error;
    }
  },

  // Passport-specific AI functions below

  /**
   * Validate passport application data
   */
  async validateApplication(applicationData) {
    const prompt = `
      You are a passport application validator. Review this application data and identify any issues:

      ${JSON.stringify(applicationData, null, 2)}

      Check for:
      1. Missing required fields
      2. Invalid data formats (dates, phone numbers, etc.)
      3. Inconsistencies in information
      4. Potential fraud indicators

      Respond in JSON format with: { isValid: boolean, issues: [], suggestions: [] }
    `;

    const response = await this.generateText(prompt);
    try {
      return JSON.parse(response);
    } catch {
      return {
        isValid: false,
        issues: ["Unable to validate"],
        suggestions: [],
      };
    }
  },

  /**
   * Extract data from document image using AI
   */
  async extractDocumentData(imageData, documentType = "national_id") {
    const prompt = `
      Extract all text and data from this ${documentType} document.
      Return the data in JSON format with fields like:
      - fullName
      - dateOfBirth
      - idNumber
      - address
      - expiryDate

      Only include fields that are clearly visible in the document.
    `;

    const response = await this.analyzeImage(imageData, prompt);
    try {
      return JSON.parse(response);
    } catch {
      return { error: "Unable to extract data" };
    }
  },

  /**
   * Verify document authenticity
   */
  async verifyDocument(imageData, documentType = "national_id") {
    const prompt = `
      Analyze this ${documentType} document image for authenticity.

      Check for:
      1. Security features (holograms, watermarks, etc.)
      2. Print quality and consistency
      3. Photo quality and tampering signs
      4. Text alignment and formatting
      5. Any signs of forgery or alteration

      Respond with: { isAuthentic: boolean, confidence: number (0-100), issues: [], warnings: [] }
    `;

    const response = await this.analyzeImage(imageData, prompt);
    try {
      return JSON.parse(response);
    } catch {
      return {
        isAuthentic: false,
        confidence: 0,
        issues: ["Unable to verify"],
        warnings: [],
      };
    }
  },

  /**
   * Smart chatbot for passport queries
   */
  async chatbotResponse(userMessage, conversationHistory = []) {
    const systemPrompt = `You are a helpful assistant for Digiport, a digital passport system for Zambia.

You have access to the user's profile information, application status, and role in the system.
Use this context to provide personalized, relevant answers.

You can help with:
- Passport application process
- Required documents
- Fees and payment methods
- Application status tracking
- Appointment booking
- Profile information
- General passport information

IMPORTANT GUIDELINES:
- Use the provided user context to give personalized responses
- If asked about "my application" or "my status", refer to the user's actual applications in the context
- If the user has no applications, guide them on how to apply
- Be professional, concise, and helpful
- If you don't know something specific, suggest contacting support
- Format responses clearly with proper spacing

User question: ${userMessage}`;

    // If we have conversation history, use chat mode
    if (conversationHistory.length > 0) {
      try {
        const chat = this.startChat(conversationHistory);
        const result = await chat.sendMessage(systemPrompt);
        const response = result.response;
        return response.text();
      } catch (error) {
        console.error(
          "Chat history error, falling back to simple mode:",
          error
        );
        // Fallback to simple mode if history has issues
        return this.generateText(systemPrompt);
      }
    }

    // For first message, use simple generation
    return this.generateText(systemPrompt);
  },

  /**
   * Suggest missing documents based on application
   */
  async suggestDocuments(applicationData) {
    const prompt = `
      Based on this passport application, suggest which documents the user still needs to upload:

      ${JSON.stringify(applicationData, null, 2)}

      Standard required documents:
      - National ID or Birth Certificate
      - Proof of residence
      - Passport photos
      - Old passport (if renewal)

      Return JSON: { requiredDocuments: [], recommendedDocuments: [], notes: '' }
    `;

    const response = await this.generateText(prompt);
    try {
      return JSON.parse(response);
    } catch {
      return {
        requiredDocuments: [],
        recommendedDocuments: [],
        notes: "Unable to determine",
      };
    }
  },

  /**
   * Generate personalized application tips
   */
  async getApplicationTips(userData) {
    const prompt = `
      Generate 3-5 helpful, personalized tips for a passport applicant with this profile:

      ${JSON.stringify(userData, null, 2)}

      Consider their application type, urgency, and location.
      Return as JSON array of tip strings.
    `;

    const response = await this.generateText(prompt);
    try {
      return JSON.parse(response);
    } catch {
      return [
        "Complete all required fields",
        "Upload clear document photos",
        "Double-check your information",
      ];
    }
  },

  /**
   * Fraud detection analysis
   */
  async detectFraud(applicationData, uploadedDocuments) {
    const prompt = `
      Analyze this passport application for potential fraud:

      Application: ${JSON.stringify(applicationData, null, 2)}
      Documents Count: ${uploadedDocuments.length}

      Check for:
      1. Duplicate applications
      2. Inconsistent information
      3. Suspicious patterns
      4. Age/date mismatches

      Return: { riskLevel: 'low'|'medium'|'high', flags: [], recommendation: '' }
    `;

    const response = await this.generateText(prompt);
    try {
      return JSON.parse(response);
    } catch {
      return {
        riskLevel: "unknown",
        flags: [],
        recommendation: "Manual review required",
      };
    }
  },

  /**
   * Auto-fill form fields from document
   */
  async autoFillFromDocument(imageData) {
    const prompt = `
      Extract personal information from this ID document to auto-fill a passport application form.

      Return JSON with all available fields:
      {
        "fullName": "",
        "dateOfBirth": "",
        "placeOfBirth": "",
        "nationality": "Zambian",
        "gender": "",
        "idNumber": "",
        "address": ""
      }

      Only include fields that are clearly visible. Use null for missing fields.
    `;

    const response = await this.analyzeImage(imageData, prompt);
    try {
      return JSON.parse(response);
    } catch {
      return null;
    }
  },

  /**
   * Generate application summary
   */
  async summarizeApplication(applicationData) {
    const prompt = `
      Create a brief, professional summary of this passport application for review:

      ${JSON.stringify(applicationData, null, 2)}

      Keep it under 3 sentences. Highlight key information and application type.
    `;

    return await this.generateText(prompt);
  },

  /**
   * Translate text to local languages
   */
  async translate(text, targetLanguage = "bem") {
    const languageMap = {
      bem: "Bemba",
      nya: "Nyanja",
      ton: "Tonga",
    };

    const prompt = `Translate this text to ${languageMap[targetLanguage]}: "${text}"`;
    return await this.generateText(prompt);
  },
};

export default aiService;
