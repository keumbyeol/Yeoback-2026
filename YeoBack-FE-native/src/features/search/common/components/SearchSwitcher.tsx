
import { usePathname, useRouter } from 'expo-router';
import { Pressable, Text, View } from 'react-native';

const TABS = [
  { label: '관광지', path: '/search/attraction/attractions' },
  { label: '식당', path: '/search/restaurant/restaurant' },
  { label: '숙소', path: '/search/accommodation/accommodation' },
  { label: '교통', path: '/search/transport/transit' },
] as const;

export function SearchSwitcher() {
  const router = useRouter();
  const pathname = usePathname();

  return (
    <View className="self-start flex-row items-end gap-6 border-b border-border-light">
      {TABS.map((tab) => {
        const active = pathname === tab.path;

        return (
          <Pressable
            key={tab.path}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
            onPress={() => {
              if (!active) {
                router.replace(tab.path);
              }
            }}
            className={`min-h-[40px] items-center justify-center border-b-[3px] px-1 pb-2 pt-1 ${
              active ? 'border-dark' : 'border-transparent'
            }`}
          >
            <Text className="font-pretendard-medium text-[14px] text-text">
              {tab.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
