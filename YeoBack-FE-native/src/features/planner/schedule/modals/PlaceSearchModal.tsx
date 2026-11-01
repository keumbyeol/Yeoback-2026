import { useEffect, useRef, useState } from 'react';
import {
  FlatList,
  Image,
  Pressable,
  Text,
  TextInput,
  View,
} from 'react-native';

import { Colors } from '@/constants/theme';
import {
  searchPlaces,
  type PlaceType,
  type SearchResult,
} from '@/api/search';

type Props = {
  onClose: () => void;
  onPick: (item: SearchResult) => void | Promise<void>;
};

const CATEGORIES: { key: PlaceType; label: string }[] = [
  { key: 'PLACE', label: '관광지' },
  { key: 'RESTAURANT', label: '식당' },
  { key: 'ACCOMMODATION', label: '숙소' },
];

const DEBOUNCE_MS = 400;

export function PlaceSearchModal({ onClose, onPick }: Props) {
  const [category, setCategory] = useState<PlaceType>('PLACE');
  const [keyword, setKeyword] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [addingKey, setAddingKey] = useState<string | null>(null);
  const addingRef = useRef(false);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);

    const timer = setTimeout(async () => {
      try {
        const data = await searchPlaces({
          type: category,
          keyword: keyword.trim() || undefined,
        });

        if (cancelled) return;

        // 검색 결과에 포함된 주소도 그대로 표시합니다.
        // 주소 키워드의 서버 측 검색 여부는 /api/search 구현에 따릅니다.
        setResults(Array.isArray(data) ? data : []);
      } catch (error) {
        console.error('장소 검색 실패:', error);
        if (!cancelled) setResults([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }, DEBOUNCE_MS);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [category, keyword]);

  const handlePick = async (item: SearchResult) => {
    if (addingRef.current) return;

    const itemKey = `${item.type}-${item.id}`;
    addingRef.current = true;
    setAddingKey(itemKey);

    try {
      await onPick(item);
    } catch (error) {
      console.error('장소 추가 실패:', error);
    } finally {
      addingRef.current = false;
      setAddingKey(null);
    }
  };

  const renderItem = ({ item }: { item: SearchResult }) => {
    const itemKey = `${item.type}-${item.id}`;
    const isAdding = addingKey === itemKey;

    return (
      <View className="flex-row items-center gap-[10px] border-b border-[#EEF1F6] py-2">
        {item.imageUrl ? (
          <Image
            source={{ uri: item.imageUrl }}
            className="h-11 w-11 shrink-0 rounded-[8px]"
            resizeMode="cover"
          />
        ) : (
          <View
            className="h-11 w-11 shrink-0 rounded-[8px]"
            style={{ backgroundColor: Colors.placeholder }}
          />
        )}

        <View className="min-w-0 flex-1">
          <Text
            numberOfLines={1}
            className="font-pretendard-medium text-[14px]"
            style={{ color: Colors.primary }}
          >
            {item.name}
          </Text>
          <Text
            numberOfLines={1}
            className="mt-[2px] font-pretendard-light text-[12px]"
            style={{ color: Colors.primaryMuted }}
          >
            {item.address}
          </Text>
        </View>

        <Pressable
          disabled={addingKey !== null}
          onPress={() => void handlePick(item)}
          className={`h-7 shrink-0 items-center justify-center rounded-[8px] border px-3 ${
            addingKey !== null ? 'opacity-50' : 'opacity-100'
          }`}
          style={{ borderColor: Colors.primary }}
        >
          <Text
            className="font-pretendard-medium text-[12px]"
            style={{ color: Colors.primary }}
          >
            {isAdding ? '추가 중...' : '추가'}
          </Text>
        </Pressable>
      </View>
    );
  };

  return (
    <>
      <Pressable
        className="absolute inset-0 z-[900] bg-[rgba(0,31,97,0.3)]"
        onPress={onClose}
      />

      <View
        pointerEvents="box-none"
        className="absolute inset-0 z-[901] items-center justify-center p-4"
      >
        <View
          className="h-[440px] max-h-full w-full max-w-[400px] rounded-[16px] bg-white p-5"
          style={{ boxShadow: '0px 12px 30px rgba(0, 31, 97, 0.25)' }}
        >
          <Text
            className="mb-[14px] font-pretendard-semibold text-[17px]"
            style={{ color: Colors.primary }}
          >
            장소 검색해서 추가
          </Text>

          <View className="mb-[10px] flex-row flex-wrap gap-2">
            {CATEGORIES.map((item) => {
              const active = category === item.key;
              return (
                <Pressable
                  key={item.key}
                  onPress={() => setCategory(item.key)}
                  className={`h-7 items-center justify-center rounded-[14px] border px-[14px] ${
                    active ? 'bg-[#EAF2FF]' : 'bg-transparent'
                  }`}
                  style={{
                    borderColor: active ? Colors.primary : Colors.primaryMuted,
                  }}
                >
                  <Text
                    className={`text-[13px] ${
                      active ? 'font-pretendard-semibold' : 'font-pretendard'
                    }`}
                    style={{
                      color: active ? Colors.primary : Colors.primaryMuted,
                    }}
                  >
                    {item.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <TextInput
            value={keyword}
            onChangeText={setKeyword}
            placeholder="장소 이름 또는 주소로 검색해 보세요"
            placeholderTextColor={Colors.primaryMuted}
            className="mb-[10px] h-9 rounded-[8px] border px-[10px] font-pretendard text-[14px]"
            style={{
              color: Colors.primary,
              borderColor: Colors.primaryMuted,
            }}
          />

          {loading ? (
            <View className="min-h-0 flex-1">
              <Text
                className="py-5 text-center font-pretendard text-[13px]"
                style={{ color: Colors.primaryMuted }}
              >
                불러오는 중...
              </Text>
            </View>
          ) : (
            <FlatList
              className="min-h-0 flex-1"
              data={results}
              keyExtractor={(item) => `${item.type}-${item.id}`}
              renderItem={renderItem}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator
              initialNumToRender={8}
              maxToRenderPerBatch={8}
              windowSize={5}
              removeClippedSubviews={false}
              ListEmptyComponent={
                <Text
                  className="py-5 text-center font-pretendard text-[13px]"
                  style={{ color: Colors.primaryMuted }}
                >
                  검색 결과가 없어요
                </Text>
              }
            />
          )}

          <Pressable
            onPress={onClose}
            className="mt-[10px] h-9 items-center justify-center rounded-[8px] bg-[#F0F2F6]"
          >
            <Text
              className="font-pretendard-medium text-[14px]"
              style={{ color: Colors.primary }}
            >
              닫기
            </Text>
          </Pressable>
        </View>
      </View>
    </>
  );
}
