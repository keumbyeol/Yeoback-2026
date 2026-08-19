import { useEffect, useState } from 'react';
import { Image, Pressable, ScrollView, Text, TextInput, View } from 'react-native';

import { Colors, FontFamily } from '@/constants/theme';
import { searchPlaces, type PlaceType, type SearchResult } from '@/lib/api/search';

type Props = {
  onClose: () => void;
  onPick: (item: SearchResult) => void;
};

const CATEGORIES: { key: PlaceType; label: string }[] = [
  { key: 'PLACE', label: '관광지' },
  { key: 'RESTAURANT', label: '식당' },
  { key: 'ACCOMMODATION', label: '숙소' },
];

const DEBOUNCE_MS = 400;

/** 관광지/식당/숙소 검색 화면과 같은 DB 데이터를 그대로 가져와서, 타임라인에 일정으로
 * 바로 추가할 수 있게 해주는 작은 모달. 직접 입력하는 폼과는 별개로, 실제 장소 데이터를
 * 골라 담고 싶을 때 씀. */
export function PlaceSearchModal({ onClose, onPick }: Props) {
  const [category, setCategory] = useState<PlaceType>('PLACE');
  const [keyword, setKeyword] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [addingId, setAddingId] = useState<number | null>(null);

  useEffect(() => {
    let cancelled = false;
    const timer = setTimeout(() => {
      (async () => {
        try {
          setLoading(true);
          const data = await searchPlaces({ category, keyword: keyword || undefined });
          if (!cancelled) setResults(data);
        } catch (e) {
          if (!cancelled) setResults([]);
        } finally {
          if (!cancelled) setLoading(false);
        }
      })();
    }, DEBOUNCE_MS);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [category, keyword]);

  const handlePick = async (item: SearchResult) => {
    setAddingId(item.id);
    try {
      await onPick(item);
    } finally {
      setAddingId(null);
    }
  };

  return (
    <>
      <Pressable style={styles.backdrop} onPress={onClose} />
      <View style={styles.panel}>
        <Text style={styles.title}>장소 검색해서 추가</Text>

        <View style={styles.tabs}>
          {CATEGORIES.map((c) => (
            <Pressable
              key={c.key}
              onPress={() => setCategory(c.key)}
              style={[styles.tab, category === c.key && styles.tabActive]}
            >
              <Text style={[styles.tabText, category === c.key && styles.tabTextActive]}>{c.label}</Text>
            </Pressable>
          ))}
        </View>

        <TextInput
          value={keyword}
          onChangeText={setKeyword}
          placeholder="장소 이름으로 검색해 보세요"
          placeholderTextColor={Colors.primaryMuted}
          style={styles.searchInput}
        />

        <ScrollView style={styles.list}>
          {loading ? (
            <Text style={styles.emptyText}>불러오는 중...</Text>
          ) : results.length === 0 ? (
            <Text style={styles.emptyText}>검색 결과가 없어요</Text>
          ) : (
            results.map((item) => (
              <View key={item.id} style={styles.row}>
                {item.imageUrl ? (
                  <Image source={{ uri: item.imageUrl }} style={styles.rowImage} resizeMode="cover" />
                ) : (
                  <View style={[styles.rowImage, { backgroundColor: Colors.placeholder }]} />
                )}
                <View style={{ flex: 1 }}>
                  <Text style={styles.rowTitle} numberOfLines={1}>
                    {item.name}
                  </Text>
                  <Text style={styles.rowAddress} numberOfLines={1}>
                    {item.address}
                  </Text>
                </View>
                <Pressable
                  style={styles.addButton}
                  onPress={() => handlePick(item)}
                  disabled={addingId === item.id}
                >
                  <Text style={styles.addButtonText}>{addingId === item.id ? '추가 중...' : '추가'}</Text>
                </Pressable>
              </View>
            ))
          )}
        </ScrollView>

        <Pressable style={styles.closeButton} onPress={onClose}>
          <Text style={styles.closeButtonText}>닫기</Text>
        </Pressable>
      </View>
    </>
  );
}

const styles = {
  backdrop: {
    position: 'absolute' as const,
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 31, 97, 0.3)',
    zIndex: 900,
  },
  panel: {
    position: 'absolute' as const,
    top: 160,
    left: 471,
    width: 400,
    height: 440,
    zIndex: 901,
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: 20,
    boxShadow: '0px 12px 30px rgba(0, 31, 97, 0.25)',
  },
  title: {
    fontFamily: FontFamily.semiBold,
    fontSize: 17,
    color: Colors.primary,
    marginBottom: 14,
  },
  tabs: {
    flexDirection: 'row' as const,
    gap: 8,
    marginBottom: 10,
  },
  tab: {
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Colors.primaryMuted,
    paddingHorizontal: 14,
    height: 28,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
  },
  tabActive: {
    backgroundColor: '#EAF2FF',
    borderColor: Colors.primary,
  },
  tabText: {
    fontFamily: FontFamily.regular,
    fontSize: 13,
    color: Colors.primaryMuted,
  },
  tabTextActive: {
    fontFamily: FontFamily.semiBold,
    color: Colors.primary,
  },
  searchInput: {
    fontFamily: FontFamily.regular,
    fontSize: 14,
    color: Colors.primary,
    borderWidth: 1,
    borderColor: Colors.primaryMuted,
    borderRadius: 8,
    height: 36,
    paddingHorizontal: 10,
    marginBottom: 10,
    outlineStyle: 'none' as any,
  },
  list: {
    flex: 1,
  },
  emptyText: {
    fontFamily: FontFamily.regular,
    fontSize: 13,
    color: Colors.primaryMuted,
    paddingVertical: 20,
    textAlign: 'center' as const,
  },
  row: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    gap: 10,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#EEF1F6',
  },
  rowImage: {
    width: 44,
    height: 44,
    borderRadius: 8,
  },
  rowTitle: {
    fontFamily: FontFamily.medium,
    fontSize: 14,
    color: Colors.primary,
  },
  rowAddress: {
    fontFamily: FontFamily.light,
    fontSize: 12,
    color: Colors.primaryMuted,
    marginTop: 2,
  },
  addButton: {
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Colors.primary,
    paddingHorizontal: 12,
    height: 28,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
  },
  addButtonText: {
    fontFamily: FontFamily.medium,
    fontSize: 12,
    color: Colors.primary,
  },
  closeButton: {
    marginTop: 10,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    height: 36,
    borderRadius: 8,
    backgroundColor: '#F0F2F6',
  },
  closeButtonText: {
    fontFamily: FontFamily.medium,
    fontSize: 14,
    color: Colors.primary,
  },
};
