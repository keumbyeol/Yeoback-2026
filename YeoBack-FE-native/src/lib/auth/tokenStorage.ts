import AsyncStorage from '@react-native-async-storage/async-storage';

const ACCESS_TOKEN_KEY = 'accessToken';
const USER_KEY = 'authUser';

type StoredUser = {
  email: string;
  nickname: string;
  profileImage: string;
};

export const tokenStorage = {
  async get() {
    return AsyncStorage.getItem(ACCESS_TOKEN_KEY);
  },
  async set(token: string) {
    await AsyncStorage.setItem(ACCESS_TOKEN_KEY, token);
  },
  async getUser(): Promise<StoredUser | null> {
    const raw = await AsyncStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  },
  async setUser(user: StoredUser) {
    await AsyncStorage.setItem(USER_KEY, JSON.stringify(user));
  },
  async clear() {
    await AsyncStorage.multiRemove([ACCESS_TOKEN_KEY, USER_KEY]);
  },
};