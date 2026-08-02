import { LinearGradient } from 'expo-linear-gradient';
import { Image, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';

import { Header } from '@/components/common/Header';
import { Sidebar } from '@/components/common/Sidebar';

const DESIGN_WIDTH = 1655;
const HEADER_HEIGHT = 96;
const SIDEBAR_WIDTH = 313;
const SIDEBAR_HEIGHT = 954;
const MIN_SCALE = 0.6;
const MAX_SCALE = 1.15;
// Cap the scale so header+sidebar (chrome, not scrollable) always fit the
// window height — without this, a wide-but-short window could scale the
// sidebar taller than the viewport and clip its last nav item (마이페이지).
const CHROME_HEIGHT = HEADER_HEIGHT + SIDEBAR_HEIGHT;

type Props = {
  activeRoute?: string;
  /** Design width/height of the page's own content (usually 1343 wide). */
  contentWidth: number;
  contentHeight: number;
  children: React.ReactNode;
};

/**
 * App chrome for every full-page (non-modal) screen. Unlike the old
 * ScreenCanvas-does-everything approach, Header and Sidebar are real pinned
 * UI here (position: absolute against this non-scrolling root, so they never
 * move or get clipped by window size) and only the content pane underneath
 * scrolls. Header/Sidebar/content all share one `scale` factor (based on
 * window width vs the Figma design width) so proportions stay consistent
 * with the rest of the pixel-matched design.
 */
export function AppShell({ activeRoute, contentWidth, contentHeight, children }: Props) {
  const { width: winW, height: winH } = useWindowDimensions();
  const scale = Math.min(
    MAX_SCALE,
    Math.max(MIN_SCALE, Math.min(winW / DESIGN_WIDTH, winH / CHROME_HEIGHT))
  );

  const scaledHeaderHeight = HEADER_HEIGHT * scale;
  const scaledSidebarWidth = SIDEBAR_WIDTH * scale;
  const scaledContentWidth = contentWidth * scale;
  const scaledContentHeight = contentHeight * scale;
  const fitsWithoutScroll = scaledContentHeight <= winH - scaledHeaderHeight;

  return (
    <View style={styles.root}>
      <Image
        source={require('../../../assets/images/common/app-bg-photo.png')}
        style={StyleSheet.absoluteFill}
        resizeMode="stretch"
      />
      <LinearGradient
        colors={['rgba(255,255,255,1)', 'rgba(239,244,248,1)', 'rgba(218,228,236,0.3)']}
        locations={[0, 0.64, 1]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={StyleSheet.absoluteFill}
      />

      {/* Fixed header: pinned to the top, never scrolls or gets clipped. */}
      <View style={[styles.fixedHeader, { height: scaledHeaderHeight }]}>
        <View
          style={{
            width: DESIGN_WIDTH,
            height: HEADER_HEIGHT,
            transform: [{ scale }],
            transformOrigin: 'top left',
          }}
        >
          <Header frameWidth={DESIGN_WIDTH} />
        </View>
      </View>

      {/* Fixed sidebar: pinned flush to the left edge below the header. Wrapped
          in its own ScrollView as a safety net — normally the scale cap above
          means it fits without scrolling, but this guarantees the bottom nav
          item is always reachable even in extreme window shapes. */}
      <View style={[styles.fixedSidebar, { top: scaledHeaderHeight, width: scaledSidebarWidth }]}>
        <ScrollView showsVerticalScrollIndicator={false}>
          <View
            style={{
              width: SIDEBAR_WIDTH,
              height: SIDEBAR_HEIGHT,
              transform: [{ scale }],
              transformOrigin: 'top left',
            }}
          >
            <Sidebar activeRoute={activeRoute} />
          </View>
        </ScrollView>
      </View>

      {/* Content pane: the only part of the screen that scrolls. */}
      <View style={[styles.contentWrap, { left: scaledSidebarWidth, top: scaledHeaderHeight }]}>
        <ScrollView
          contentContainerStyle={[
            styles.scrollContent,
            { justifyContent: fitsWithoutScroll ? 'center' : 'flex-start' },
          ]}
        >
          <View style={{ width: scaledContentWidth, height: scaledContentHeight }}>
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
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    position: 'relative',
    backgroundColor: '#FFFFFF',
    overflow: 'hidden',
  },
  fixedHeader: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    overflow: 'hidden',
  },
  fixedSidebar: {
    position: 'absolute',
    left: 0,
    bottom: 0,
    overflow: 'hidden',
  },
  contentWrap: {
    position: 'absolute',
    right: 0,
    bottom: 0,
    overflow: 'hidden',
  },
  scrollContent: {
    minWidth: '100%',
    minHeight: '100%',
    alignItems: 'center',
  },
});
