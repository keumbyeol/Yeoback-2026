
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';

import { LikePlaceCard } from '@/features/global/wishlist/components/LikePlaceCard';
import { AppShell } from '@/common/components/layout/AppShell';
import { SlidersIcon } from '@/common/components/icon/SharedIcons';
import { Colors, FontFamily } from '@/constants/theme';

import { addDetail, getPlanner } from '@/api/planner';
import { useActivePlannerId } from '@/features/planner/hooks/useActivePlanner';
import {
  getMyWishlist,
  removeWish,
  type WishItem,
} from '@/api/wishlist';

type LikeSort = 'default' | 'name' | 'popular';

const CARD_COLORS = [
  '#1C2B49',
  '#C97B3D',
  '#7C8B74',
  '#6FA8DC',
  '#8C2A25',
  '#5B7A5B',
];

export default function LikeScreen() {
  const router = useRouter();

  const params = useLocalSearchParams<{
    category?: string;
    region?: string;
    sort?: string;
  }>();

  const [plannerId] = useActivePlannerId();

  const category =
    params.category === 'PLACE' ||
    params.category === 'RESTAURANT' ||
    params.category === 'ACCOMMODATION'
      ? params.category
      : undefined;

  const region =
    typeof params.region === 'string' &&
    params.region.trim() !== ''
      ? params.region
      : undefined;

  const sort: LikeSort =
    params.sort === 'name' || params.sort === 'popular'
      ? params.sort
      : 'default';

  const [keyword, setKeyword] = useState('');
  const [wishes, setWishes] = useState<WishItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        setLoading(true);

        const data = await getMyWishlist();

        if (cancelled) return;

        setWishes(Array.isArray(data) ? data : []);
      } catch (error) {
        console.error('찜 목록 조회 실패:', error);

        if (!cancelled) {
          setWishes([]);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  const visible = useMemo(() => {
    const q = keyword.trim().toLowerCase();

    const filtered = wishes.filter(wish => {
      const matchesCategory =
        !category || wish.placeType === category;

      const matchesRegion =
        !region || wish.placeAddress?.startsWith(region);

      const name = wish.placeName?.toLowerCase() ?? '';
      const address = wish.placeAddress?.toLowerCase() ?? '';

      const matchesKeyword =
        q === '' ||
        name.includes(q) ||
        address.includes(q);

      return matchesCategory && matchesRegion && matchesKeyword;
    });

    if (sort === 'name') {
      return [...filtered].sort((a, b) =>
        (a.placeName ?? '').localeCompare(b.placeName ?? '', 'ko'),
      );
    }

    if (sort === 'popular') {
      return [...filtered].sort((a, b) => {
        if (b.likeCount !== a.likeCount) {
          return b.likeCount - a.likeCount;
        }

        return b.wishId - a.wishId;
      });
    }

    return [...filtered].sort((a, b) => b.wishId - a.wishId);
  }, [wishes, keyword, category, region, sort]);

  const handleFilterPress = () => {
    router.push({
      pathname: '/global/wishlist/filter',
      params: {
        category: category ?? '',
        region: region ?? '',
        sort,
      },
    });
  };

  const unlike = async (wishId: number) => {
    const previous = wishes;

    setWishes(current =>
      current.filter(wish => wish.wishId !== wishId),
    );

    try {
      await removeWish(wishId);
    } catch (error) {
      console.error('찜 삭제 실패:', error);
      setWishes(previous);
    }
  };

  const addToPlanner = async (wish: WishItem) => {
    if (!plannerId) {
      router.push('/global/trips');
      return;
    }

    try {
      const planner = await getPlanner(plannerId);

      const firstDayDetails = (planner.details ?? []).filter(
        detail => detail.dayNumber === 1,
      );

      const maxTravelOrder = firstDayDetails.reduce(
        (max, detail) =>
          Math.max(max, detail.travelOrder ?? 0),
        0,
      );

      await addDetail(plannerId, {
        placeType: wish.placeType,
        placeId: wish.placeId,
        dayNumber: 1,
        travelOrder: maxTravelOrder + 1,
      });
    } catch (error) {
      console.error('찜 장소 플래너 추가 실패:', error);
    }
  };

  return (
    <AppShell
      activeRoute="/global/wishlist"
      mode="global"
      flexContent
    >
      <ScrollView
        className="flex-1"
        contentContainerStyle={{
          padding: 32,
          paddingBottom: 60,
          gap: 24,
        }}
        keyboardShouldPersistTaps="handled"
      >
        <View className="flex-row items-start justify-between gap-5">
          <View>
            <Text
              className="font-nanum text-[34px]"
              style={{ color: Colors.primary }}
            >
              찜
            </Text>

            <Text
              className="mt-[6px] font-pretendard-regular text-[20px]"
              style={{ color: Colors.primary }}
            >
              마음에 드는 장소를 저장해 보세요
            </Text>
          </View>

          <View className="flex-row items-center gap-[14px]">
            <View
              className="h-[59px] w-[440px] flex-row items-center rounded-[16px] border bg-white pl-[22px] pr-[14px]"
              style={{ borderColor: Colors.border }}
            >
              <TextInput
                value={keyword}
                onChangeText={setKeyword}
                placeholder="찜한 장소를 검색해 보세요"
                placeholderTextColor={Colors.primaryMuted}
                style={{
  flex: 1,
  fontFamily: FontFamily.regular,
  fontSize: 16,
  color: Colors.primary,
}}
              />

              <Pressable
                className="h-[34px] w-[34px] items-center justify-center"
                onPress={handleFilterPress}
                hitSlop={8}
              >
                <SlidersIcon
                  size={30}
                  color={Colors.primary}
                />
              </Pressable>
            </View>
          </View>
        </View>

        {(category || region || sort !== 'default') && (
          <View className="flex-row flex-wrap gap-2">
            {category === 'PLACE' && (
              <View className="min-h-[28px] items-center justify-center rounded-full bg-[#EAF2FF] px-[11px]">
                <Text
                  className="font-pretendard-medium text-[12px]"
                  style={{ color: Colors.primary }}
                >
                  관광지
                </Text>
              </View>
            )}

            {category === 'RESTAURANT' && (
              <View className="min-h-[28px] items-center justify-center rounded-full bg-[#EAF2FF] px-[11px]">
                <Text
                  className="font-pretendard-medium text-[12px]"
                  style={{ color: Colors.primary }}
                >
                  식당
                </Text>
              </View>
            )}

            {category === 'ACCOMMODATION' && (
              <View className="min-h-[28px] items-center justify-center rounded-full bg-[#EAF2FF] px-[11px]">
                <Text
                  className="font-pretendard-medium text-[12px]"
                  style={{ color: Colors.primary }}
                >
                  숙소
                </Text>
              </View>
            )}

            {region && (
              <View className="min-h-[28px] items-center justify-center rounded-full bg-[#EAF2FF] px-[11px]">
                <Text
                  className="font-pretendard-medium text-[12px]"
                  style={{ color: Colors.primary }}
                >
                  {region}
                </Text>
              </View>
            )}

            {sort === 'name' && (
              <View className="min-h-[28px] items-center justify-center rounded-full bg-[#EAF2FF] px-[11px]">
                <Text
                  className="font-pretendard-medium text-[12px]"
                  style={{ color: Colors.primary }}
                >
                  이름순
                </Text>
              </View>
            )}

            {sort === 'popular' && (
              <View className="min-h-[28px] items-center justify-center rounded-full bg-[#EAF2FF] px-[11px]">
                <Text
                  className="font-pretendard-medium text-[12px]"
                  style={{ color: Colors.primary }}
                >
                  인기순
                </Text>
              </View>
            )}
          </View>
        )}

        {loading ? (
          <Text
            className="font-pretendard-regular text-[17px]"
            style={{ color: Colors.primaryMuted }}
          >
            불러오는 중...
          </Text>
        ) : visible.length === 0 ? (
          <Text
            className="font-pretendard-regular text-[17px]"
            style={{ color: Colors.primaryMuted }}
          >
            {wishes.length === 0
              ? '아직 찜한 장소가 없어요'
              : '표시할 장소가 없어요'}
          </Text>
        ) : (
          <View className="flex-row flex-wrap gap-x-[46px] gap-y-5">
            {visible.map((wish, index) => (
              <LikePlaceCard
                key={wish.wishId}
                category={
                  wish.placeType === 'PLACE'
                    ? '관광지'
                    : wish.placeType === 'RESTAURANT'
                      ? '식당'
                      : '숙소'
                }
                title={wish.placeName}
                location={wish.placeAddress}
                imageUrl={wish.imageUrl}
                placeholderColor={
                  CARD_COLORS[index % CARD_COLORS.length]
                }
                liked={true}
                onToggleLike={() => unlike(wish.wishId)}
                onAddToPlanner={() => addToPlanner(wish)}
              />
            ))}
          </View>
        )}
      </ScrollView>
    </AppShell>
  );
}
