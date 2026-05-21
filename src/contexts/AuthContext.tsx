import React, { createContext, useState, useEffect, ReactNode } from "react";
import { User, AuthState, LoginCredentials } from "../types";

interface AuthContextType extends AuthState {
  login: (credentials: LoginCredentials) => Promise<boolean>;
  logout: () => void;
  isAdmin: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({
  children,
}) => {
  const [authState, setAuthState] = useState<AuthState>({
    user: null,
    isAuthenticated: false,
  });

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      const user = JSON.parse(storedUser);
      setAuthState({
        user,
        isAuthenticated: true,
      });
    }
  }, []);

  const login = async (credentials: LoginCredentials): Promise<boolean> => {
    // Fake login validation
    const adminEmail = "admin@exemplo.com";
    const adminPassword = "admin123";
    const userEmail = "usuario@exemplo.com";
    const userPassword = "user123";

    let user: User | null = null;

    if (
      credentials.email === adminEmail &&
      credentials.password === adminPassword
    ) {
      user = {
        id: "1",
        name: "Administrador",
        email: adminEmail,
        role: "admin",
      };
    } else if (
      credentials.email === userEmail &&
      credentials.password === userPassword
    ) {
      user = {
        id: "2",
        name: "Usuário Comum",
        email: userEmail,
        role: "user",
      };
    }

    if (user) {
      setAuthState({
        user,
        isAuthenticated: true,
      });
      localStorage.setItem("user", JSON.stringify(user));
      return true;
    }

    return false;
  };

  const logout = () => {
    setAuthState({
      user: null,
      isAuthenticated: false,
    });
    localStorage.removeItem("user");
  };

  const isAdmin = authState.user?.role === "admin";

  return (
    <AuthContext.Provider value={{ ...authState, login, logout, isAdmin }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = React.useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
