import { LinearGradient } from 'expo-linear-gradient';
import { Image, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';

import { Header } from '@/components/common/Header';
import { Sidebar } from '@/components/common/Sidebar';

const HEADER_HEIGHT = 96;
const SIDEBAR_WIDTH = 313;
const MIN_SCALE = 0.6;
const MAX_SCALE = 1.15;

type Props = {
  activeRoute?: string;
  /** Design width/height of the page's own content (usually 1343 wide). Ignored when
   * flexContent is true. */
  contentWidth?: number;
  contentHeight?: number;
  /** true면 children을 고정폭 캔버스+scale로 감싸지 않고, 남은 공간을 그대로 채우는 flex
   * 컨테이너에 넣음 — 페이지 자체가 이미 flex/반응형으로 만들어졌을 때 씀(2번 작업 대상 화면들). */
  flexContent?: boolean;
  children: React.ReactNode;
};

/**
 * App chrome for every full-page (non-modal) screen.
 *
 * 헤더/사이드바는 진짜 flex 레이아웃으로 화면 크기에 맞춰 꽉 채움(고정 높이/폭이지만
 * width:'100%' / height:'100%'로 늘어나서, 창이 어떤 비율이어도 화면 가장자리까지
 * 빈틈없이 붙어있음). 각 페이지 내용(children)은 아직 Figma 좌표 그대로 그려져 있어서,
 * 남은 공간(사이드바/헤더를 뺀 나머지)에 맞춰 통째로 scale해서 넣어줌 — 이 부분은
 * 화면별로 나중에 차례로 flex로 바꿀 예정.
 */
export function AppShell({ activeRoute, contentWidth, contentHeight, flexContent, children }: Props) {
  const { width: winW, height: winH } = useWindowDimensions();
  const availW = Math.max(1, winW - SIDEBAR_WIDTH);
  const availH = Math.max(1, winH - HEADER_HEIGHT);

  const scale = flexContent
    ? 1
    : Math.min(
        MAX_SCALE,
        Math.max(MIN_SCALE, Math.min(availW / (contentWidth ?? 1), availH / (contentHeight ?? 1)))
      );
  const scaledContentWidth = (contentWidth ?? 0) * scale;
  const scaledContentHeight = (contentHeight ?? 0) * scale;
  const fitsWithoutScroll = flexContent ? true : scaledContentHeight <= availH;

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

      <View style={[styles.frame, { width: winW, height: winH }]}>
        {/* Header: 전체 폭 채움, 고정 높이 */}
        <View style={[styles.headerRow, { width: winW }]}>
          <Header />
        </View>

        <View style={[styles.bodyRow, { width: winW, height: availH }]}>
          {/* Sidebar: 전체 높이 채움, 고정 폭. 항목이 넘치면 스크롤 — flex의 자동 높이 계산에
              기대지 않고 창 높이에서 헤더 높이를 뺀 실제 픽셀값을 그대로 넣어서 확실하게 채움 */}
          <View style={[styles.sidebarCol, { height: availH }]}>
            <ScrollView style={styles.fill} showsVerticalScrollIndicator={true}>
              <Sidebar activeRoute={activeRoute} />
            </ScrollView>
          </View>

          {/* Content pane */}
          <View style={[styles.contentCol, { height: availH }]}>
            {flexContent ? (
              // 페이지 자체가 이미 flex/반응형 — 고정폭 캔버스나 scale 없이 남은 공간을 그대로 줌
              <View style={styles.fill}>{children}</View>
            ) : (
              <ScrollView
                style={styles.fill}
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
            )}
          </View>
        </View>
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
    // alignItems 기본값(stretch)이 sidebarCol/contentCol을 이 행의 높이만큼 늘려줌 —
    // height:'100%'를 쓰면 flex로 계산된 부모 높이에 대한 퍼센트 계산이 안 먹힐 때가 있어서
    // 대신 stretch에 맡김
  },
  sidebarCol: {
    width: SIDEBAR_WIDTH,
    minHeight: 0,
    overflow: 'hidden',
  },
  contentCol: {
    flex: 1,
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
