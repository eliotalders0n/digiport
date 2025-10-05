# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Digiport is a digital passport application system for Zambia, built as a React SPA with Firebase backend. The application allows citizens to apply for new passports, renew existing ones, track applications, and manage documents online.

**Live deployment:** https://digiport-dc.web.app/

## Development Commands

### Essential Commands
```bash
npm install          # Install dependencies
npm start            # Start development server (localhost:3000)
npm run build        # Build for production
npm test             # Run tests
```

### Firebase Deployment
```bash
firebase deploy      # Deploy to Firebase Hosting
firebase serve       # Test production build locally
```

## Architecture

### Core Technology Stack
- **Frontend**: React 18.3 with React Router v6
- **UI Framework**: Chakra UI v2 with custom black/white theme (src/theme/index.js)
- **State Management**: React Context API (AuthContext, RBACContext)
- **Backend**: Firebase (Authentication, Firestore, Storage)
- **Internationalization**: i18next with 4 languages (English, Bemba, Nyanja, Tonga)
- **Forms**: React Hook Form with Yup validation
- **Payments**: Stripe integration

### Authentication & Authorization
- **Authentication**: Firebase Auth with email/password (src/contexts/AuthContext.js)
- **Authorization**: Role-Based Access Control (src/contexts/RBACContext.js)
- **Roles**: user, officer, admin, superadmin
- **Protected Routes**: All routes except /login, /create-account, /forgot-password, /emergency-contacts, /help require authentication

### Data Architecture

**Firestore Collections:**
- `users/{userId}` - User profiles with role field
- `applications/{applicationId}` - Passport applications (new/renewal)
- `notifications/{notificationId}` - User notifications

**Firebase Storage:**
- `uploads/{userId}/` - User document uploads (photos, IDs, etc.)

### Key Application Flow

1. **User Registration**: AccountCreationPage → Firebase Auth → users collection
2. **Passport Application**:
   - New: ApplyNewPassportPage → Multi-step form → applications collection
   - Renewal: RenewPassportPage → Form with existing passport data → applications collection
3. **Admin Review**: AdminDashboard → View/update applications → Status changes trigger notifications
4. **Document Upload**: FileUpload component → Firebase Storage → Document metadata in Firestore

### File Structure Highlights

**Pages:** All in `src/pages/`
- Authentication: LoginPage.js, AccountCreationPage.js, ForgotPasswordPage.js
- Applications: ApplyNewPassportPage.js, RenewPassportPage.js, EditApplicationPage.js
- User: HomePage.js, PassportPage.js, TrackApplicationPage.js, ProfileSettingsPage.js
- Admin: AdminDashboard.js

**Shared Components:** `src/components/`
- ProtectedRoute.js - Route authentication wrapper
- FileUpload.js - Document upload with Firebase Storage
- PaymentModal.js / PaymentGateway.js - Stripe integration
- NotificationCenter.js - Real-time notifications
- ApplicationTimeline.js - Application status tracking
- LiveChatSupport.js - Customer support widget
- TwoFactorAuth.js - 2FA with TOTP/QR codes
- DocumentScanner.js - OCR for document scanning
- LanguageSwitcher.js - i18n language selector

**Utilities:**
- src/utils/validationSchemas.js - Yup schemas for form validation
- src/hooks/usePasswordReset.js, useEmailVerification.js - Custom hooks

### Internationalization (i18n)

The app supports 4 languages with full translations in `src/i18n/config.js`:
- English (en) - default
- Bemba (bem)
- Nyanja (nya)
- Tonga (ton)

Language is auto-detected from browser or localStorage. Use `useTranslation()` hook for translations.

### Environment Configuration

Required environment variables in `.env`:
```
REACT_APP_FIREBASE_API_KEY
REACT_APP_FIREBASE_AUTH_DOMAIN
REACT_APP_FIREBASE_PROJECT_ID
REACT_APP_FIREBASE_STORAGE_BUCKET
REACT_APP_FIREBASE_MESSAGING_SENDER_ID
REACT_APP_FIREBASE_APP_ID
```

Optional:
```
REACT_APP_STRIPE_PUBLIC_KEY
REACT_APP_GOOGLE_ANALYTICS_ID
REACT_APP_SENTRY_DSN
```

See `.env.example` for template.

### Security Rules

**Firestore:** Users can only read/write their own data. Admin operations require server-side validation via role checks in RBACContext.

**Storage:** Users can only upload to their own folder (`uploads/{userId}/`).

### Key Features

1. **Multi-language Support**: 4 Zambian languages with complete translations
2. **RBAC System**: Granular permission system with 4 role levels
3. **Document Management**: Upload, view, delete documents with Firebase Storage
4. **Payment Integration**: Stripe for application fees
5. **Real-time Notifications**: Firestore-based notification system
6. **Application Timeline**: Visual tracking of application status
7. **2FA Authentication**: TOTP-based two-factor auth
8. **Document Scanner**: OCR for extracting data from physical documents
9. **Live Chat**: Customer support integration

### Admin Dashboard

Located at `/admin` (requires admin or superadmin role):
- View all applications across all users
- Update application status (pending → processing → approved/rejected → ready)
- Manage users and roles
- Analytics and reporting
- Batch operations

### Important Notes

- All Firebase operations use environment variables - never hardcode credentials
- The app uses Chakra UI's custom theme (black/white) defined in src/theme/index.js
- ProtectedRoute component handles authentication redirects
- Bottom navigation (src/comps/bottomNav.js) is shown on all protected routes
- EmailVerificationBanner shows if user email is not verified
- ErrorBoundary wraps entire app for error handling
