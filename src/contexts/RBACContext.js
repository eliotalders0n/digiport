import React, { createContext, useContext, useState, useEffect } from 'react';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../firebaseConfig';
import { useAuth } from './AuthContext';

const RBACContext = createContext();

export const useRBAC = () => {
  const context = useContext(RBACContext);
  if (!context) {
    throw new Error('useRBAC must be used within RBACProvider');
  }
  return context;
};

// Role definitions with permissions
const ROLES = {
  user: {
    name: 'User',
    permissions: [
      'view_own_profile',
      'edit_own_profile',
      'create_application',
      'view_own_applications',
      'upload_documents',
      'make_payment',
      'book_appointment',
    ],
  },
  officer: {
    name: 'Immigration Officer',
    permissions: [
      'view_own_profile',
      'edit_own_profile',
      'view_all_applications',
      'update_application_status',
      'assign_applications',
      'view_documents',
      'send_notifications',
    ],
  },
  admin: {
    name: 'Administrator',
    permissions: [
      'view_own_profile',
      'edit_own_profile',
      'view_all_applications',
      'update_application_status',
      'assign_applications',
      'view_documents',
      'send_notifications',
      'manage_users',
      'view_analytics',
      'manage_settings',
      'export_data',
      'delete_applications',
    ],
  },
  superadmin: {
    name: 'Super Administrator',
    permissions: [
      '*', // All permissions
    ],
  },
};

export const RBACProvider = ({ children }) => {
  const [userRole, setUserRole] = useState('user');
  const [permissions, setPermissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const { currentUser } = useAuth();

  useEffect(() => {
    const fetchUserRole = async () => {
      if (!currentUser) {
        setUserRole('user');
        setPermissions(ROLES.user.permissions);
        setLoading(false);
        return;
      }

      try {
        const userDoc = await getDoc(doc(db, 'users', currentUser.uid));
        if (userDoc.exists()) {
          const userData = userDoc.data();
          const role = userData.role || 'user';
          setUserRole(role);
          setPermissions(ROLES[role]?.permissions || ROLES.user.permissions);
        } else {
          setUserRole('user');
          setPermissions(ROLES.user.permissions);
        }
      } catch (error) {
        console.error('Error fetching user role:', error);
        setUserRole('user');
        setPermissions(ROLES.user.permissions);
      } finally {
        setLoading(false);
      }
    };

    fetchUserRole();
  }, [currentUser]);

  /**
   * Check if user has a specific permission
   * @param {string} permission - Permission to check
   * @returns {boolean}
   */
  const hasPermission = (permission) => {
    if (permissions.includes('*')) return true; // Superadmin has all permissions
    return permissions.includes(permission);
  };

  /**
   * Check if user has any of the specified permissions
   * @param {string[]} permissionList - Array of permissions to check
   * @returns {boolean}
   */
  const hasAnyPermission = (permissionList) => {
    if (permissions.includes('*')) return true;
    return permissionList.some(permission => permissions.includes(permission));
  };

  /**
   * Check if user has all of the specified permissions
   * @param {string[]} permissionList - Array of permissions to check
   * @returns {boolean}
   */
  const hasAllPermissions = (permissionList) => {
    if (permissions.includes('*')) return true;
    return permissionList.every(permission => permissions.includes(permission));
  };

  /**
   * Check if user has a specific role
   * @param {string} role - Role to check
   * @returns {boolean}
   */
  const hasRole = (role) => {
    return userRole === role;
  };

  /**
   * Check if user has any of the specified roles
   * @param {string[]} roleList - Array of roles to check
   * @returns {boolean}
   */
  const hasAnyRole = (roleList) => {
    return roleList.includes(userRole);
  };

  /**
   * Get user's role display name
   * @returns {string}
   */
  const getRoleName = () => {
    return ROLES[userRole]?.name || 'User';
  };

  /**
   * Check if user is admin or higher
   * @returns {boolean}
   */
  const isAdmin = () => {
    return hasAnyRole(['admin', 'superadmin']);
  };

  /**
   * Check if user is officer or higher
   * @returns {boolean}
   */
  const isOfficer = () => {
    return hasAnyRole(['officer', 'admin', 'superadmin']);
  };

  const value = {
    userRole,
    permissions,
    loading,
    hasPermission,
    hasAnyPermission,
    hasAllPermissions,
    hasRole,
    hasAnyRole,
    getRoleName,
    isAdmin,
    isOfficer,
    ROLES,
  };

  return <RBACContext.Provider value={value}>{children}</RBACContext.Provider>;
};
