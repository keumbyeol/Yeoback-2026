import { usePathname, useRouter } from 'expo-router';
import { Pressable, Text, View } from 'react-native';

const TABS = [
  { label: '타임라인', path: '/planner/schedule/timeline' },
  { label: '노트', path: '/planner/schedule/note' },
  { label: '데이터', path: '/planner/schedule/data' },
] as const;

export function ScheduleSwitcher() {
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
              if (!active) router.replace(tab.path);
            }}
            className={`min-h-[40px] items-center justify-center border-b-[3px] px-1 pb-2 pt-1 ${
              active ? 'border-dark' : 'border-transparent'
            }`}
          >
            <Text
              className={`font-pretendard-medium text-[14px] ${
                active ? 'text-text' : 'text-text'
              }`}
            >
              {tab.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
