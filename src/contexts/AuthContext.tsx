import React, {
  createContext,
  useState,
  useContext,
  ReactNode,
  useEffect,
} from "react";
import api from "../services/api";

interface User {
  id: string;
  name: string;
  email: string;
  role: "admin" | "user";
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isAdmin: boolean;
  loading: boolean;
  login: (
    email: string,
    password: string
  ) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({
  children,
}) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  // Carregar usuário do localStorage ao iniciar
  useEffect(() => {
    const token = localStorage.getItem("token");
    const storedUser = localStorage.getItem("user");

    console.log("🔍 Verificando persistência:", {
      token: !!token,
      storedUser: !!storedUser,
    });

    if (token && storedUser) {
      try {
        const parsedUser = JSON.parse(storedUser);
        setUser(parsedUser);
        console.log("✅ Usuário carregado do localStorage:", parsedUser.email);
      } catch (error) {
        console.error("Erro ao carregar usuário:", error);
        localStorage.removeItem("token");
        localStorage.removeItem("user");
      }
    }
    setLoading(false);
  }, []);

  const login = async (
    email: string,
    password: string
  ): Promise<{ success: boolean; error?: string }> => {
    try {
      const response = await api.post("/auth/login", { email, password });
      const { token, user } = response.data;

      console.log("✅ Login bem-sucedido:", {
        email: user.email,
        role: user.role,
      });

      localStorage.setItem("token", token);
      localStorage.setItem("user", JSON.stringify(user));
      setUser(user);

      return { success: true };
    } catch (error: any) {
      console.error("❌ Erro no login:", error.response?.data || error.message);

      let errorMessage = "Erro ao fazer login. Tente novamente.";

      if (error.response?.status === 401) {
        errorMessage = "E-mail ou senha inválidos. Verifique suas credenciais.";
      } else if (error.response?.status === 404) {
        errorMessage = "Usuário não encontrado. Verifique seu e-mail.";
      } else if (error.response?.status === 500) {
        errorMessage = "Erro no servidor. Tente novamente mais tarde.";
      }

      return { success: false, error: errorMessage };
    }
  };

  const logout = () => {
    console.log("🚪 Logout realizado");
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
  };

  const isAuthenticated = !!user;
  const isAdmin = user?.role === "admin";

  return (
    <AuthContext.Provider
      value={{ user, isAuthenticated, isAdmin, loading, login, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
};
