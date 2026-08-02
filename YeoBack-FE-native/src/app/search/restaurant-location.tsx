import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { Text, TextInput, View } from 'react-native';

import { LocationResultRow } from '@/components/search/LocationResultRow';
import { ModalCard } from '@/components/common/ModalCard';
import { ModalCloseButton } from '@/components/search/ModalCloseButton';
import { SearchIcon } from '@/components/search/icons';
import { Colors, FontFamily } from '@/constants/theme';

const abs = (left: number, top: number, width?: number, height?: number) => ({
  position: 'absolute' as const,
  left,
  top,
  ...(width !== undefined ? { width } : {}),
  ...(height !== undefined ? { height } : {}),
});

const locations = ['시부야구', '신주쿠구'];

export default function RestaurantLocationScreen() {
  const router = useRouter();
  const [keyword, setKeyword] = useState('');
  const [selected, setSelected] = useState<string | null>(null);

  const visible = useMemo(() => {
    const q = keyword.trim();
    return q === '' ? locations : locations.filter((l) => l.includes(q));
  }, [keyword]);

  return (
    <ModalCard width={495} height={257} onRequestClose={() => router.back()}>
      <ModalCloseButton onPress={() => router.back()} style={abs(463, 12)} />

      <View
        style={[
          abs(24, 24, 447, 48),
          {
            borderWidth: 1,
            borderColor: '#D8E0EC',
            borderRadius: 10,
            flexDirection: 'row',
            alignItems: 'center',
            paddingHorizontal: 16,
            gap: 10,
          },
        ]}
      >
        <SearchIcon size={17} color={Colors.primaryMuted} />
        <TextInput
          value={keyword}
          onChangeText={setKeyword}
          placeholder="위치 검색"
          placeholderTextColor={Colors.primaryMuted}
          style={styles.searchInput}
        />
      </View>

      <View style={[abs(24, 88, 447, 1), { backgroundColor: '#E5E9EF' }]} />

      {visible.length === 0 ? (
        <Text style={[abs(24, 112, 300, 26), styles.placeholder]}>검색 결과가 없어요</Text>
      ) : (
        visible.map((label, i) => (
          <LocationResultRow
            key={label}
            index={i + 1}
            label={label}
            selected={selected === label}
            onPress={() => setSelected(label)}
            style={abs(24, 112 + i * 48, 300, 26)}
          />
        ))
      )}
      <View style={[abs(24, 148, 447, 1), { backgroundColor: '#E5E9EF' }]} />

      <View style={[abs(479, 100, 6, 90), { backgroundColor: '#C7D6EA', borderRadius: 3 }]} />
    </ModalCard>
  );
}

const styles = {
  placeholder: { fontFamily: FontFamily.regular, fontSize: 15, color: Colors.primaryMuted },
  searchInput: {
    flex: 1,
    fontFamily: FontFamily.regular,
    fontSize: 15,
    color: Colors.primary,
    padding: 0,
    outlineStyle: 'none' as any,
  },
};
