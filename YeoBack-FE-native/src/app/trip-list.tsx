import { Pressable, Text, View } from 'react-native';

import { Header } from '@/components/common/Header';
import { ScreenCanvas } from '@/components/common/ScreenCanvas';
import { Sidebar } from '@/components/common/Sidebar';
import { TripCard } from '@/components/trip/TripCard';
import { Colors, FontFamily } from '@/constants/theme';

const abs = (left: number, top: number, width?: number, height?: number) => ({
  position: 'absolute' as const,
  left,
  top,
  ...(width !== undefined ? { width } : {}),
  ...(height !== undefined ? { height } : {}),
});

export default function TripListScreen() {
  return (
    <ScreenCanvas width={1655} height={1050}>
      <Header frameWidth={1655} />
      <Sidebar activeRoute="/trip-list" />

      {/* Content pane: 1343x954 inset to the right of the sidebar / below the header */}
      <View style={[abs(313, 96, 1343, 954), { pointerEvents: 'box-none' } as const]}>
        <Text style={[abs(168, 96), styles.pageTitle]}>여행 기록</Text>
        <Text style={[abs(168, 146, 400, 24), styles.pageSubtitle]}>지금까지의 여행을 모아보세요</Text>

        <View style={[abs(800, 237, 350, 34), styles.searchBox]}>
          <Text style={styles.searchPlaceholder}>제목으로 여행을 검색해 보세요</Text>
        </View>
        <Pressable style={[abs(1163, 237, 65, 34), styles.searchButton]}>
          <Text style={styles.searchButtonLabel}>검색</Text>
        </Pressable>

        <View style={[abs(110, 325, 270, 255), styles.statsBox]}>
          <Text style={styles.statsTitle}>현재까지의 기록</Text>
          <View style={styles.statsDivider} />
          <View style={styles.statsRow}>
            <Text style={styles.statsLabel}>Trips</Text>
            <Text style={styles.statsValue}>5</Text>
          </View>
          <View style={styles.statsDivider} />
          <View style={styles.statsRow}>
            <Text style={styles.statsLabel}>Cities</Text>
            <Text style={styles.statsValue}>3</Text>
          </View>
        </View>

        <Text style={[abs(442, 313), styles.yearLabel]}>2026</Text>
        <Text style={[abs(1128, 313), styles.sortLabel]}>최신 순 ▼</Text>

        <TripCard left={442} top={345} title="도쿄 여행" dateRange="2026.07.11 - 07.15" description="친구들이랑 도쿄 여행~" />
        <TripCard left={442} top={488} title="싱가포르 연수" dateRange="2026.01.11 - 01.30" description="영어 공부...." />

        <View style={[abs(442, 650, 788, 1), { backgroundColor: Colors.primaryMuted }]} />

        <Text style={[abs(442, 685), styles.yearLabel]}>2025</Text>
        <TripCard left={442} top={710} title="부산 여행" dateRange="2025.02.3 - 02.5" description="바다 보러!" />
      </View>
    </ScreenCanvas>
  );
}

const styles = {
  pageTitle: {
    fontFamily: FontFamily.logo,
    fontSize: 34,
    color: Colors.primary,
  },
  pageSubtitle: {
    fontFamily: FontFamily.regular,
    fontSize: 17,
    color: Colors.textBody,
  },
  searchBox: {
    borderWidth: 1.5,
    borderColor: Colors.border,
    borderRadius: 8,
    justifyContent: 'center' as const,
    paddingHorizontal: 18,
  },
  searchPlaceholder: {
    fontFamily: FontFamily.regular,
    fontSize: 15,
    color: Colors.primaryMuted,
  },
  searchButton: {
    backgroundColor: Colors.primary,
    borderRadius: 8,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
  },
  searchButtonLabel: {
    fontFamily: FontFamily.medium,
    fontSize: 16,
    color: Colors.white,
  },
  statsBox: {
    borderWidth: 1.5,
    borderColor: Colors.primaryMuted,
    borderStyle: 'dashed' as const,
    borderRadius: 8,
    paddingHorizontal: 24,
    paddingTop: 22,
  },
  statsTitle: {
    fontFamily: FontFamily.medium,
    fontSize: 18,
    color: Colors.primary,
    textAlign: 'center' as const,
  },
  statsDivider: {
    borderBottomWidth: 1,
    borderStyle: 'dashed' as const,
    borderColor: Colors.primaryMuted,
    marginVertical: 16,
  },
  statsRow: {
    flexDirection: 'row' as const,
    justifyContent: 'space-between' as const,
    alignItems: 'baseline' as const,
    paddingHorizontal: 6,
  },
  statsLabel: {
    fontFamily: FontFamily.regular,
    fontSize: 22,
    color: Colors.primary,
  },
  statsValue: {
    fontFamily: FontFamily.bold,
    fontSize: 40,
    color: Colors.primary,
  },
  yearLabel: {
    fontFamily: FontFamily.semiBold,
    fontSize: 26,
    color: Colors.primary,
  },
  sortLabel: {
    fontFamily: FontFamily.regular,
    fontSize: 16,
    color: Colors.primary,
  },
};
