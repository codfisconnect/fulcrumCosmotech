import React, {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

const AuthContext = createContext(null);

const DEMO_USER_KEY = "fulcrum_demo_user";

import { apiFetch } from "../lib/api";

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [onLoginSuccessCallback, setOnLoginSuccessCallback] = useState(null);

  // Fetch real profile on startup using JWT
  useEffect(() => {
    const fetchProfile = async () => {
      const token = localStorage.getItem('fulcrum_jwt');
      if (!token) {
        setLoading(false);
        return;
      }
      try {
        const userProfile = await apiFetch('/api/auth/profile');
        setUser({ ...userProfile, user_metadata: { role: userProfile.role, full_name: userProfile.fullName, phone: userProfile.phone || '', clinic_name: userProfile.clinicName || '' } });
      } catch (error) {
        console.error("Auth profile load error:", error);
        localStorage.removeItem('fulcrum_jwt');
        setUser(null);
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, []);

  // ------------------------------------------
  // REAL SIGN UP
  // ------------------------------------------
  const applySession = (response) => {
    localStorage.setItem('fulcrum_jwt', response.token);
    setUser({ ...response.user, user_metadata: { role: response.user.role, full_name: response.user.fullName, phone: response.user.phone || '', clinic_name: response.user.clinicName || '' } });
    return { user: response.user, role: response.user?.role || response.role, created: response.created };
  };

  const signUp = async ({
    email,
    password,
    fullName,
    phone,
  }) => {
    const cleanEmail = (email || "").trim().toLowerCase();

    if (!cleanEmail) {
      throw new Error("Please enter your email address.");
    }

    const response = await apiFetch('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        email: cleanEmail,
        password,
        fullName,
        phone,
      })
    });

    return applySession(response);
  };

  // Email OTP (primary): request a code, then verify (creates the
  // account with the supplied name if the email is new, otherwise
  // signs in to the existing account matched by email).
  const requestEmailOtp = async (email) => apiFetch('/api/auth/email-otp/request', {
    method: 'POST',
    body: JSON.stringify({ email: (email || '').trim().toLowerCase() }),
  });

  const verifyEmailOtp = async ({ email, otp, fullName }) => {
    const response = await apiFetch('/api/auth/email-otp/verify', {
      method: 'POST',
      body: JSON.stringify({ email: (email || '').trim().toLowerCase(), otp, fullName }),
    });
    return applySession(response);
  };

  // ------------------------------------------
  // REAL SIGN IN
  // ------------------------------------------
  const signIn = async ({
    email,
    password,
    expectedRole,
  }) => {
    const cleanEmail = (email || "").trim().toLowerCase();

    if (!cleanEmail) {
      throw new Error("Please enter your email address.");
    }

    const response = await apiFetch('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({
        email: cleanEmail,
        password,
        expectedRole,
      })
    });

    return applySession(response);
  };

  const refreshProfile = async () => {
    const token = localStorage.getItem('fulcrum_jwt');
    if (!token) return null;
    const userProfile = await apiFetch('/api/auth/profile');
    const nextUser = {
      ...userProfile,
      user_metadata: {
        role: userProfile.role,
        full_name: userProfile.fullName,
        phone: userProfile.phone,
        clinic_name: userProfile.clinicName,
      },
    };
    setUser(nextUser);
    return nextUser;
  };

  // ------------------------------------------
  // SIGN OUT
  // ------------------------------------------
  const signOut = async () => {
    localStorage.removeItem('fulcrum_jwt');
    setUser(null);
  };

  // ------------------------------------------
  // SWITCH ROLE (Demo/Local state support)
  // ------------------------------------------
  const switchRole = (newRole) => {
    if (!user) return;

    const updatedUser = {
      ...user,
      user_metadata: {
        ...(user.user_metadata || {}),
        role: newRole,
        full_name: newRole === "admin" ? "Administrator" : user.user_metadata?.full_name || "Doctor",
      },
    };

    setUser(updatedUser);
  };

  const role =
    user?.role || user?.user_metadata?.role || "CUSTOMER";

  const isAdmin = role?.toLowerCase() === "admin";

  return (
    <AuthContext.Provider
      value={{
        user,
        session: user,
        loading,

        role,
        isAdmin,

        signUp,
        signIn,
        requestEmailOtp,
        verifyEmailOtp,
        refreshProfile,
        signOut,
        switchRole,

        authModalOpen,
        setAuthModalOpen,
        onLoginSuccessCallback,
        setOnLoginSuccessCallback,

        // Important: this is a DEMO only
        isSupabaseConfigured: false,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      "useAuth must be used within an AuthProvider"
    );
  }

  return context;
};