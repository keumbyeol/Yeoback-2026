import { Text, View } from 'react-native';

import { AppShell } from '@/common/components/layout/AppShell';

type Props = {
  title: string;
  activeRoute?: string;
  withShell?: boolean;
};

export function PlaceholderScreen({
  title,
  activeRoute,
  withShell = true,
}: Props) {
  const message = (
    <View className="flex-1 items-center justify-center">
      <Text className="text-center font-pretendard-regular text-[28px] text-primary">
        {title}
        {'\n'}(준비중)
      </Text>
    </View>
  );

  if (withShell) {
    return (
      <AppShell
        activeRoute={activeRoute}
        contentWidth={1343}
        contentHeight={954}
      >
        {message}
      </AppShell>
    );
  }

  return (
    <View className="flex-1 bg-white">
      {message}
    </View>
  );
}