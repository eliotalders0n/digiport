import React from "react";
import { BrowserRouter as Router, Route, Routes } from "react-router-dom";
import { ChakraProvider } from "@chakra-ui/react";
import { AuthProvider } from "./contexts/AuthContext";
import { RBACProvider } from "./contexts/RBACContext";
import ProtectedRoute from "./components/ProtectedRoute";
import ErrorBoundary from "./components/ErrorBoundary";
import EmailVerificationBanner from "./components/EmailVerificationBanner";
// import LiveChatSupport from "./components/LiveChatSupport";
import AIChatbot from "./components/AIChatbot";
import theme from "./theme";
import "./App.css";

// Import your page components
import HomePage from "./pages/HomePage";
import LoginPage from "./pages/LoginPage";
import AccountCreationPage from "./pages/AccountCreationPage";
import RenewPassportPage from "./pages/RenewPassportPage";
import ApplyNewPassportPage from "./pages/ApplyNewPassportPage";
import ConfirmationPage from "./pages/ConfirmationPage";
import TrackApplicationPage from "./pages/TrackApplicationPage";
import ProfilePage from "./pages/ProfileSettingsPage";
import ProfileEditPage from "./pages/ProfileEditPage";
import HelpPage from "./pages/HelpPage";
import PassportPage from "./pages/PassportPage";
import ForgotPasswordPage from "./pages/ForgotPasswordPage";
import AdminDashboard from "./pages/AdminDashboard";
import BottomNav from "./comps/bottomNav";
import EmergencyContactsPage from "./pages/EmergencyContacts";
import DocumentsPage from "./pages/Documents";
import EditApplicationPage from "./pages/EditApplicationPage";

function App() {
  return (
    <ErrorBoundary>
      <ChakraProvider theme={theme}>
        <AuthProvider>
          <RBACProvider>
            <Router>
              <div className="App">
                <EmailVerificationBanner />
                <Routes>
                  {/* Public routes */}
                  <Route path="/login" element={<LoginPage />} />
                  <Route
                    path="/create-account"
                    element={<AccountCreationPage />}
                  />
                  <Route
                    path="/forgot-password"
                    element={<ForgotPasswordPage />}
                  />
                  <Route
                    path="/emergency-contacts"
                    element={<EmergencyContactsPage />}
                  />
                  <Route path="/help" element={<HelpPage />} />

                  {/* Protected routes */}
                  <Route
                    path="/"
                    element={
                      <ProtectedRoute>
                        <HomePage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/admin"
                    element={
                      <ProtectedRoute>
                        <AdminDashboard />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/passport"
                    element={
                      <ProtectedRoute>
                        <PassportPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/renew-passport"
                    element={
                      <ProtectedRoute>
                        <RenewPassportPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/apply-new-passport"
                    element={
                      <ProtectedRoute>
                        <ApplyNewPassportPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/documents"
                    element={
                      <ProtectedRoute>
                        <DocumentsPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/confirmation"
                    element={
                      <ProtectedRoute>
                        <ConfirmationPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/track-application"
                    element={
                      <ProtectedRoute>
                        <TrackApplicationPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/edit-application/:applicationId"
                    element={
                      <ProtectedRoute>
                        <EditApplicationPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/profile-page"
                    element={
                      <ProtectedRoute>
                        <ProfilePage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/profile-edit"
                    element={
                      <ProtectedRoute>
                        <ProfileEditPage />
                      </ProtectedRoute>
                    }
                  />
                </Routes>
                <AIChatbot />
                <BottomNav />
                {/* <LiveChatSupport /> */}
              </div>
            </Router>
          </RBACProvider>
        </AuthProvider>
      </ChakraProvider>
    </ErrorBoundary>
  );
}

export default App;
