
import { useState } from 'react';

import { LinearGradient } from 'expo-linear-gradient';

import {
  Image,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';

import { Header } from '@/common/components/layout/Header';

import {
  Sidebar,
  type SidebarMode,
} from '@/common/components/layout/Sidebar';

/* =========================================================
 * Layout constants
 * ======================================================= */

const HEADER_HEIGHT = 78;
const SIDEBAR_WIDTH = 313;

const MIN_SCALE = 0.6;
const MAX_SCALE = 1.15;

/* =========================================================
 * Props
 * ======================================================= */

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

/* =========================================================
 * Component
 * ======================================================= */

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
  const {
    width: winW,
    height: winH,
  } = useWindowDimensions();

  /* -------------------------------------------------------
   * Sidebar state
   * ----------------------------------------------------- */

  const [
    sidebarOpen,
    setSidebarOpen,
  ] = useState(true);

  /* -------------------------------------------------------
   * Available content size
   * ----------------------------------------------------- */

  const currentSidebarWidth = sidebarOpen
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

  /* -------------------------------------------------------
   * Legacy fixed-canvas scale
   * ----------------------------------------------------- */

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

  /* =========================================================
   * Sidebar toggle
   * ======================================================= */

  const toggleSidebar = () => {
    setSidebarOpen((previous) => !previous);
  };

  /* =========================================================
   * Render
   * ======================================================= */

  return (
    <View style={styles.root}>
      {/* Background */}

      <Image
        source={require('@/assets/images/common/app-bg-photo.png')}
        style={StyleSheet.absoluteFill}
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
        style={StyleSheet.absoluteFill}
      />

      {/* Main frame */}

      <View
        style={[
          styles.frame,
          {
            width: winW,
            height: winH,
          },
        ]}
      >
        {/* Header */}

        <View
          style={[
            styles.headerRow,
            {
              width: winW,
            },
          ]}
        >
          <Header
            sidebarOpen={sidebarOpen}
            onToggleSidebar={toggleSidebar}
            mode={mode}
            currentPlannerName={currentPlannerName}
            onPressPlannerSwitcher={onPressPlannerSwitcher}
          />
        </View>

        {/* Body */}

        <View
          style={[
            styles.bodyRow,
            {
              width: winW,
              height: availH,
            },
          ]}
        >
          {/* Sidebar */}

          {sidebarOpen && (
            <View
              style={[
                styles.sidebarCol,
                {
                  width: SIDEBAR_WIDTH,
                  height: availH,
                },
              ]}
            >
              <ScrollView
                style={styles.fill}
                contentContainerStyle={
                  styles.sidebarScrollContent
                }
                showsVerticalScrollIndicator
              >
                <Sidebar
                  activeRoute={activeRoute}
                  mode={mode}
                />
              </ScrollView>
            </View>
          )}

          {/* Content */}

          <View
            style={[
              styles.contentCol,
              {
                height: availH,
              },
            ]}
          >
            {flexContent ? (
              <View style={styles.fill}>
                {children}
              </View>
            ) : (
              <ScrollView
                style={styles.fill}
                contentContainerStyle={[
                  styles.scrollContent,
                  {
                    justifyContent:
                      fitsWithoutScroll
                        ? 'center'
                        : 'flex-start',
                  },
                ]}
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
        </View>
      </View>
    </View>
  );
}

/* =========================================================
 * Styles
 * ======================================================= */

const styles = StyleSheet.create({
  root: {
    flex: 1,
    position: 'relative',
    backgroundColor: '#FFFFFF',
    overflow: 'hidden',
  },

  frame: {
    flex: 1,
    flexDirection: 'column',
  },

  headerRow: {
    height: HEADER_HEIGHT,
    width: '100%',
  },

  bodyRow: {
    flex: 1,
    flexDirection: 'row',
    minHeight: 0,
  },

  sidebarCol: {
    minHeight: 0,
    overflow: 'hidden',
  },

  sidebarScrollContent: {
    minHeight: '100%',
  },

  contentCol: {
    flex: 1,
    minWidth: 0,
    minHeight: 0,
    overflow: 'hidden',
  },

  scrollContent: {
    minWidth: '100%',
    minHeight: '100%',
    alignItems: 'center',
  },

  fill: {
    flex: 1,
  },
});
