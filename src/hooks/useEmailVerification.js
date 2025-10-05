import { useState } from 'react';
import { sendEmailVerification } from 'firebase/auth';
import { auth } from '../firebaseConfig';

export const useEmailVerification = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const sendVerification = async () => {
    if (!auth.currentUser) {
      setError('No user logged in');
      return { success: false, error: 'No user logged in' };
    }

    if (auth.currentUser.emailVerified) {
      setError('Email already verified');
      return { success: false, error: 'Email already verified' };
    }

    setLoading(true);
    setError(null);

    try {
      await sendEmailVerification(auth.currentUser);
      return { success: true };
    } catch (err) {
      const errorMessage = getErrorMessage(err.code);
      setError(errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setLoading(false);
    }
  };

  const getErrorMessage = (code) => {
    switch (code) {
      case 'auth/too-many-requests':
        return 'Too many requests. Please try again later';
      default:
        return 'Failed to send verification email. Please try again';
    }
  };

  return { sendVerification, loading, error };
};
