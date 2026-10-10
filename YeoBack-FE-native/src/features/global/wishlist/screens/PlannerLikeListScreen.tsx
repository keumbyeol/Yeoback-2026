import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';

import { ModalCard } from '@/common/components/modal/ModalCard';
import { HeartIcon } from '@/common/components/icon/SharedIcons';
import { LikeListRow } from '@/features/planner/schedule/components/LikeListRow';
import { Colors, FontFamily } from '@/constants/theme';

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

/**
 * Like List modal used from within the planner flow — picking from liked
 * places to drag onto the itinerary. Modal, 503x646 (re:Like List, node
 * 217:513). Shares the same card chrome (size + header/search bar pattern)
 * as the Add Friends modal, distinct from the main /like page.
 */
export default function PlannerLikeListScreen() {
  const router = useRouter();

  const [keyword, setKeyword] = useState('');
  const [selected, setSelected] = useState<Set<string>>(new Set());

  const visible = useMemo(() => {
    const q = keyword.trim();

    if (q === '') {
      return places;
    }

    return places.filter(
      (p) =>
        p.title.includes(q) ||
        p.location.includes(q),
    );
  }, [keyword]);

  const toggleSelected = (title: string) => {
    setSelected((prev) => {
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

      <Text style={[abs(66, 28, 200, 32), styles.title]}>
        찜 목록
      </Text>

      <View style={[abs(32, 76, 340, 46), styles.inputBox]}>
        <TextInput
          value={keyword}
          onChangeText={setKeyword}
          placeholder="찜한 장소를 검색해 보세요"
          placeholderTextColor={Colors.primaryMuted}
          style={[
            styles.inputField,
            { outlineStyle: 'none' as any },
          ]}
        />
      </View>

      <Pressable
        style={[abs(384, 76, 87, 46), styles.searchButton]}
      >
        <Text style={styles.searchButtonLabel}>
          검색
        </Text>
      </Pressable>

      <Text style={[abs(32, 134, 400, 20), styles.hint]}>
        드래그 &amp; 드롭으로 일정에 추가해 보세요.
      </Text>

      {visible.length === 0 ? (
        <Text style={[abs(32, 176, 400, 22), styles.hint]}>
          표시할 장소가 없어요
        </Text>
      ) : (
        visible.map((place, i) => (
          <View key={place.title}>
            <Pressable
              onPress={() => toggleSelected(place.title)}
              style={[
                abs(32, 166 + i * 90, 439, 90),
                selected.has(place.title)
                  ? styles.rowSelected
                  : null,
              ]}
            >
              <LikeListRow
                title={place.title}
                location={place.location}
                placeholderColor={place.color}
                width={439}
                height={90}
              />
            </Pressable>

            {i < visible.length - 1 && (
              <View
                style={[
                  abs(
                    32,
                    166 + (i + 1) * 90 - 1,
                    439,
                    1,
                  ),
                  styles.rowDivider,
                ]}
              />
            )}
          </View>
        ))
      )}
    </ModalCard>
  );
}

const styles = {
  title: {
    fontFamily: FontFamily.bold,
    fontSize: 24,
    color: Colors.primary,
  },

  inputBox: {
    justifyContent: 'center' as const,
    paddingHorizontal: 16,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#BBD1F5',
    backgroundColor: Colors.white,
  },

  inputPlaceholder: {
    fontFamily: FontFamily.regular,
    fontSize: 14,
    color: Colors.primaryMuted,
  },

  inputField: {
    fontFamily: FontFamily.regular,
    fontSize: 14,
    color: Colors.primary,
    width: '100%' as const,
  },

  searchButton: {
    borderRadius: 10,
    backgroundColor: Colors.primary,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
  },

  searchButtonLabel: {
    fontFamily: FontFamily.medium,
    fontSize: 15,
    color: Colors.white,
  },

  hint: {
    fontFamily: FontFamily.regular,
    fontSize: 13,
    color: Colors.primaryMuted,
  },

  rowDivider: {
    backgroundColor: '#E5E9EF',
  },

  rowSelected: {
    backgroundColor: '#EAF2FF',
    borderRadius: 8,
  },
};