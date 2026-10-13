
import '@/global.css';

import {
  NanumBrushScript_400Regular,
} from '@expo-google-fonts/nanum-brush-script';

import {
  Stack,
} from 'expo-router';

import * as SplashScreen from 'expo-splash-screen';

import {
  useFonts,
} from 'expo-font';

import {
  useEffect,
} from 'react';

import {
  AuthProvider,
} from '@/lib/auth/AuthContext';

import WebSocketManager from '@/common/providers/WebSocketManager';

/* =========================================================
 * Splash screen
 * ======================================================= */

void SplashScreen.preventAutoHideAsync();

/* =========================================================
 * Root layout
 * ======================================================= */

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    NanumBrushScript:
      NanumBrushScript_400Regular,

    'Pretendard-Thin':
      require('@/assets/fonts/Pretendard-Thin.ttf'),

    'Pretendard-ExtraLight':
      require('@/assets/fonts/Pretendard-ExtraLight.ttf'),

    'Pretendard-Light':
      require('@/assets/fonts/Pretendard-Light.ttf'),

    'Pretendard-Regular':
      require('@/assets/fonts/Pretendard-Regular.ttf'),

    'Pretendard-Medium':
      require('@/assets/fonts/Pretendard-Medium.ttf'),

    'Pretendard-SemiBold':
      require('@/assets/fonts/Pretendard-SemiBold.ttf'),

    'Pretendard-Bold':
      require('@/assets/fonts/Pretendard-Bold.ttf'),
  });

  /* =========================================================
   * Font loading
   * ======================================================= */

  useEffect(() => {
    if (fontsLoaded || fontError) {
      void SplashScreen.hideAsync();
    }
  }, [fontsLoaded, fontError]);

  if (!fontsLoaded && !fontError) {
    return null;
  }

  /* =========================================================
   * Providers & navigation
   * ======================================================= */

  return (
    <AuthProvider>
      <WebSocketManager />

      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: {
            backgroundColor: 'transparent',
          },
        }}
      >
        {/* ===================================================
            Entry screens
        =================================================== */}

        <Stack.Screen name="index" />

        <Stack.Screen name="main" />

        {/* ===================================================
            Authentication
        =================================================== */}

        <Stack.Screen name="auth/login" />

        <Stack.Screen name="auth/signup" />

        {/* ===================================================
            Global screens
        =================================================== */}

        <Stack.Screen name="global/dashboard" />

        <Stack.Screen name="global/trips/index" />

        <Stack.Screen name="global/trips/import" />

        <Stack.Screen name="global/wishlist/index" />

        <Stack.Screen name="global/challenge/index" />

        <Stack.Screen name="global/account/mypage" />

        <Stack.Screen name="global/account/notification" />

        <Stack.Screen name="global/account/settings" />

        {/* ===================================================
            Planner navigation
        =================================================== */}

        <Stack.Screen name="planner" />

        <Stack.Screen name="planner/dashboard" />

        {/* ===================================================
            Search filter modals
        =================================================== */}

        <Stack.Screen
          name="search/attraction/attractions-filter"
          options={{
            presentation: 'transparentModal',
            animation: 'fade',
            contentStyle: {
              backgroundColor: 'transparent',
            },
          }}
        />

        <Stack.Screen
          name="search/restaurant/restaurant-filter"
          options={{
            presentation: 'transparentModal',
            animation: 'fade',
            contentStyle: {
              backgroundColor: 'transparent',
            },
          }}
        />

        <Stack.Screen
          name="search/accommodation/accommodation-filter"
          options={{
            presentation: 'transparentModal',
            animation: 'fade',
            contentStyle: {
              backgroundColor: 'transparent',
            },
          }}
        />

        {/* ===================================================
            Wishlist filter modal
        =================================================== */}

        <Stack.Screen
          name="global/wishlist/filter"
          options={{
            presentation: 'transparentModal',
            animation: 'fade',
            contentStyle: {
              backgroundColor: 'transparent',
            },
          }}
        />

        {/* ===================================================
            Trip template filter modal
        =================================================== */}

        <Stack.Screen
          name="global/trips/templates/filter"
          options={{
            presentation: 'transparentModal',
            animation: 'fade',
            contentStyle: {
              backgroundColor: 'transparent',
            },
          }}
        />
      </Stack>
    </AuthProvider>
  );
}
