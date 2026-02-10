'use client';

import { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [userType, setUserType] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [initialized, setInitialized] = useState(false);

  // Check auth from localStorage
  const checkAuth = async () => {
    try {
      setLoading(true);
      
      // Check localStorage first
      const storedUserType = localStorage.getItem('userType');
      const adminToken = localStorage.getItem('adminToken');
      
      console.log('🔐 [AuthContext] Checking localStorage:', {
        userType: storedUserType,
        hasToken: !!adminToken
      });
      
      if (storedUserType === 'admin' && adminToken) {
        try {
          // Parse stored user data
          const userData = localStorage.getItem('adminUser');
          const parsedUser = userData ? JSON.parse(userData) : null;
          
          if (parsedUser) {
            setUser(parsedUser);
            setUserType('admin');
            setIsAuthenticated(true);
            console.log('✅ [AuthContext] Admin authenticated via localStorage');
          }
        } catch (error) {
          console.error('Error parsing user data:', error);
        }
      }
      
      // Also try to verify with backend if cookies eventually work
      const baseURL = process.env.NEXT_PUBLIC_API_URL;
      if (baseURL) {
        try {
          const response = await fetch(`${baseURL}/api/v1/users/profile`, {
            credentials: 'include',
            headers: {
              'Content-Type': 'application/json',
            },
          });
          
          if (response.ok) {
            const data = await response.json();
            if (data.success) {
              console.log('✅ [AuthContext] Backend verification successful');
            }
          }
        } catch (backendError) {
          console.log('⚠️ Backend auth check failed, using localStorage');
        }
      }
      
    } catch (error) {
      console.error('❌ [AuthContext] Auth check error:', error);
    } finally {
      setLoading(false);
      setInitialized(true);
    }
  };

  const login = async (credentials, type = 'user') => {
    try {
      const baseURL = process.env.NEXT_PUBLIC_API_URL;
      const endpoint = type === 'admin' ? '/api/v1/users/admin/login' : '/auth/login';
      
      const response = await fetch(`${baseURL}${endpoint}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(credentials),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Login failed');
      }

      // Save to localStorage
      if (type === 'admin' && data.token) {
        localStorage.setItem('adminToken', data.token);
        localStorage.setItem('adminUser', JSON.stringify(data.user));
        localStorage.setItem('userType', 'admin');
        localStorage.setItem('adminAuthTimestamp', Date.now().toString());
        localStorage.setItem('admin_remembered_email', credentials.email);
        
        setUser(data.user);
        setUserType('admin');
        setIsAuthenticated(true);
      }
      
      return { success: true, userType: type };
    } catch (error) {
      throw new Error(error.message || 'Login failed');
    }
  };

  const logout = async () => {
    try {
      const baseURL = process.env.NEXT_PUBLIC_API_URL;
      if (baseURL) {
        await fetch(`${baseURL}/auth/logout`, { 
          method: 'POST',
          credentials: 'include'
        });
      }
    } catch (error) {
      console.error('Logout API error:', error);
    } finally {
      // Clear localStorage
      localStorage.removeItem('adminToken');
      localStorage.removeItem('adminUser');
      localStorage.removeItem('userType');
      localStorage.removeItem('adminAuthTimestamp');
      localStorage.removeItem('admin_remembered_email');
      
      setUser(null);
      setUserType(null);
      setIsAuthenticated(false);
    }
  };

  const isAdmin = () => {
    return userType === 'admin' && isAuthenticated;
  };

  const isUser = () => {
    return userType === 'user' && isAuthenticated;
  };

  useEffect(() => {
    checkAuth();
  }, []);

  const value = {
    user,
    userType,
    loading,
    isAuthenticated,
    initialized,
    login,
    logout,
    checkAuth,
    isAdmin,
    isUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};