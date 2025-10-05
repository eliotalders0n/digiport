import { collection, addDoc } from 'firebase/firestore';
import { db } from '../firebaseConfig';

/**
 * SMS Service - Handles sending SMS notifications
 * In production, this should call a Firebase Cloud Function that uses Twilio
 * For now, we'll store SMS requests in Firestore and simulate sending
 */

class SMSService {
  /**
   * Send SMS notification
   * @param {string} phoneNumber - Recipient phone number
   * @param {string} message - SMS message content
   * @param {string} type - Type of notification
   * @returns {Promise<object>} - Result of SMS operation
   */
  async sendSMS(phoneNumber, message, type = 'general') {
    try {
      // Validate phone number format
      if (!this.validatePhoneNumber(phoneNumber)) {
        throw new Error('Invalid phone number format');
      }

      // Store SMS in Firestore queue
      const smsData = {
        to: phoneNumber,
        message: message,
        type: type,
        status: 'pending',
        createdAt: new Date().toISOString(),
        sentAt: null,
        error: null,
      };

      const docRef = await addDoc(collection(db, 'smsQueue'), smsData);

      console.log('SMS queued:', docRef.id);

      // In production, this would trigger a Cloud Function to send via Twilio
      // For now, simulate success
      return {
        success: true,
        messageId: docRef.id,
        message: 'SMS queued for delivery',
      };
    } catch (error) {
      console.error('SMS error:', error);
      return {
        success: false,
        error: error.message,
      };
    }
  }

  /**
   * Send application status update SMS
   */
  async sendApplicationStatusSMS(phoneNumber, applicationId, status) {
    const messages = {
      pending: `Your passport application ${applicationId} has been received and is under review.`,
      approved: `Great news! Your passport application ${applicationId} has been APPROVED. Please check your email for next steps.`,
      rejected: `Your passport application ${applicationId} requires additional information. Please log in to view details.`,
      processing: `Your passport application ${applicationId} is currently being processed.`,
      ready: `Your passport is ready for collection! Application ID: ${applicationId}. Please bring a valid ID.`,
    };

    const message = messages[status] || `Application ${applicationId} status: ${status}`;
    return this.sendSMS(phoneNumber, message, 'application_status');
  }

  /**
   * Send payment confirmation SMS
   */
  async sendPaymentConfirmationSMS(phoneNumber, amount, applicationId) {
    const message = `Payment of $${amount} received for application ${applicationId}. Thank you!`;
    return this.sendSMS(phoneNumber, message, 'payment_confirmation');
  }

  /**
   * Send appointment reminder SMS
   */
  async sendAppointmentReminderSMS(phoneNumber, appointmentDate, location) {
    const message = `Reminder: You have an appointment on ${appointmentDate} at ${location}. Please bring required documents.`;
    return this.sendSMS(phoneNumber, message, 'appointment_reminder');
  }

  /**
   * Send verification code SMS
   */
  async sendVerificationCodeSMS(phoneNumber, code) {
    const message = `Your verification code is: ${code}. Valid for 10 minutes. Do not share this code.`;
    return this.sendSMS(phoneNumber, message, 'verification_code');
  }

  /**
   * Send welcome SMS
   */
  async sendWelcomeSMS(phoneNumber, fullName) {
    const message = `Welcome to Digiport, ${fullName}! Your digital passport journey starts here. Visit our portal to get started.`;
    return this.sendSMS(phoneNumber, message, 'welcome');
  }

  /**
   * Validate phone number format (Zambian numbers)
   */
  validatePhoneNumber(phoneNumber) {
    // Remove spaces and special characters
    const cleaned = phoneNumber.replace(/[\s\-\(\)]/g, '');

    // Check if it's a valid Zambian number
    // Format: +260 followed by 9-10 digits
    // Or: 0 followed by 9-10 digits
    const zambianPattern = /^(\+260|0)[7-9][0-9]{8}$/;

    return zambianPattern.test(cleaned);
  }

  /**
   * Format phone number to international format
   */
  formatPhoneNumber(phoneNumber) {
    const cleaned = phoneNumber.replace(/[\s\-\(\)]/g, '');

    // Convert local format to international
    if (cleaned.startsWith('0')) {
      return '+260' + cleaned.substring(1);
    }

    // Already in international format
    if (cleaned.startsWith('+260')) {
      return cleaned;
    }

    // Add country code
    return '+260' + cleaned;
  }
}

export default new SMSService();
