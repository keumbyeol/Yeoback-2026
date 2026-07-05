import { LinearGradient } from 'expo-linear-gradient';
import { Image, ScrollView, StyleSheet, useWindowDimensions, View, type ViewStyle } from 'react-native';

type Props = {
  width: number;
  height: number;
  showBackgroundPhoto?: boolean;
  children: React.ReactNode;
  style?: ViewStyle;
};

const MIN_SCALE = 0.5;
const MAX_SCALE = 1.15;
const MARGIN = 32;
// The shortest full-page screens (Main, Start, Map, MyPage, ...) are all
// designed at this height. Capping scale against THIS fixed reference height
// (instead of each screen's own, possibly-taller `height` prop) means every
// full-page screen still shares the exact same scale for a given window width
// (Budget/Timeline stay visually consistent with each other), while the
// shortest screens are additionally guaranteed to always fit without
// scrolling, since the cap is calibrated to their own height.
const REFERENCE_HEIGHT = 1050;

/**
 * Canvas matching a Figma desktop-web frame. Children are laid out with
 * absolute position using the same x/y/width/height values as Figma, then the
 * whole canvas is scaled (via CSS transform, so relative proportions/spacing
 * never change) to match the browser window's WIDTH. All full-page screens
 * share the same design width (1655), so this keeps the zoom level identical
 * across every screen regardless of how tall its own content is — navigating
 * between a short page (Map) and a long one (Budget) never changes the
 * on-screen size, the long one just scrolls further. There's no separate
 * "filler" background (the page background itself matches the canvas edge),
 * so there's no visible seam/rectangle around the centered canvas.
 */
export function ScreenCanvas({ width, height, showBackgroundPhoto = true, children, style }: Props) {
  const { width: winW, height: winH } = useWindowDimensions();
  const scale = Math.min(
    MAX_SCALE,
    Math.max(MIN_SCALE, Math.min((winW - MARGIN * 2) / width, (winH - MARGIN * 2) / REFERENCE_HEIGHT)),
  );
  const scaledHeight = height * scale;

  return (
    <View style={styles.root}>
      {/* Same photo/gradient as the canvas itself, stretched behind the whole
          window, so the area around the centered (smaller-than-window) canvas
          continues the same look instead of a flat white "modal" backdrop. */}
      {showBackgroundPhoto && (
        <>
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
        </>
      )}
      {/* Always top-aligned (never vertically centered): centering would shift
          the whole canvas (header/logo included) down by a different amount
          on every screen depending on how much shorter it is than the current
          window, which made the logo appear to jump position when navigating
          between screens of different heights. Top-aligned keeps it pinned to
          the same spot on every screen. */}
      <ScrollView contentContainerStyle={styles.scrollContent} style={styles.scrollView}>
        {/* Outer box reserves the true ON-SCREEN (scaled) size, so the ScrollView
            only shows a scrollbar when the design genuinely doesn't fit — a CSS
            transform alone wouldn't shrink the reserved layout/scroll size. */}
        <View style={{ width: width * scale, height: scaledHeight }}>
          <View
            style={[
              { width, height, backgroundColor: showBackgroundPhoto ? 'transparent' : '#FFFFFF' },
              styles.canvas,
              style,
              { transform: [{ scale }], transformOrigin: 'top left' },
            ]}
          >
            {children}
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    position: 'relative',
    backgroundColor: '#FFFFFF',
  },
  scrollView: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  scrollContent: {
    minWidth: '100%',
    minHeight: '100%',
    alignItems: 'center',
    justifyContent: 'flex-start',
  },
  canvas: {
    position: 'relative',
    overflow: 'hidden',
  },
});
