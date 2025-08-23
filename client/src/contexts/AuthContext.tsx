import React, { createContext, useContext, useEffect, useState } from "react";
import usersData from "../data/users.json";
// ---------------- Types ----------------
export interface User {
  createdAt: string | number | Date;
  lastName: any;
  firstName: any;
  id: string;
  username: string;
  email: string;
  firstName?: string;
  lastName?: string;
  createdAt: string;
  role?: string;
  avatar?: string;
  isActive?: boolean;
  password?: string; // only stored locally for demo
}

export interface LoginCredentials {
  username: string;
  password: string;
}

export interface RegisterData {
  username: string;
  email: string;
  password: string;
  confirmPassword?: string;
  firstName?: string;
  lastName?: string;
  role?: string;
}

// ---------------- LocalStorage Helpers ----------------
const USERS_KEY = "fake_users";
function loadUsers(): User[] {
  const data = localStorage.getItem(USERS_KEY);
  if (data) {
    return JSON.parse(data);
  } else {
    // Seed localStorage with initial users
    localStorage.setItem(USERS_KEY, JSON.stringify(usersData));
    return usersData.map(user => ({ ...user, avatar: user.avatar ?? undefined }));
  }
}
function saveUsers(users: User[]) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

// ---------------- Auth Context ----------------
interface AuthContextType {
  user: User | null;
  login: (credentials: LoginCredentials) => Promise<void>;
  register: (data: RegisterData) => Promise<void>;
  logout: () => void;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);
export { AuthContext };

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Load logged-in user from storage
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser));
      } catch {
        localStorage.removeItem("user");
      }
    }
    setIsLoading(false);
  }, []);

  // ---------------- Login ----------------
  const login = async (credentials: LoginCredentials) => {
    setIsLoading(true);
    try {
      await new Promise((res) => setTimeout(res, 600)); // fake delay

      const users = loadUsers();
      const found = users.find(
        (u) => u.username === credentials.username && u.password === credentials.password
      );

      if (!found) {
        throw new Error("Invalid username or password");
      }

      setUser(found);
      localStorage.setItem("user", JSON.stringify(found));
    } finally {
      setIsLoading(false);
    }
  };

  // ---------------- Register ----------------
  const register = async (data: RegisterData) => {
    setIsLoading(true);
    try {
      await new Promise((res) => setTimeout(res, 600)); // fake delay

      const users = loadUsers();
      if (users.some((u) => u.username === data.username)) {
        throw new Error("Username already exists");
      }

      const newUser: User = {
        id: Date.now().toString(),
        username: data.username,
        email: data.email,
        password: data.password, // only for demo
        firstName: data.firstName || "",
        lastName: data.lastName || "",
        role: data.role || "student",
        avatar: undefined,
        isActive: true,
        createdAt: new Date().toISOString(),
      };

      users.push(newUser);
      saveUsers(users);

      setUser(newUser);
      localStorage.setItem("user", JSON.stringify(newUser));
    } finally {
      setIsLoading(false);
    }
  };

  // ---------------- Logout ----------------
  const logout = () => {
    setUser(null);
    localStorage.removeItem("user");
  };

  return (
    <AuthContext.Provider value={{ user, login, register, logout, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
}

// Hook for components
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within an AuthProvider");
  return context;
}
