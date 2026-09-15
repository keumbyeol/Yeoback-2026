import AsyncStorage from '@react-native-async-storage/async-storage';


const ACCESS_TOKEN_KEY =
  'accessToken';

const REFRESH_TOKEN_KEY =
  'refreshToken';

const USER_KEY =
  'authUser';


type StoredUser = {
  email: string;

  nickname: string;

  profileImage: string | null;
};


export const tokenStorage = {

  // ===========================================================================
  // Access Token 조회
  // ===========================================================================

  async get() {

    return AsyncStorage.getItem(
      ACCESS_TOKEN_KEY,
    );
  },


  // ===========================================================================
  // Access Token 저장
  // ===========================================================================

  async set(
    token: string,
  ) {

    await AsyncStorage.setItem(
      ACCESS_TOKEN_KEY,
      token,
    );
  },


  // ===========================================================================
  // Refresh Token 조회
  // ===========================================================================

  async getRefreshToken() {

    return AsyncStorage.getItem(
      REFRESH_TOKEN_KEY,
    );
  },


  // ===========================================================================
  // Refresh Token 저장
  // ===========================================================================

  async setRefreshToken(
    token: string,
  ) {

    await AsyncStorage.setItem(
      REFRESH_TOKEN_KEY,
      token,
    );
  },


  // ===========================================================================
  // Access + Refresh Token 저장
  // ===========================================================================

  async setTokens(
    accessToken: string,
    refreshToken: string,
  ) {

    await AsyncStorage.multiSet([
      [
        ACCESS_TOKEN_KEY,
        accessToken,
      ],
      [
        REFRESH_TOKEN_KEY,
        refreshToken,
      ],
    ]);
  },


  // ===========================================================================
  // 저장된 사용자 정보 조회
  // ===========================================================================

  async getUser():
    Promise<StoredUser | null> {

    const raw =
      await AsyncStorage.getItem(
        USER_KEY,
      );


    return raw
      ? JSON.parse(raw)
      : null;
  },


  // ===========================================================================
  // 사용자 정보 저장
  // ===========================================================================

  async setUser(
    user: StoredUser,
  ) {

    await AsyncStorage.setItem(
      USER_KEY,
      JSON.stringify(user),
    );
  },


  // ===========================================================================
  // 로그인 정보 전체 삭제
  // ===========================================================================

  async clear() {

    await AsyncStorage.multiRemove([
      ACCESS_TOKEN_KEY,
      REFRESH_TOKEN_KEY,
      USER_KEY,
    ]);
  },
};