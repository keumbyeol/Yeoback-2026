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

import '@/global.css';

import {
  AuthProvider,
} from '@/lib/auth/AuthContext';

import WebSocketManager
  from '@/components/WebSocketManager';


SplashScreen.preventAutoHideAsync();


export default function RootLayout() {

  const [
    fontsLoaded,
  ] =
    useFonts({
      NanumBrushScript:
        NanumBrushScript_400Regular,

      'Pretendard-Thin':
        require(
          '../../assets/fonts/Pretendard-Thin.ttf'
        ),

      'Pretendard-ExtraLight':
        require(
          '../../assets/fonts/Pretendard-ExtraLight.ttf'
        ),

      'Pretendard-Light':
        require(
          '../../assets/fonts/Pretendard-Light.ttf'
        ),

      'Pretendard-Regular':
        require(
          '../../assets/fonts/Pretendard-Regular.ttf'
        ),

      'Pretendard-Medium':
        require(
          '../../assets/fonts/Pretendard-Medium.ttf'
        ),

      'Pretendard-SemiBold':
        require(
          '../../assets/fonts/Pretendard-SemiBold.ttf'
        ),

      'Pretendard-Bold':
        require(
          '../../assets/fonts/Pretendard-Bold.ttf'
        ),
    });


  useEffect(
    () => {

      if (
        fontsLoaded
      ) {

        SplashScreen.hideAsync();
      }
    },
    [
      fontsLoaded,
    ],
  );


  if (
    !fontsLoaded
  ) {

    return null;
  }


  return (
    <AuthProvider>

      {/* ===================================================
          로그인 상태에 따라 앱 전체 WebSocket 연결 관리
      =================================================== */}

      <WebSocketManager />


      <Stack
        screenOptions={{
          headerShown:
            false,

          contentStyle: {
            backgroundColor:
              'transparent',
          },
        }}
      >

        {/* ===================================================
            일반 화면
        =================================================== */}

        <Stack.Screen
          name="index"
        />

        <Stack.Screen
          name="main"
        />

        <Stack.Screen
          name="mypage"
        />

        <Stack.Screen
          name="settings"
        />


        {/* ===================================================
            Search Filter Modals
        =================================================== */}

        <Stack.Screen
          name="search/attractions-filter"
          options={{
            presentation:
              'transparentModal',

            animation:
              'fade',

            contentStyle: {
              backgroundColor:
                'transparent',
            },
          }}
        />


        <Stack.Screen
          name="search/restaurant-filter"
          options={{
            presentation:
              'transparentModal',

            animation:
              'fade',

            contentStyle: {
              backgroundColor:
                'transparent',
            },
          }}
        />


        <Stack.Screen
          name="search/accommodation-filter"
          options={{
            presentation:
              'transparentModal',

            animation:
              'fade',

            contentStyle: {
              backgroundColor:
                'transparent',
            },
          }}
        />


        <Stack.Screen
          name="like-filter"
          options={{
            presentation:
              'transparentModal',

            animation:
              'fade',

            contentStyle: {
              backgroundColor:
                'transparent',
            },
          }}
        />

      </Stack>

    </AuthProvider>
  );
}