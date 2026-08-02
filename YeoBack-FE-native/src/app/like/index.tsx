import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';

import { CategoryTab } from '@/components/like/CategoryTab';
import { ChevronRightIcon } from '@/components/like/icons';
import { LikePlaceCard } from '@/components/like/LikePlaceCard';
import { AppShell } from '@/components/common/AppShell';
import { SlidersIcon } from '@/components/common/SharedIcons';
import { Colors, FontFamily } from '@/constants/theme';

const abs = (left: number, top: number, width?: number, height?: number) => ({
  position: 'absolute' as const,
  left,
  top,
  ...(width !== undefined ? { width } : {}),
  ...(height !== undefined ? { height } : {}),
});

const CATEGORIES = ['전체', '관광지', '숙소', '식당'];

const PLACES = [
  { category: '관광지', title: '도쿄 타워', location: '도쿄도 미나토구', color: '#1C2B49' },
  { category: '식당', title: '쿠로부타 돈가츠 호리이치', location: '도쿄도 미나토구', color: '#C97B3D' },
  { category: '숙소', title: '미츠시 가든 호텔 고탄다', location: '도쿄도 시나가와 구', color: '#7C8B74' },
  { category: '관광지', title: '디즈니랜드', location: '치바현 우라바스시', color: '#6FA8DC' },
];

/**
 * Main 찜(liked places) page — full page frame, content pane is 1343x954
 * sitting to the right of the persistent Sidebar (313 wide) inside the
 * 1655x1050 app shell. Reconstructed pixel-by-pixel from the user-supplied
 * screenshot re_Like-Page.jpg (exact 1:1 px = pt match confirmed).
 */
export default function LikeScreen() {
  const router = useRouter();
  const [activeCategory, setActiveCategory] = useState(0);
  const [keyword, setKeyword] = useState('');
  // 하트를 눌러 찜 해제하면 목록에서 바로 사라짐 (로컬 상태만 — 실제 찜 API는 아직 없음)
  const [unlikedTitles, setUnlikedTitles] = useState<Set<string>>(new Set());

  const visible = useMemo(() => {
    const q = keyword.trim();
    return PLACES.filter((p) => {
      if (unlikedTitles.has(p.title)) return false;
      const matchesCategory = activeCategory === 0 || p.category === CATEGORIES[activeCategory];
      const matchesKeyword = q === '' || p.title.includes(q) || p.location.includes(q);
      return matchesCategory && matchesKeyword;
    });
  }, [activeCategory, keyword, unlikedTitles]);

  return (
    <AppShell activeRoute="/like" contentWidth={1343} contentHeight={954}>
      <View style={abs(0, 0, 1343, 954)}>
        <Text style={[abs(164, 96, 60, 46), styles.logo]}>찜</Text>
        <Text style={[abs(164, 144, 340, 26), styles.subtitle]}>마음에 드는 장소를 저장해 보세요</Text>

        <View style={[abs(760, 195, 370, 59), styles.searchBox]}>
          <TextInput
            value={keyword}
            onChangeText={setKeyword}
            placeholder="찜한 장소를 검색해 보세요"
            placeholderTextColor={Colors.primaryMuted}
            style={styles.searchInput}
          />
        </View>
        <Pressable style={abs(1085, 208, 34, 34)} onPress={() => router.push('/like/filter')}>
          <SlidersIcon size={30} color={Colors.primary} />
        </Pressable>
        <Pressable style={[abs(1140, 195, 70, 59), styles.searchButton]}>
          <Text style={styles.searchButtonLabel}>검색</Text>
        </Pressable>

        {CATEGORIES.map((label, i) => (
          <CategoryTab
            key={label}
            label={label}
            active={i === activeCategory}
            onPress={() => setActiveCategory(i)}
            style={abs(164 + i * 116, 284)}
          />
        ))}

        <View style={abs(1030, 350, 24, 24)}>
          <ChevronRightIcon size={22} color="rgba(0,31,97,0.35)" />
        </View>

        {visible.length === 0 ? (
          <Text style={[abs(164, 409, 400, 24), styles.subtitle]}>표시할 장소가 없어요</Text>
        ) : (
          visible.map((place, i) => (
            <LikePlaceCard
              key={place.title}
              category={place.category}
              title={place.title}
              location={place.location}
              placeholderColor={place.color}
              onToggleLike={() => setUnlikedTitles((prev) => new Set(prev).add(place.title))}
              style={abs(154 + i * 246, 409, 200, 217)}
            />
          ))
        )}
      </View>
    </AppShell>
  );
}

const styles = {
  logo: {
    fontFamily: FontFamily.logo,
    fontSize: 34,
    color: Colors.primary,
  },
  subtitle: {
    fontFamily: FontFamily.regular,
    fontSize: 20,
    color: Colors.primary,
  },
  searchBox: {
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.white,
    justifyContent: 'center' as const,
    paddingLeft: 22,
    paddingRight: 50,
  },
  searchInput: {
    fontFamily: FontFamily.regular,
    fontSize: 16,
    color: Colors.primary,
    outlineStyle: 'none' as any,
  },
  searchPlaceholder: {
    fontFamily: FontFamily.regular,
    fontSize: 16,
    color: Colors.primaryMuted,
  },
  searchButton: {
    borderRadius: 16,
    backgroundColor: Colors.primary,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
  },
  searchButtonLabel: {
    fontFamily: FontFamily.medium,
    fontSize: 18,
    color: Colors.white,
  },
};
