import { useRouter } from 'expo-router';
import { Pressable, Text } from 'react-native';

import { Header } from '@/components/common/Header';
import { ScreenCanvas } from '@/components/common/ScreenCanvas';
import { Sidebar } from '@/components/common/Sidebar';
import { CategoryTabs } from '@/components/search/CategoryTabs';
import { PlaceCard } from '@/components/search/PlaceCard';
import { SearchBar } from '@/components/search/SearchBar';
import { PlusIcon } from '@/components/search/icons';
import { Colors, FontFamily } from '@/constants/theme';

// Content pane sits to the right of the fixed Sidebar (313) below the Header (96),
// inside the 1655-wide full-shell canvas.
const CONTENT_LEFT = 313;
const CONTENT_TOP = 96;

const abs = (left: number, top: number, width?: number, height?: number) => ({
  position: 'absolute' as const,
  left: CONTENT_LEFT + left,
  top: CONTENT_TOP + top,
  ...(width !== undefined ? { width } : {}),
  ...(height !== undefined ? { height } : {}),
});

const attractions = [
  { title: '도쿄 타워', location: '도쿄도 미나토구', color: '#2B3A55' },
  { title: '센소지 사원', location: '도쿄도 다이토구 아사쿠사', color: '#5B2A22' },
  { title: '오다이바', location: '도쿄도 미나토구', color: '#2C4C6B' },
  { title: '도쿄 디즈니랜드', location: '치바현 우라야스시', color: '#4472A8' },
];

export default function AttractionsScreen() {
  const router = useRouter();

  return (
    <ScreenCanvas width={1655} height={1050}>
      <Header frameWidth={1655} />
      <Sidebar activeRoute="/search/attractions" />

      <Text style={[abs(165, 96, 320, 40), styles.title]}>관광지 탐색</Text>
      <Text style={[abs(165, 146, 420, 24), styles.subtitle]}>당신의 여백을 채울 장소를 찾아보세요</Text>

      <SearchBar
        placeholder="장소 / 관광지를 검색해주세요"
        width={841}
        style={abs(165, 213)}
        onFilterPress={() => router.push('/search/attractions-filter')}
      />

      <CategoryTabs items={['전체', '인기', '자연', '역사', '문화', '쇼핑', '체험']} style={abs(165, 333, 860)} />

      {attractions.map((item, i) => (
        <PlaceCard
          key={item.title}
          width={200}
          height={216}
          imageHeight={168}
          placeholderColor={item.color}
          title={item.title}
          location={item.location}
          style={abs(165 + i * 220, 432)}
        />
      ))}

      <Pressable style={[abs(165, 688, 220, 24), { flexDirection: 'row', alignItems: 'center', gap: 6 }]}>
        <PlusIcon size={12} color={Colors.primary} />
        <Text style={styles.moreLink}>더 많은 장소 보기</Text>
      </Pressable>
    </ScreenCanvas>
  );
}

const styles = {
  title: { fontFamily: FontFamily.logo, fontSize: 32, color: Colors.primary },
  subtitle: { fontFamily: FontFamily.regular, fontSize: 18, color: Colors.textBody },
  moreLink: { fontFamily: FontFamily.medium, fontSize: 15, color: Colors.primary },
};
