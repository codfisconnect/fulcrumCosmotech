import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase, isSupabaseConfigured, localAuthStore } from '../lib/supabase';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isSupabaseConfigured) {
      // Live Supabase Listener
      supabase.auth.getSession().then(({ data: { session } }) => {
        setSession(session);
        setUser(session?.user ?? null);
        setLoading(false);
      });

      const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
        setSession(session);
        setUser(session?.user ?? null);
        setLoading(false);
      });

      return () => subscription.unsubscribe();
    } else {
      // Local Auth Store Initialization
      const localUser = localAuthStore.getUser();
      if (localUser) {
        setUser(localUser);
      }
      setLoading(false);
    }
  }, []);

  const signUp = async ({ email, password, fullName, phone, clinicName, role }) => {
    if (isSupabaseConfigured) {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: fullName,
            phone,
            clinic_name: clinicName,
            role: role || 'Doctor'
          }
        }
      });
      if (error) throw error;
      return data;
    } else {
      // Local Fallback Sign Up
      const mockUser = {
        id: 'usr_' + Date.now(),
        email,
        user_metadata: {
          full_name: fullName,
          phone,
          clinic_name: clinicName,
          role: role || 'Doctor'
        }
      };
      localAuthStore.setUser(mockUser);
      setUser(mockUser);
      return { user: mockUser };
    }
  };

  const signIn = async ({ email, password }) => {
    if (isSupabaseConfigured) {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password
      });
      if (error) throw error;
      return data;
    } else {
      // Local Fallback Sign In
      const existing = localAuthStore.getUser();
      if (existing && existing.email === email) {
        setUser(existing);
        return { user: existing };
      }
      // Demo sign in auto-create profile
      const mockUser = {
        id: 'usr_' + Date.now(),
        email,
        user_metadata: {
          full_name: email.split('@')[0].toUpperCase() + ' (Doctor)',
          role: 'Doctor'
        }
      };
      localAuthStore.setUser(mockUser);
      setUser(mockUser);
      return { user: mockUser };
    }
  };

  const signOut = async () => {
    if (isSupabaseConfigured) {
      await supabase.auth.signOut();
    }
    localAuthStore.clearUser();
    setUser(null);
    setSession(null);
  };

  return (
    <AuthContext.Provider value={{ user, session, loading, signUp, signIn, signOut, isSupabaseConfigured }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
