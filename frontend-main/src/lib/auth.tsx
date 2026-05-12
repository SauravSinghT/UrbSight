import { createContext, useContext, useState, type ReactNode } from 'react';

// 1. Updated Interface to match our real backend but keep your frontend structure intact
interface AuthUser {
  id: string;
  email: string;
  token: string;
  user_metadata: {
    full_name: string;
    district?: string;
    city?: string;
    role: string;
  };
}

interface AuthContextType {
  user: AuthUser | null;
  loading: boolean;
  // BUG FIXED: Added `role?: string` to the metadata signature!
  signUp: (email: string, password: string, metadata: { full_name: string; district: string; city: string; role?: string }) => Promise<void>;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const STORAGE_KEY = 'urbsight_user';
const TOKEN_KEY = 'urbsight_token';

// Point this to your new backend
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : null;
  });
  
  const loading = false;

  const saveUser = (u: AuthUser | null) => {
    setUser(u);
    if (u) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(u));
      localStorage.setItem(TOKEN_KEY, u.token); // Save JWT token for protected routes
    } else {
      localStorage.removeItem(STORAGE_KEY);
      localStorage.removeItem(TOKEN_KEY);
    }
  };

  // 2. REAL Registration Logic
  const signUp = async (email: string, password: string, metadata: { full_name: string; district: string; city: string; role?: string }) => {
    const response = await fetch(`${API_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email,
        password,
        full_name: metadata.full_name,
        district: metadata.district,
        city: metadata.city,
        role: metadata.role, // <--- BUG FIXED: NOW WE ACTUALLY SEND THE ROLE TO THE BACKEND!
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Registration failed');
    }

    // Map backend response back to your frontend structure
    const newUser: AuthUser = {
      id: data._id,
      email: data.email,
      token: data.token,
      user_metadata: {
        full_name: data.fullName,
        role: data.role,
        district: metadata.district,
        city: metadata.city,
      },
    };
    saveUser(newUser);
  };

  // 3. REAL Login Logic
  const signIn = async (email: string, password: string) => {
    const response = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Login failed');
    }

    // Map backend response back to your frontend structure
    const loggedInUser: AuthUser = {
      id: data._id,
      email: data.email,
      token: data.token,
      user_metadata: {
        full_name: data.fullName,
        role: data.role,
        district: data.district,
        city: data.city,
      },
    };
    saveUser(loggedInUser);
  };

  // 4. REAL Logout Logic
  const signOut = async () => {
    saveUser(null); // This clears both the user info and the token from localStorage
  };

  return (
    <AuthContext.Provider value={{ user, loading, signUp, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}