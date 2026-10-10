import { useState } from 'react';
import { Pressable, ScrollView, Text, View, type ViewStyle } from 'react-native';

import { Colors, FontFamily } from '@/constants/theme';

import { ChevronRightIcon } from '@/common/components/icon/SharedIcons';

type Props = {
  items: string[];
  activeIndex?: number;
  onSelect?: (index: number) => void;
  style?: ViewStyle;
  height?: number;
};

/** Horizontal scrollable pill-tab row (category filters), reused across the
 * search screens. Selection is local UI state only — static mock. */
export function CategoryTabs({ items, activeIndex = 0, onSelect, style, height = 47 }: Props) {
  const [active, setActive] = useState(activeIndex);

  return (
    <View style={[{ flexDirection: 'row', alignItems: 'center', height }, style]}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ alignItems: 'center', gap: 14 }}
      >
        {items.map((label, i) => {
          const isActive = i === active;
          return (
            <Pressable
              key={label}
              onPress={() => {
                setActive(i);
                onSelect?.(i);
              }}
              style={{
                height,
                paddingHorizontal: 26,
                borderRadius: height / 2,
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: isActive ? '#EAF2FF' : Colors.white,
                borderWidth: isActive ? 0 : 1,
                borderColor: Colors.primaryMuted,
              }}
            >
              <Text
                style={{
                  fontFamily: isActive ? FontFamily.semiBold : FontFamily.regular,
                  fontSize: 18,
                  color: Colors.primary,
                }}
              >
                {label}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>
      <View style={{ marginLeft: 12 }}>
        <ChevronRightIcon size={16} color={Colors.primaryMuted} />
      </View>
    </View>
  );
}
