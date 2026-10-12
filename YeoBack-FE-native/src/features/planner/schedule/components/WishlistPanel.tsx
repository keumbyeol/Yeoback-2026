
import { useEffect, useMemo, useState } from 'react';
import {
  Image,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';

import { Colors } from '@/constants/theme';
import {
  getMyWishlist,
  removeWish,
  type WishItem,
} from '@/api/wishlist';
import {
  HeartIcon,
  PinIcon,
} from '@/common/components/icon/SharedIcons';

type Props = {
  onClose: () => void;
  onAddToPlanner?: (wish: WishItem) => void | Promise<void>;
};

export function WishlistPanel({
  onClose,
  onAddToPlanner,
}: Props) {
  const [wishes, setWishes] = useState<WishItem[]>([]);
  const [keyword, setKeyword] = useState('');
  const [loading, setLoading] = useState(true);
  const [addingWishId, setAddingWishId] = useState<number | null>(null);

  // ===========================================================================
  // Load wishlist
  // ===========================================================================

  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        setLoading(true);

        const data = await getMyWishlist();

        if (cancelled) {
          return;
        }

        setWishes(Array.isArray(data) ? data : []);
      } catch (error) {
        console.error('찜 패널 목록 조회 실패:', error);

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

  // ===========================================================================
  // Search
  // ===========================================================================

  const visibleWishes = useMemo(() => {
    const q = keyword.trim().toLowerCase();

    if (q === '') {
      return wishes;
    }

    return wishes.filter((wish) => {
      const name = wish.placeName?.toLowerCase() ?? '';
      const address = wish.placeAddress?.toLowerCase() ?? '';

      return name.includes(q) || address.includes(q);
    });
  }, [wishes, keyword]);

  // ===========================================================================
  // Unlike
  // ===========================================================================

  const handleUnlike = async (wish: WishItem) => {
    const previous = wishes;

    setWishes((current) =>
      current.filter((item) => item.wishId !== wish.wishId),
    );

    try {
      await removeWish(wish.wishId);
    } catch (error) {
      console.error('찜 패널 삭제 실패:', error);
      setWishes(previous);
    }
  };

  // ===========================================================================
  // Add planner
  // ===========================================================================

  const handleAdd = async (wish: WishItem) => {
    if (!onAddToPlanner) {
      return;
    }

    try {
      setAddingWishId(wish.wishId);
      await onAddToPlanner(wish);
    } catch (error) {
      console.error('찜 패널 플래너 추가 실패:', error);
    } finally {
      setAddingWishId(null);
    }
  };

  // ===========================================================================
  // Category label
  // ===========================================================================

  const getCategoryLabel = (wish: WishItem) => {
    switch (wish.placeType) {
      case 'PLACE':
        return '관광지';
      case 'RESTAURANT':
        return '식당';
      case 'ACCOMMODATION':
        return '숙소';
      default:
        return '장소';
    }
  };

  // ===========================================================================
  // Render
  // ===========================================================================

  return (
    <View
      className="w-full max-w-[320px] shrink-0 self-stretch gap-3 rounded-[10px] border border-[#D8DDE8] p-3.5 shadow-sm"
      style={{ backgroundColor: 'rgba(255, 255, 255, 0.5)' }}
    >
      {/* Header */}
      <View className="flex-row items-center justify-between">
        <View className="flex-row items-center gap-[7px]">
          <View className="h-6 w-6 items-center justify-center">
            <HeartIcon size={18} color={Colors.primary} />
          </View>

          <Text className="font-pretendard-semibold text-[15px] text-text">
            찜 목록
          </Text>
        </View>

        <Pressable
          onPress={onClose}
          hitSlop={8}
          className="h-[26px] w-[26px] items-center justify-center rounded-full active:bg-[#F1F4F8]"
        >
          <Text className="font-pretendard text-[20px] leading-[21px] text-text-muted">
            ×
          </Text>
        </Pressable>
      </View>

      {/* Search */}
      <View className="flex-row items-center gap-1.5">
        <TextInput
          value={keyword}
          onChangeText={setKeyword}
          placeholder="찜한 장소를 검색해 보세요"
          placeholderTextColor={Colors.primaryMuted}
          className="h-[34px] min-w-0 flex-1 rounded-[7px] border border-[#B9CAE7] px-[9px] font-pretendard text-[11px] text-text"
          style={{ outlineStyle: 'none' } as any}
        />

        <View className="h-[34px] w-12 items-center justify-center rounded-[7px] bg-[#8FB0DE]">
          <Text className="font-pretendard-medium text-[11px] text-white">
            검색
          </Text>
        </View>
      </View>

      <Text className="font-pretendard text-[10px] text-text-muted">
        찜한 장소를 확인하고 플래너에 바로 추가해 보세요.
      </Text>

      {/* List */}
      <ScrollView
        className="min-h-0 flex-1"
        contentContainerClassName="pb-1"
        showsVerticalScrollIndicator
      >
        {loading ? (
          <Text className="py-6 text-center font-pretendard text-[12px] text-text-muted">
            불러오는 중...
          </Text>
        ) : visibleWishes.length === 0 ? (
          <Text className="py-6 text-center font-pretendard text-[12px] text-text-muted">
            {wishes.length === 0
              ? '아직 찜한 장소가 없어요.'
              : '검색 결과가 없어요.'}
          </Text>
        ) : (
          visibleWishes.map((wish) => {
            const isAdding = addingWishId === wish.wishId;

            return (
              <View
                key={wish.wishId}
                className="gap-[7px] border-b border-[#D9E2F0] py-2.5"
              >
                <View className="flex-row items-center gap-2.5">
                  <View className="min-w-0 flex-1 gap-[5px]">
                    <View className="flex-row items-center gap-[5px]">
                      <Text
                        className="min-w-0 flex-1 font-pretendard-medium text-[13px] text-text"
                        numberOfLines={1}
                      >
                        {wish.placeName}
                      </Text>

                      <Text className="shrink-0 font-pretendard text-[9px] text-text-muted">
                        {getCategoryLabel(wish)}
                      </Text>
                    </View>

                    <View className="flex-row items-center gap-[3px]">
                      <PinIcon size={11} color={Colors.primaryMuted} />

                      <Text
                        className="min-w-0 flex-1 font-pretendard text-[10px] text-text-muted"
                        numberOfLines={1}
                      >
                        {wish.placeAddress}
                      </Text>
                    </View>
                  </View>

                  {wish.imageUrl ? (
                    <Image
                      source={{ uri: wish.imageUrl }}
                      className="h-[42px] w-[58px] shrink-0 rounded"
                      resizeMode="cover"
                    />
                  ) : (
                    <View
                      className="h-[42px] w-[58px] shrink-0 rounded"
                      style={{ backgroundColor: Colors.placeholder }}
                    />
                  )}
                </View>

                <View className="flex-row items-center justify-between gap-2">
                  <Pressable
                    onPress={() => handleUnlike(wish)}
                    className="min-h-[26px] flex-row items-center gap-1 active:opacity-60"
                  >
                    <HeartIcon
                      size={14}
                      color={Colors.primary}
                      filled
                    />

                    <Text className="font-pretendard text-[10px] text-text-muted">
                      찜 해제
                    </Text>
                  </Pressable>

                  <Pressable
                    onPress={() => handleAdd(wish)}
                    disabled={isAdding}
                    className={`min-h-[26px] items-center justify-center rounded-md border border-[#B9CAE7] px-2 active:opacity-60 ${
                      isAdding ? 'opacity-50' : ''
                    }`}
                  >
                    <Text className="font-pretendard-medium text-[10px] text-text">
                      {isAdding ? '추가 중...' : '+ 플래너에 추가'}
                    </Text>
                  </Pressable>
                </View>
              </View>
            );
          })
        )}
      </ScrollView>
    </View>
  );
}
