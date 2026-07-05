import { useRouter } from 'expo-router';
import { Pressable, Text, View } from 'react-native';

import { ModalCard } from '@/components/common/ModalCard';
import { Colors, FontFamily } from '@/constants/theme';

const abs = (left: number, top: number, width?: number, height?: number) => ({
  position: 'absolute' as const,
  left,
  top,
  ...(width !== undefined ? { width } : {}),
  ...(height !== undefined ? { height } : {}),
});

type Place = { title: string; address: string };

const places: Place[] = [
  { title: '센소지 사원', address: '도쿄도 다이토구' },
  { title: '도쿄 스카이트리', address: '도쿄도 스미다구' },
  { title: '신주쿠 공원', address: '도쿄도 신주쿠구' },
  { title: '시부야 스카이', address: '도쿄도 시부야구' },
  { title: '하라주쿠', address: '도쿄도 시부야구' },
];

export default function MapLocationScreen() {
  const router = useRouter();

  return (
    <ModalCard width={765} height={689} onRequestClose={() => router.back()}>
      <Text style={[abs(32, 28, 200, 26), styles.title]}>🗺️ 지도&장소</Text>

      <Pressable style={[abs(32, 84, 110, 18)]}>
        <Text style={styles.checkboxRow}>
          <Text style={styles.checkboxBox}>{'☐'}</Text> 위치 보기
        </Text>
      </Pressable>

      <View style={[abs(270, 78, 325, 38), styles.searchBox]}>
        <Text style={styles.searchPlaceholder}>찜한 장소를 검색해 보세요</Text>
      </View>
      <Pressable style={[abs(605, 78, 65, 38), styles.searchButton]}>
        <Text style={styles.searchButtonLabel}>검색</Text>
      </Pressable>

      {/* Static placeholder standing in for the Tokyo-ward boundary map graphic (no map SDK wired up) */}
      <View style={[abs(32, 140, 430, 430), styles.mapArea]} />

      {places.map((place, index) => (
        <View key={place.title} style={[abs(510, 178 + index * 67, 220, 50)]}>
          <View style={styles.placeRow}>
            <Text style={styles.placeTitle} numberOfLines={1}>
              {place.title}
            </Text>
            <Text style={styles.heartIcon}>♡</Text>
          </View>
          <Text style={styles.placeAddress} numberOfLines={1}>
            {'◎'} {place.address}
          </Text>
        </View>
      ))}

      <View style={[abs(750, 170, 3, 40), styles.scrollbar]} />
    </ModalCard>
  );
}

const styles = {
  title: {
    fontFamily: FontFamily.bold,
    fontSize: 20,
    color: Colors.primary,
  },
  checkboxRow: {
    fontFamily: FontFamily.regular,
    fontSize: 14,
    color: Colors.primary,
  },
  checkboxBox: {
    fontSize: 15,
    color: Colors.border,
  },
  searchBox: {
    borderWidth: 1.5,
    borderColor: Colors.border,
    borderRadius: 8,
    justifyContent: 'center' as const,
    paddingHorizontal: 16,
  },
  searchPlaceholder: {
    fontFamily: FontFamily.regular,
    fontSize: 14,
    color: Colors.primaryMuted,
  },
  searchButton: {
    backgroundColor: '#8EADDB',
    borderRadius: 8,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
  },
  searchButtonLabel: {
    fontFamily: FontFamily.medium,
    fontSize: 15,
    color: Colors.white,
  },
  mapArea: {
    borderRadius: 8,
    backgroundColor: '#F2F7F2',
    borderWidth: 1,
    borderColor: '#E4E4E4',
  },
  placeRow: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    justifyContent: 'space-between' as const,
  },
  placeTitle: {
    fontFamily: FontFamily.semiBold,
    fontSize: 17,
    color: Colors.primary,
    flexShrink: 1,
  },
  heartIcon: {
    fontSize: 18,
    color: Colors.primary,
  },
  placeAddress: {
    fontFamily: FontFamily.regular,
    fontSize: 13,
    color: Colors.textBody,
    marginTop: 4,
  },
  scrollbar: {
    borderRadius: 2,
    backgroundColor: Colors.primaryMuted,
  },
};
