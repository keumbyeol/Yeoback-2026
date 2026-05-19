import { createContext, useState, useContext, type ReactNode } from 'react';
import { postLogin, postSignup, postLogout } from '../apis/auth';
import type { LoginRequest, SignupRequest } from '../apis/auth';
import { LOCAL_STORAGE_KEY } from '../constants/key';

interface AuthContextType {
  accessToken: string | null;
  refreshToken: string | null;
  setAccessToken: React.Dispatch<React.SetStateAction<string | null>>;
  signup: (data: SignupRequest) => Promise<void>;
  login: (data: LoginRequest) => Promise<void>; 
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [accessToken, setAccessToken] = useState<string | null>(
    localStorage.getItem(LOCAL_STORAGE_KEY.accessToken)
  );
  const [refreshToken, setRefreshToken] = useState<string | null>(
    localStorage.getItem(LOCAL_STORAGE_KEY.refreshToken)
  );

  const signup = async (data: SignupRequest) => {
    await postSignup(data);
  };

  const login = async (data: LoginRequest) => {
    const res = await postLogin(data);
    const { accessToken: at, refreshToken: rt } = res.data; 
    

    localStorage.setItem(LOCAL_STORAGE_KEY.accessToken, at);
    localStorage.setItem(LOCAL_STORAGE_KEY.refreshToken, rt);
    
    setAccessToken(at);
    setRefreshToken(rt);
  };

  const logout = async () => {
    try {
      await postLogout();
    } catch {}
    localStorage.removeItem(LOCAL_STORAGE_KEY.accessToken);
    localStorage.removeItem(LOCAL_STORAGE_KEY.refreshToken);
    setAccessToken(null);
    setRefreshToken(null);
  };

  return (
    <AuthContext.Provider value={{ accessToken, refreshToken, setAccessToken, signup, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};