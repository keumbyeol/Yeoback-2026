
import type { ReactNode } from 'react';

import {
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { Colors } from '@/constants/theme';

type Props = {
  icon: ReactNode;
  label: string;
  amount: string;
  sub: string;
  percent: number;
  style?: StyleProp<ViewStyle>;
};

export function CategoryCard({
  icon,
  label,
  amount,
  sub,
  percent,
  style,
}: Props) {
  const fillWidth = `${Math.min(100, Math.max(0, percent))}%` as `${number}%`;

  return (
    <View
      className="h-[277px] w-[176px] items-center rounded-[10px] border pt-[44px]"
      style={[
        {
          borderColor: 'rgba(0, 31, 97, 0.18)',
          backgroundColor: 'rgba(255, 255, 255, 0.55)',
        },
        style,
      ]}
    >
      <View className="mb-6">
        {icon}
      </View>

      <Text
        className="mb-4 font-pretendard-semibold text-[20px]"
        style={{ color: Colors.primary }}
      >
        {label}
      </Text>

      <Text
        className="mb-1 font-pretendard-bold text-[18px]"
        style={{ color: Colors.primary }}
      >
        {amount}
      </Text>

      <Text className="font-pretendard-regular text-[13px] text-[#9C9C9C]">
        {sub}
      </Text>

      <View className="absolute bottom-6 left-5 right-5 h-[9px] overflow-hidden rounded-[5px] bg-[#EDF3FF]">
        <View
          className="h-full items-center justify-center rounded-[5px]"
          style={{
            width: fillWidth,
            backgroundColor: Colors.primary,
          }}
        >
          <Text className="font-pretendard-regular text-[8px] text-white">
            {percent}%
          </Text>
        </View>
      </View>
    </View>
  );
}
