import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

import { login as loginApi, logout as logoutApi } from '@/lib/api/auth';
import { tokenStorage } from '@/lib/auth/tokenStorage';

type User = {
  email: string;
  nickname: string;
  profileImage: string;
};

type LoginPayload = {
  email: string;
  password: string;
};

type AuthContextValue = {
  isLoading: boolean;
  isAuthenticated: boolean;
  user: User | null;
  login: (payload: LoginPayload) => Promise<void>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [isLoading, setIsLoading] = useState(true);
  const [user, setUser] = useState<User | null>(null);

  // 앱 시작 시 저장된 토큰/유저 정보 확인 -> 있으면 로그인 상태 유지
  useEffect(() => {
    (async () => {
      const token = await tokenStorage.get();
      const storedUser = await tokenStorage.getUser();
      if (token && storedUser) {
        setUser(storedUser);
      }
      setIsLoading(false);
    })();
  }, []);

  const login = async (payload: LoginPayload) => {
    const data = await loginApi(payload); // 여기서 토큰 저장까지 처리됨
    const nextUser: User = {
      email: data.email,
      nickname: data.nickname,
      profileImage: data.profileImage,
    };
    await tokenStorage.setUser(nextUser);
    setUser(nextUser);
  };

  const logout = async () => {
    try {
      await logoutApi();
    } catch {
      // 서버 요청 실패해도 로컬 세션은 무조건 정리
    } finally {
      await tokenStorage.clear();
      setUser(null);
    }
  };

  return (
    <AuthContext.Provider value={{ isLoading, isAuthenticated: !!user, user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth는 AuthProvider 내부에서만 사용할 수 있습니다.');
  }
  return ctx;
}