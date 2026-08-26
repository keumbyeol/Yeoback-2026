import { useRouter } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';

import { CategoryTab } from '@/components/like/CategoryTab';
import { ChevronRightIcon } from '@/components/like/icons';
import { LikePlaceCard } from '@/components/like/LikePlaceCard';
import { AppShell } from '@/components/common/AppShell';
import { SlidersIcon } from '@/components/common/SharedIcons';
import { Colors, FontFamily } from '@/constants/theme';
import { addDetail } from '@/lib/api/planner';
import { useActivePlannerId } from '@/lib/planner/activePlanner';
import { getMyWishlist, removeWish, type WishItem } from '@/lib/api/wishlist';

const CATEGORIES = ['전체', '관광지', '숙소', '식당'];
const CATEGORY_LABEL: Record<WishItem['placeType'], string> = {
  PLACE: '관광지',
  RESTAURANT: '식당',
  ACCOMMODATION: '숙소',
};
const CARD_COLORS = ['#1C2B49', '#C97B3D', '#7C8B74', '#6FA8DC', '#8C2A25', '#5B7A5B'];

/** Main 찜(liked places) page — flex-based responsive layout (design values
 * preserved from the original screenshot, positioning is real flexbox now). */
export default function LikeScreen() {
  const router = useRouter();
  const [plannerId] = useActivePlannerId();
  const [activeCategory, setActiveCategory] = useState(0);
  const [keyword, setKeyword] = useState('');
  const [wishes, setWishes] = useState<WishItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const data = await getMyWishlist();
        if (!cancelled) setWishes(Array.isArray(data) ? data : []);
      } catch (e) {
        if (!cancelled) setWishes([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const visible = useMemo(() => {
    const q = keyword.trim();
    return wishes.filter((w) => {
      const matchesCategory = activeCategory === 0 || CATEGORY_LABEL[w.placeType] === CATEGORIES[activeCategory];
      const matchesKeyword = q === '' || w.placeName.includes(q) || w.placeAddress.includes(q);
      return matchesCategory && matchesKeyword;
    });
  }, [wishes, activeCategory, keyword]);

  const unlike = async (wishId: number) => {
    setWishes((prev) => prev.filter((w) => w.wishId !== wishId));
    try {
      await removeWish(wishId);
    } catch (e) {
      // 조용히 실패 — 다음 새로고침 때 다시 보일 수 있음
    }
  };

  const addToPlanner = async (wish: WishItem) => {
    if (!plannerId) {
      router.push('/trip-list');
      return;
    }
    try {
      await addDetail(plannerId, {
        placeType: wish.placeType,
        placeId: wish.placeId,
        dayNumber: 1,
        travelOrder: 1,
      });
    } catch (e) {
      // 조용히 실패
    }
  };

  return (
    <AppShell activeRoute="/like" flexContent>
      <View style={styles.page}>
        <View style={styles.headerRow}>
          <View>
            <Text style={styles.logo}>찜</Text>
            <Text style={styles.subtitle}>마음에 드는 장소를 저장해 보세요</Text>
          </View>

          <View style={styles.searchRow}>
            <View style={styles.searchBox}>
              <TextInput
                value={keyword}
                onChangeText={setKeyword}
                placeholder="찜한 장소를 검색해 보세요"
                placeholderTextColor={Colors.primaryMuted}
                style={styles.searchInput}
              />
              <Pressable style={styles.filterButton} onPress={() => router.push('/like/filter')}>
                <SlidersIcon size={30} color={Colors.primary} />
              </Pressable>
            </View>
            <Pressable style={styles.searchButton}>
              <Text style={styles.searchButtonLabel}>검색</Text>
            </Pressable>
          </View>
        </View>

        <View style={styles.categoryRow}>
          <View style={styles.categoryTabs}>
            {CATEGORIES.map((label, i) => (
              <CategoryTab key={label} label={label} active={i === activeCategory} onPress={() => setActiveCategory(i)} />
            ))}
          </View>
          <ChevronRightIcon size={22} color="rgba(0,31,97,0.35)" />
        </View>

        {!loading && visible.length === 0 ? (
          <Text style={styles.subtitle}>{wishes.length === 0 ? '아직 찜한 장소가 없어요' : '표시할 장소가 없어요'}</Text>
        ) : (
          <View style={styles.grid}>
            {visible.map((wish, i) => (
              <LikePlaceCard
                key={wish.wishId}
                category={CATEGORY_LABEL[wish.placeType]}
                title={wish.placeName}
                location={wish.placeAddress}
                placeholderColor={CARD_COLORS[i % CARD_COLORS.length]}
                onToggleLike={() => unlike(wish.wishId)}
                onAddToPlanner={() => addToPlanner(wish)}
              />
            ))}
          </View>
        )}
      </View>
    </AppShell>
  );
}

const styles = {
  page: {
    flex: 1,
    padding: 32,
    gap: 24,
  },
  headerRow: {
    flexDirection: 'row' as const,
    justifyContent: 'space-between' as const,
    alignItems: 'flex-start' as const,
    gap: 20,
  },
  logo: {
    fontFamily: FontFamily.logo,
    fontSize: 34,
    color: Colors.primary,
  },
  subtitle: {
    fontFamily: FontFamily.regular,
    fontSize: 20,
    color: Colors.primary,
    marginTop: 6,
  },
  searchRow: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    gap: 14,
  },
  searchBox: {
    width: 370,
    height: 59,
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.white,
    paddingLeft: 22,
    paddingRight: 14,
  },
  searchInput: {
    flex: 1,
    fontFamily: FontFamily.regular,
    fontSize: 16,
    color: Colors.primary,
    outlineStyle: 'none' as any,
  },
  filterButton: {
    width: 34,
    height: 34,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
  },
  searchPlaceholder: {
    fontFamily: FontFamily.regular,
    fontSize: 16,
    color: Colors.primaryMuted,
  },
  searchButton: {
    width: 70,
    height: 59,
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
  categoryRow: {
    flexDirection: 'row' as const,
    justifyContent: 'space-between' as const,
    alignItems: 'center' as const,
  },
  categoryTabs: {
    flexDirection: 'row' as const,
    gap: 16,
  },
  grid: {
    flexDirection: 'row' as const,
    flexWrap: 'wrap' as const,
    gap: 46,
    rowGap: 20,
  },
};
