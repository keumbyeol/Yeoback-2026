
import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import {
  Pressable,
  Text,
  TextInput,
  View,
} from 'react-native';

import { ModalCard } from '@/common/components/modal/ModalCard';
import {
  HeartIcon,
  PinIcon,
} from '@/common/components/icon/SharedIcons';
import { Colors } from '@/constants/theme';

const abs = (
  left: number,
  top: number,
  width?: number,
  height?: number,
) => ({
  position: 'absolute' as const,
  left,
  top,
  ...(width !== undefined ? { width } : {}),
  ...(height !== undefined ? { height } : {}),
});

const places = [
  {
    title: '센소지 사원',
    location: '도쿄도 다이토구',
    color: '#8C2A25',
  },
  {
    title: '도쿄 스카이트리',
    location: '도쿄도 스미다구',
    color: '#1C2B49',
  },
  {
    title: '신주쿠 공원',
    location: '도쿄도 신주쿠구',
    color: '#5B7A5B',
  },
  {
    title: '시부야 스카이',
    location: '도쿄도 시부야구',
    color: '#161616',
  },
  {
    title: '하라주쿠',
    location: '도쿄도 시부야구',
    color: '#3A6FA8',
  },
];

export default function PlannerLikeListScreen() {
  const router = useRouter();

  const [keyword, setKeyword] = useState('');
  const [selected, setSelected] = useState<Set<string>>(
    new Set(),
  );

  const visible = useMemo(() => {
    const q = keyword.trim();

    if (q === '') {
      return places;
    }

    return places.filter(
      p =>
        p.title.includes(q) ||
        p.location.includes(q),
    );
  }, [keyword]);

  const toggleSelected = (title: string) => {
    setSelected(prev => {
      const next = new Set(prev);

      if (next.has(title)) {
        next.delete(title);
      } else {
        next.add(title);
      }

      return next;
    });
  };

  return (
    <ModalCard
      width={503}
      height={646}
      onRequestClose={() => router.back()}
    >
      <View style={abs(32, 30, 26, 26)}>
        <HeartIcon
          size={24}
          color={Colors.primary}
        />
      </View>

      <Text
        className="font-pretendard-bold text-[24px]"
        style={[
          abs(66, 28, 200, 32),
          { color: Colors.primary },
        ]}
      >
        찜 목록
      </Text>

      <View
        className="justify-center rounded-[10px] border border-[#BBD1F5] bg-white px-4"
        style={abs(32, 76, 340, 46)}
      >
        <TextInput
          value={keyword}
          onChangeText={setKeyword}
          placeholder="찜한 장소를 검색해 보세요"
          placeholderTextColor={Colors.primaryMuted}
          className="w-full font-pretendard text-[14px]"
          style={{
            color: Colors.primary,
          }}
        />
      </View>

      <Pressable
        className="items-center justify-center rounded-[10px]"
        style={[
          abs(384, 76, 87, 46),
          { backgroundColor: Colors.primary },
        ]}
      >
        <Text className="font-pretendard-medium text-[15px] text-white">
          검색
        </Text>
      </Pressable>

      <Text
        className="font-pretendard text-[13px]"
        style={[
          abs(32, 134, 400, 20),
          { color: Colors.primaryMuted },
        ]}
      >
        드래그 &amp; 드롭으로 일정에 추가해 보세요.
      </Text>

      {visible.length === 0 ? (
        <Text
          className="font-pretendard text-[13px]"
          style={[
            abs(32, 176, 400, 22),
            { color: Colors.primaryMuted },
          ]}
        >
          표시할 장소가 없어요
        </Text>
      ) : (
        visible.map((place, i) => (
          <View key={place.title}>
            <Pressable
              onPress={() => toggleSelected(place.title)}
              className={
                selected.has(place.title)
                  ? 'rounded-lg bg-[#EAF2FF]'
                  : ''
              }
              style={abs(32, 166 + i * 90, 439, 90)}
            >
              <View className="h-full w-full flex-row items-center">
                <View className="min-w-0 flex-1 pr-3">
                  <Text
                    numberOfLines={1}
                    className="font-pretendard-semibold text-[17px]"
                    style={{
                      color: Colors.primary,
                    }}
                  >
                    {place.title}
                  </Text>

                  <View className="mt-1 flex-row items-center gap-1">
                    <PinIcon
                      size={11}
                      color="#7D8BB0"
                    />

                    <Text
                      numberOfLines={1}
                      className="min-w-0 flex-1 font-pretendard text-[12px]"
                      style={{
                        color: Colors.primaryMuted,
                      }}
                    >
                      {place.location}
                    </Text>
                  </View>
                </View>

                <View
                  className="h-[58px] w-[84px] shrink-0 rounded-[8px]"
                  style={{
                    backgroundColor: place.color,
                  }}
                />
              </View>
            </Pressable>

            {i < visible.length - 1 && (
              <View
                className="bg-[#E5E9EF]"
                style={abs(
                  32,
                  166 + (i + 1) * 90 - 1,
                  439,
                  1,
                )}
              />
            )}
          </View>
        ))
      )}
    </ModalCard>
  );
}
