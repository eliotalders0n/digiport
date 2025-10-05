# Digiport - Digital Passports Initiative

Welcome to **Digiport**, an innovative initiative aimed at exploring the possibility of introducing digital passports in Zambia. This project is designed to simplify and modernize the passport renewal process through a digital platform, providing users with a seamless, secure, and efficient way to manage their passport-related services.

> **🚀 PRODUCTION READY:** This project is now a production-ready, enterprise-grade system with advanced features including admin dashboard, real-time notifications, payment integration, file uploads, multi-language support, and comprehensive security.

## 📚 Documentation

- 📖 **[PROJECT_DOCUMENTATION.md](PROJECT_DOCUMENTATION.md)** - Complete project documentation (START HERE)
- 🤖 **[CLAUDE.md](CLAUDE.md)** - Claude Code AI integration guide

## Table of Contents

- [Introduction](#introduction)
- [Features](#features)
- [Technologies](#technologies)
- [Installation](#installation)
- [Usage](#usage)
- [Contributing](#contributing)
- [License](#license)

## Introduction

Digiport is an enterprise-grade digital solution that modernizes the passport application and renewal process for Zambia. Through this web platform, users can easily access services including passport applications, renewals, document uploads, payment processing, appointment booking, and real-time application tracking.

**Live Platform:** [https://digiport-dc.web.app/](https://digiport-dc.web.app/)

## Features

### ✅ Core Features
- **Authentication**: Email/password, 2FA (SMS & Authenticator), email verification
- **User Dashboard**: Real-time application tracking and statistics
- **Passport Services**: New applications, renewals, editing, tracking
- **Admin Panel**: Complete management dashboard with user & application controls
- **Payment Integration**: Stripe, MTN Mobile Money, Airtel Money
- **Document Management**: Upload, scan (OCR), manage documents
- **Appointments**: Calendar-based booking system with 4 office locations
- **Notifications**: Real-time updates via in-app and SMS
- **Multi-Language**: English, Bemba, Nyanja, Tonga
- **QR Verification**: Generate and verify passport authenticity
- **Live Chat**: Real-time customer support
- **PWA**: Offline support, installable app

### 🎨 UI/UX
- Clean black & white minimalist design
- Mobile-first responsive layout
- Loading skeletons for better perceived performance
- Error boundaries for graceful error handling
- Comprehensive form validation with real-time feedback

## Technologies

Digiport is built with the following technologies:

- **Frontend**: React
- **Backend**: Firebase (Firestore, Authentication, and Storage)
- **Hosting**: Firebase Hosting
- **Authentication**: Firebase Auth for user management
- **Database**: Firebase Firestore for data storage
- **File Storage**: Firebase Storage for storing user documents

## Installation

### Prerequisites

- Node.js (v14 or higher)
- npm (v6 or higher)

### Quick Start

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Configure Environment Variables**
   ```bash
   cp .env.example .env
   # Update .env with your Firebase credentials
   ```

3. **Set up Firebase**
   - Go to [Firebase Console](https://console.firebase.google.com/)
   - Enable **Email/Password** authentication
   - Create **Firestore Database**
   - Apply security rules from [PROJECT_DOCUMENTATION.md](PROJECT_DOCUMENTATION.md)

4. **Run the Application**
   ```bash
   npm start
   ```
   The app will be available at [http://localhost:3000](http://localhost:3000)

**For complete setup instructions, see [PROJECT_DOCUMENTATION.md](PROJECT_DOCUMENTATION.md)**

## Usage

Once the application is running, you can access it via the provided URL (either locally or on the deployed version).

### Authentication

Users can sign up or log in using their email address through Firebase Authentication. A confirmation email will be sent to users after sign-up.

### Passport Renewal

After logging in, users will be able to access a simple interface to initiate the passport renewal process, upload necessary documents, and track the status of their renewal.

### Document Uploads

Users can upload documents (e.g., ID, proof of residency) through Firebase Storage. All documents are stored securely, and users will be able to check the status of their uploaded files.

## Contributing

We welcome contributions to Digiport! If you would like to contribute, please fork the repository and submit a pull request.

### Steps for Contributing:

1. Fork the repository.
2. Create a new branch (`git checkout -b feature-branch`).
3. Make your changes.
4. Commit your changes (`git commit -am 'Add new feature'`).
5. Push to your branch (`git push origin feature-branch`).
6. Create a new pull request.

Please make sure your code passes all tests and follows the project's coding style.

## License

Digiport is licensed under the [MIT License](LICENSE).

---
