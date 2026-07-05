import { useRouter } from 'expo-router';
import { Pressable, Text, View } from 'react-native';

import { Header } from '@/components/common/Header';
import { ScreenCanvas } from '@/components/common/ScreenCanvas';
import { Sidebar } from '@/components/common/Sidebar';
import { CategoryTabs } from '@/components/search/CategoryTabs';
import { PlaceCard } from '@/components/search/PlaceCard';
import { SearchBar } from '@/components/search/SearchBar';
import { ChevronDownIcon } from '@/components/common/SharedIcons';
import { PlusIcon } from '@/components/search/icons';
import { Colors, FontFamily } from '@/constants/theme';

const CONTENT_LEFT = 313;
const CONTENT_TOP = 96;

const abs = (left: number, top: number, width?: number, height?: number) => ({
  position: 'absolute' as const,
  left: CONTENT_LEFT + left,
  top: CONTENT_TOP + top,
  ...(width !== undefined ? { width } : {}),
  ...(height !== undefined ? { height } : {}),
});

const popular = [
  { rank: 1, title: '규카츠 모토무라', location: '도쿄도 시부야구', rating: 4.9, color: '#4A3226' },
  { rank: 2, title: '모모 파라다이스 시부야점', location: '도쿄도 시부야구', rating: 4.9, color: '#6B5A3A' },
];

const restaurants = [
  { title: '츠지한 니혼바시점', location: '도쿄도 니혼바시구', rating: 4.9, color: '#7A5C4E' },
  { title: '아부라소바 니시신주쿠', location: '도쿄도 신주쿠구', rating: 4.4, color: '#B7A88E' },
  { title: '킨카 스시바', location: '도쿄도 미나토구', rating: 4.7, color: '#3E4A55' },
  { title: '모헤지 시부야 스크램블', location: '도쿄도 시부야구', rating: 4.9, color: '#5A6B4A' },
];

export default function RestaurantScreen() {
  const router = useRouter();

  return (
    <ScreenCanvas width={1655} height={1277}>
      <Header frameWidth={1655} />
      <Sidebar activeRoute="/search/restaurant" />

      <Text style={[abs(165, 96, 320, 40), styles.title]}>식당 탐색</Text>
      <Text style={[abs(165, 146, 420, 24), styles.subtitle]}>당신의 여백을 채울 장소를 찾아보세요</Text>

      <View style={[abs(165, 218, 130, 28), { flexDirection: 'row', alignItems: 'center', gap: 6 }]}>
        <Text style={styles.sortLabel}>시부야구</Text>
        <ChevronDownIcon size={14} color={Colors.primary} />
      </View>
      <Text style={[abs(340, 218, 160, 28), styles.sectionLabel]}>인기 맛집</Text>

      {popular.map((item, i) => (
        <PlaceCard
          key={item.title}
          width={322}
          height={218}
          imageHeight={130}
          rank={item.rank}
          rating={item.rating}
          placeholderColor={item.color}
          title={item.title}
          location={item.location}
          style={abs(157 + i * 393, 272)}
        />
      ))}

      <SearchBar
        placeholder="장소 / 식당을 검색해주세요"
        width={841}
        style={abs(165, 578)}
        onFilterPress={() => router.push('/search/restaurant-filter')}
      />

      <CategoryTabs
        items={['전체', '양식', '일식', '중식', '베이커리', '카페', '로컬']}
        style={abs(165, 698, 860)}
      />

      {restaurants.map((item, i) => (
        <PlaceCard
          key={item.title}
          width={200}
          height={216}
          imageHeight={168}
          rating={item.rating}
          placeholderColor={item.color}
          title={item.title}
          location={item.location}
          style={abs(157 + i * 229, 778)}
        />
      ))}

      <Pressable style={[abs(165, 1034, 220, 24), { flexDirection: 'row', alignItems: 'center', gap: 6 }]}>
        <PlusIcon size={12} color={Colors.primary} />
        <Text style={styles.moreLink}>더 많은 식당 보기</Text>
      </Pressable>
    </ScreenCanvas>
  );
}

const styles = {
  title: { fontFamily: FontFamily.logo, fontSize: 32, color: Colors.primary },
  subtitle: { fontFamily: FontFamily.regular, fontSize: 18, color: Colors.textBody },
  sortLabel: { fontFamily: FontFamily.medium, fontSize: 20, color: Colors.primary },
  sectionLabel: { fontFamily: FontFamily.semiBold, fontSize: 20, color: Colors.primary },
  moreLink: { fontFamily: FontFamily.medium, fontSize: 15, color: Colors.primary },
};
