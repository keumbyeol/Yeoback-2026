
import { useEffect, useState } from 'react';
import {
  Pressable,
  ScrollView,
  Text,
  View,
  type ViewStyle,
} from 'react-native';

import { ChevronRightIcon } from '@/common/components/icon/SharedIcons';

type Props = {
  items: string[];
  activeIndex?: number;
  onSelect?: (index: number) => void;
  style?: ViewStyle;
  height?: number;
};

export function CategoryTabs({
  items,
  activeIndex = 0,
  onSelect,
  style,
  height = 47,
}: Props) {
  const [active, setActive] = useState(activeIndex);

  useEffect(() => {
    setActive(activeIndex);
  }, [activeIndex]);

  return (
    <View
      className="w-full min-w-0 flex-row items-center"
      style={[{ height }, style]}
    >
      <ScrollView
        horizontal
        className="min-w-0 flex-1"
        showsHorizontalScrollIndicator={false}
        contentContainerClassName="items-center gap-[14px]"
      >
        {items.map((label, i) => {
          const isActive = i === active;

          return (
            <Pressable
              key={`${label}-${i}`}
              onPress={() => {
                setActive(i);
                onSelect?.(i);
              }}
              className={`shrink-0 items-center justify-center rounded-full px-[26px] ${
                isActive
                  ? 'bg-[#E7F1FF]'
                  : 'border border-[#D8E0EC] bg-white'
              }`}
              style={{ height }}
            >
              <Text
                className={`text-[18px] text-text ${
                  isActive
                    ? 'font-pretendard-semibold'
                    : 'font-pretendard-regular'
                }`}
              >
                {label}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      <View className="ml-3 shrink-0 items-center justify-center">
        <ChevronRightIcon size={16} color="#A0AEC0" />
      </View>
    </View>
  );
}
