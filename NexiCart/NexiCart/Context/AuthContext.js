// context/AuthContext.js
import React, { createContext, useContext } from 'react';
import { useAuthStore } from '../Stores/authStore';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const authState = useAuthStore(); // Get the entire auth state
  
  return (
    <AuthContext.Provider value={authState}>
      {children}
    </AuthContext.Provider>
  );
};

// Custom hook to use the auth context
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};