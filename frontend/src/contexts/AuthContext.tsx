import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from "react";
import api from "../BaseUrl";

interface AuthContextType {
  username: string | null;
  token: string | null;
  role: string | null;
  loading: boolean;
  diamond: number;
  register: (
    username: string,
    email: string,
    password: string,
    phone: string,
    zalo: string
  ) => Promise<boolean>;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => void;
  updateProfile: (
    password: string,
    phone?: string,
    zalo?: string
  ) => Promise<boolean>;
  updateDiamond: (value: number) => void;
  refreshUserData: () => Promise<void>;
}

interface AuthResponse {
  username: string;
  token: string;
  role: string;
  diamond: number;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [username, setUserName] = useState<string | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [role, setRole] = useState<string | null>(null);
  const [diamond, setDiamond] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(true);

  const logout = useCallback(() => {
    localStorage.clear();
    setToken(null);
    setUserName(null);
    setRole(null);
    setDiamond(0);
  }, []);

  const updateProfile = async (
    password: string,
    phone?: string,
    zalo?: string
  ): Promise<boolean> => {
    try {
      const storedToken = localStorage.getItem("token");
      if (!storedToken) return false;

      const res = await api.put<AuthResponse>(
        "/Account/update-profile",
        {
          password,
          phone: phone || "",
          zalo: zalo || "",
        },
        {
          headers: {
            Authorization: `Bearer ${storedToken}`,
          },
        }
      );

      localStorage.setItem("token", res.data.token);
      localStorage.setItem("username", res.data.username);
      localStorage.setItem("role", res.data.role);
      localStorage.setItem("diamond", res.data.diamond.toString());

      setToken(res.data.token);
      setUserName(res.data.username);
      setRole(res.data.role);
      setDiamond(res.data.diamond);

      return true;
    } catch {
      return false;
    }
  };

  const refreshUserData = useCallback(async () => {
    const storedToken = localStorage.getItem("token");
    if (!storedToken) {
      setLoading(false);
      return;
    }

    try {
      const res = await api.get<AuthResponse>("/Account/diamond", {
        headers: {
          Authorization: `Bearer ${storedToken}`,
        },
      });

      setUserName(res.data.username);
      setRole(res.data.role);
      setDiamond(res.data.diamond);

      localStorage.setItem("username", res.data.username);
      localStorage.setItem("role", res.data.role);
      localStorage.setItem("diamond", res.data.diamond.toString());

      setLoading(false);
    } catch (error: any) {
      if (error?.response?.status === 401) {
        logout();
      }
      setLoading(false);
    }
  }, [logout]);

  useEffect(() => {
    const storedToken = localStorage.getItem("token");
    const storedUserName = localStorage.getItem("username");
    const storedRole = localStorage.getItem("role");
    const storedDiamond = localStorage.getItem("diamond");

    if (storedToken && storedUserName) {
      setToken(storedToken);
      setUserName(storedUserName);
      setRole(storedRole);
      setDiamond(storedDiamond ? Number(storedDiamond) : 0);
      refreshUserData();
    } else {
      setLoading(false);
    }
  }, [refreshUserData]);

  const updateDiamond = (value: number) => {
    setDiamond(value);
    localStorage.setItem("diamond", value.toString());
  };

  const register = async (
    username: string,
    email: string,
    password: string,
    phone: string,
    zalo: string
  ): Promise<boolean> => {
    try {
      const res = await api.post<AuthResponse>("/Account/register", {
        username,
        email,
        password,
        phone,
        zalo,
      });

      localStorage.setItem("token", res.data.token);
      localStorage.setItem("username", res.data.username);
      localStorage.setItem("role", res.data.role);
      localStorage.setItem("diamond", res.data.diamond.toString());

      setToken(res.data.token);
      setUserName(res.data.username);
      setRole(res.data.role);
      setDiamond(res.data.diamond);

      return true;
    } catch {
      return false;
    }
  };

  const login = async (
    email: string,
    password: string
  ): Promise<boolean> => {
    try {
      const res = await api.post<AuthResponse>("/Account/login", {
        email,
        password,
      });

      localStorage.setItem("token", res.data.token);
      localStorage.setItem("username", res.data.username);
      localStorage.setItem("role", res.data.role);
      localStorage.setItem("diamond", res.data.diamond.toString());

      setToken(res.data.token);
      setUserName(res.data.username);
      setRole(res.data.role);
      setDiamond(res.data.diamond);

      return true;
    } catch {
      return false;
    }
  };

  return (
    <AuthContext.Provider
      value={{
        username,
        token,
        role,
        diamond,
        loading,
        register,
        login,
        logout,
        updateProfile,
        updateDiamond,
        refreshUserData,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
