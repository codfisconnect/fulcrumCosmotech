import React, {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

const AuthContext = createContext(null);

const DEMO_USER_KEY = "fulcrum_demo_user";

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Load demo user when app starts
  useEffect(() => {
    try {
      const savedUser = localStorage.getItem(DEMO_USER_KEY);

      if (savedUser) {
        setUser(JSON.parse(savedUser));
      }
    } catch (error) {
      console.error("Demo auth load error:", error);
      localStorage.removeItem(DEMO_USER_KEY);
    } finally {
      setLoading(false);
    }
  }, []);

  // ------------------------------------------
  // DEMO SIGN UP
  // ------------------------------------------
  const signUp = async ({
    email,
    password,
    fullName,
    phone,
    clinicName,
  }) => {
    const cleanEmail = (email || "").trim().toLowerCase();

    if (!cleanEmail) {
      throw new Error("Please enter your email address.");
    }

    const demoUser = {
      id: "demo_user_" + Date.now(),
      email: cleanEmail,

      user_metadata: {
        full_name:
          fullName ||
          cleanEmail.split("@")[0].replace(/[._]/g, " "),

        phone: phone || "",

        clinic_name: clinicName || "",

        role: "user",
      },
    };

    localStorage.setItem(
      DEMO_USER_KEY,
      JSON.stringify(demoUser)
    );

    setUser(demoUser);

    return {
      user: demoUser,
      role: "user",
    };
  };

  // ------------------------------------------
  // DEMO SIGN IN
  // ------------------------------------------
  const signIn = async ({
    email,
    password,
    expectedRole = "user",
  }) => {
    const cleanEmail = (email || "").trim().toLowerCase();

    if (!cleanEmail) {
      throw new Error("Please enter your email address.");
    }

    // Determine role from login selection
    const role =
      expectedRole === "admin"
        ? "admin"
        : "user";

    const demoUser = {
      id:
        role === "admin"
          ? "demo_admin_001"
          : "demo_user_" + Date.now(),

      email: cleanEmail,

      user_metadata: {
        full_name:
          role === "admin"
            ? "Administrator"
            : cleanEmail
                .split("@")[0]
                .replace(/[._]/g, " "),

        clinic_name:
          role === "admin"
            ? "Fulcrum Cosmotech"
            : "Demo Aesthetic Clinic",

        phone: "",

        role: role,
      },
    };

    // Save demo session locally
    localStorage.setItem(
      DEMO_USER_KEY,
      JSON.stringify(demoUser)
    );

    // Update React state
    setUser(demoUser);

    return {
      user: demoUser,
      role: role,
    };
  };

  // ------------------------------------------
  // SIGN OUT
  // ------------------------------------------
  const signOut = async () => {
    localStorage.removeItem(DEMO_USER_KEY);
    setUser(null);
  };

  // ------------------------------------------
  // SWITCH ROLE
  // Useful for demo/testing
  // ------------------------------------------
  const switchRole = (newRole) => {
    if (!user) return;

    const updatedUser = {
      ...user,

      user_metadata: {
        ...(user.user_metadata || {}),

        role: newRole,

        full_name:
          newRole === "admin"
            ? "Administrator"
            : user.user_metadata?.full_name ||
              "Demo User",
      },
    };

    localStorage.setItem(
      DEMO_USER_KEY,
      JSON.stringify(updatedUser)
    );

    setUser(updatedUser);
  };

  const role =
    user?.user_metadata?.role || "user";

  const isAdmin = role === "admin";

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
        signOut,
        switchRole,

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