import { useState } from 'react';

import { LinearGradient } from 'expo-linear-gradient';

import {
  Image,
  Pressable,
  ScrollView,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';

import { Header } from '@/common/components/layout/Header';

import {
  Sidebar,
  type SidebarMode,
} from '@/common/components/layout/Sidebar';

import { PlannerAiChatModal } from '@/features/planner/ai/PlannerAiChatModal';

import { useActivePlannerId } from '@/features/planner/hooks/useActivePlanner';

const HEADER_HEIGHT = 78;
const SIDEBAR_WIDTH = 313;

const MOBILE_BREAKPOINT = 768;

const MIN_SCALE = 0.6;
const MAX_SCALE = 1.15;

type Props = {
  activeRoute?: string;
  mode?: SidebarMode;

  contentWidth?: number;
  contentHeight?: number;

  flexContent?: boolean;

  currentPlannerName?: string;
  onPressPlannerSwitcher?: () => void;

  children: React.ReactNode;
};

export function AppShell({
  activeRoute,
  mode = 'global',
  contentWidth,
  contentHeight,
  flexContent,
  currentPlannerName,
  onPressPlannerSwitcher,
  children,
}: Props) {
  const { width: winW, height: winH } =
    useWindowDimensions();

  const isMobile = winW < MOBILE_BREAKPOINT;

  const [sidebarOpen, setSidebarOpen] =
    useState(true);

  const [mobileSidebarOpen, setMobileSidebarOpen] =
    useState(false);

  const [aiChatOpen, setAiChatOpen] =
    useState(false);

  const [activePlannerId] =
    useActivePlannerId();

  const showSidebar = isMobile
    ? mobileSidebarOpen
    : sidebarOpen;

  const toggleSidebar = () => {
    if (isMobile) {
      setMobileSidebarOpen(
        (previous) => !previous,
      );
      return;
    }

    setSidebarOpen(
      (previous) => !previous,
    );
  };

  const closeMobileSidebar = () => {
    setMobileSidebarOpen(false);
  };

  const currentSidebarWidth =
    !isMobile && showSidebar
      ? SIDEBAR_WIDTH
      : 0;

  const availW = Math.max(
    1,
    winW - currentSidebarWidth,
  );

  const availH = Math.max(
    1,
    winH - HEADER_HEIGHT,
  );

  const scale = flexContent
    ? 1
    : Math.min(
        MAX_SCALE,
        Math.max(
          MIN_SCALE,
          Math.min(
            availW / (contentWidth ?? 1),
            availH / (contentHeight ?? 1),
          ),
        ),
      );

  const scaledContentWidth =
    (contentWidth ?? 0) * scale;

  const scaledContentHeight =
    (contentHeight ?? 0) * scale;

  const fitsWithoutScroll = flexContent
    ? true
    : scaledContentHeight <= availH;

  const sidebarContent = (
    <ScrollView
      className="flex-1"
      contentContainerStyle={{
        minHeight: '100%',
      }}
      showsVerticalScrollIndicator
    >
      <Sidebar
        activeRoute={activeRoute}
        mode={mode}
      />
    </ScrollView>
  );

  return (
    <View className="relative flex-1 overflow-hidden bg-white">
      <Image
        source={require('@/assets/images/common/app-bg-photo.png')}
        className="absolute inset-0 h-full w-full"
        resizeMode="stretch"
      />

      <LinearGradient
        colors={[
          'rgba(255,255,255,1)',
          'rgba(239,244,248,1)',
          'rgba(218,228,236,0.3)',
        ]}
        locations={[0, 0.64, 1]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={{
          position: 'absolute',
          top: 0,
          right: 0,
          bottom: 0,
          left: 0,
        }}
      />

      <View className="flex-1 flex-col">
        <View className="z-20 h-header w-full shrink-0">
          <Header
            sidebarOpen={showSidebar}
            onToggleSidebar={toggleSidebar}
            mode={mode}
            currentPlannerName={currentPlannerName}
            onPressPlannerSwitcher={onPressPlannerSwitcher}
          />
        </View>

        <View className="relative min-h-0 flex-1 flex-row">
          {!isMobile && showSidebar && (
            <View className="relative z-10 w-sidebar min-h-0 shrink-0">
              <View className="min-h-0 flex-1 overflow-hidden">
                {sidebarContent}
              </View>

              <LinearGradient
                pointerEvents="none"
                colors={[
                  'rgba(106,157,210,0.09)',
                  'rgba(106,157,210,0.03)',
                  'rgba(106,157,210,0)',
                ]}
                locations={[0, 0.5, 1]}
                start={{ x: 0, y: 0.5 }}
                end={{ x: 1, y: 0.5 }}
                style={{
                  position: 'absolute',
                  top: 0,
                  bottom: 0,
                  left: '100%',
                  width: 6,
                }}
              />
            </View>
          )}

          <View className="min-h-0 min-w-0 flex-1 overflow-hidden">
            {flexContent ? (
              <View className="flex-1">
                {children}
              </View>
            ) : (
              <ScrollView
                className="flex-1"
                contentContainerClassName={
                  fitsWithoutScroll
                    ? 'min-h-full min-w-full items-center justify-center'
                    : 'min-h-full min-w-full items-center justify-start'
                }
                showsVerticalScrollIndicator
              >
                <View
                  style={{
                    width: scaledContentWidth,
                    height: scaledContentHeight,
                  }}
                >
                  <View
                    style={{
                      width: contentWidth,
                      height: contentHeight,
                      transform: [{ scale }],
                      transformOrigin: 'top left',
                    }}
                  >
                    {children}
                  </View>
                </View>
              </ScrollView>
            )}
          </View>

          {isMobile && showSidebar && (
            <View className="absolute inset-0 z-30 flex-row">
              <View
                className="relative z-10 h-full max-w-[85%]"
                style={{
                  width: Math.min(
                    SIDEBAR_WIDTH,
                    winW * 0.85,
                  ),
                }}
              >
                <View className="h-full w-full overflow-hidden">
                  {sidebarContent}
                </View>

                <LinearGradient
                  pointerEvents="none"
                  colors={[
                    'rgba(106,157,210,0.09)',
                    'rgba(106,157,210,0.03)',
                    'rgba(106,157,210,0)',
                  ]}
                  locations={[0, 0.5, 1]}
                  start={{ x: 0, y: 0.5 }}
                  end={{ x: 1, y: 0.5 }}
                  style={{
                    position: 'absolute',
                    top: 0,
                    bottom: 0,
                    left: '100%',
                    width: 6,
                  }}
                />
              </View>

              <Pressable
                className="flex-1 bg-text/30"
                onPress={closeMobileSidebar}
              />
            </View>
          )}
        </View>
      </View>

      {mode === 'planner' && (
        <>
          {!aiChatOpen && (
            <Pressable
              onPress={() => setAiChatOpen(true)}
              accessibilityRole="button"
              accessibilityLabel="AI 여행 도우미 열기"
              style={{
                position: 'absolute',
                right: isMobile ? 16 : 28,
                bottom: isMobile ? 16 : 26,
                zIndex: 100,
                height: 58,
                width: 58,
                borderRadius: 29,
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: '#6A9DD2',
                shadowColor: '#001F61',
                shadowOpacity: 0.2,
                shadowRadius: 8,
                elevation: 6,
              }}
            >
              <Text
                style={{
                  color: '#FFFFFF',
                  fontWeight: '700',
                  fontSize: 18,
                }}
              >
                AI
              </Text>
            </Pressable>
          )}

          <PlannerAiChatModal
            visible={aiChatOpen}
            onClose={() => setAiChatOpen(false)}
            plannerId={activePlannerId ?? null}
          />
        </>
      )}
    </View>
  );
}