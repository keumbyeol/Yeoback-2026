import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';

import {
  login as loginApi,
  logout as logoutApi,
} from '@/api/auth';

import {
  tokenStorage,
} from '@/lib/auth/tokenStorage';


type User = {
  email: string;
  nickname: string;

  // 프로필 이미지가 없는 사용자는 null
  profileImage: string | null;
};


type LoginPayload = {
  email: string;
  password: string;
};


type AuthContextValue = {
  isLoading: boolean;
  isAuthenticated: boolean;

  user: User | null;

  login: (
    payload: LoginPayload,
  ) => Promise<void>;

  logout: () => Promise<void>;
};


const AuthContext =
  createContext<AuthContextValue | undefined>(
    undefined,
  );


export function AuthProvider({
  children,
}: {
  children: ReactNode;
}) {

  const [
    isLoading,
    setIsLoading,
  ] = useState(true);


  const [
    user,
    setUser,
  ] = useState<User | null>(
    null,
  );


  // ===========================================================================
  // 앱 시작 시 저장된 로그인 정보 복구
  // ===========================================================================

  useEffect(
    () => {

      (
        async () => {

          const token =
            await tokenStorage.get();


          const storedUser =
            await tokenStorage.getUser();


          if (
            token &&
            storedUser
          ) {

            setUser(
              storedUser,
            );
          }


          setIsLoading(
            false,
          );
        }
      )();

    },
    [],
  );


  // ===========================================================================
  // 로그인
  // ===========================================================================

  const login = async (
    payload: LoginPayload,
  ) => {

    /*
     * loginApi 내부에서
     * accessToken 저장까지 처리됨
     */
    const data =
      await loginApi(
        payload,
      );


    const nextUser: User = {

      email:
        data.email,

      nickname:
        data.nickname,

      profileImage:
        data.profileImage,
    };


    await tokenStorage.setUser(
      nextUser,
    );


    setUser(
      nextUser,
    );
  };


  // ===========================================================================
  // 로그아웃
  // ===========================================================================

  const logout =
    async () => {

      try {

        await logoutApi();

      } catch {

        /*
         * 서버 로그아웃 요청이 실패해도
         * 로컬 로그인 정보는 제거
         */

      } finally {

        await tokenStorage.clear();


        setUser(
          null,
        );
      }
    };


  // ===========================================================================
  // Provider
  // ===========================================================================

  return (
    <AuthContext.Provider
      value={{
        isLoading,

        isAuthenticated:
          !!user,

        user,

        login,

        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}


// =============================================================================
// Auth Hook
// =============================================================================

export function useAuth() {

  const ctx =
    useContext(
      AuthContext,
    );


  if (!ctx) {

    throw new Error(
      'useAuth는 AuthProvider 내부에서만 사용할 수 있습니다.',
    );
  }


  return ctx;
}