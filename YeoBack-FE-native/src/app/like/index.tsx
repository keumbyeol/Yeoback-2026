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

const abs = (left: number, top: number, width?: number, height?: number) => ({
  position: 'absolute' as const,
  left,
  top,
  ...(width !== undefined ? { width } : {}),
  ...(height !== undefined ? { height } : {}),
});

const CATEGORIES = ['전체', '관광지', '숙소', '식당'];
const CATEGORY_LABEL: Record<WishItem['placeType'], string> = {
  PLACE: '관광지',
  RESTAURANT: '식당',
  ACCOMMODATION: '숙소',
};
const CARD_COLORS = ['#1C2B49', '#C97B3D', '#7C8B74', '#6FA8DC', '#8C2A25', '#5B7A5B'];

/**
 * Main 찜(liked places) page — full page frame, content pane is 1343x954
 * sitting to the right of the persistent Sidebar (313 wide) inside the
 * 1655x1050 app shell. Reconstructed pixel-by-pixel from the user-supplied
 * screenshot re_Like-Page.jpg (exact 1:1 px = pt match confirmed).
 */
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

        {!loading && visible.length === 0 ? (
          <Text style={[abs(164, 409, 400, 24), styles.subtitle]}>
            {wishes.length === 0 ? '아직 찜한 장소가 없어요' : '표시할 장소가 없어요'}
          </Text>
        ) : (
          visible.map((wish, i) => (
            <LikePlaceCard
              key={wish.wishId}
              category={CATEGORY_LABEL[wish.placeType]}
              title={wish.placeName}
              location={wish.placeAddress}
              placeholderColor={CARD_COLORS[i % CARD_COLORS.length]}
              onToggleLike={() => unlike(wish.wishId)}
              onAddToPlanner={() => addToPlanner(wish)}
              style={abs(154 + (i % 5) * 246, 409 + Math.floor(i / 5) * 237, 200, 217)}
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
