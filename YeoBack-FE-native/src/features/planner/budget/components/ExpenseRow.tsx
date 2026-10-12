
import type { ReactNode } from 'react';
import { Text, View } from 'react-native';

import { Colors } from '@/constants/theme';

type Props = {
  icon: ReactNode;
  title: string;
  category: string;
  amount: string;
  date: string;
  showDivider?: boolean;
};

export function ExpenseRow({
  icon,
  title,
  category,
  amount,
  date,
  showDivider = true,
}: Props) {
  return (
    <View
      className={`h-[100px] flex-row items-center px-[50px] ${
        showDivider
          ? 'border-b border-b-[rgba(0,31,97,0.15)]'
          : ''
      }`}
    >
      <View className="mr-6 h-11 w-11 items-center justify-center">
        {icon}
      </View>

      <View className="flex-1">
        <Text
          className="mb-[6px] font-pretendard-semibold text-[18px]"
          style={{ color: Colors.primary }}
        >
          {title}
        </Text>

        <Text className="font-pretendard-regular text-[14px] text-[#9C9C9C]">
          {category}
        </Text>
      </View>

      <View className="items-end">
        <Text
          className="mb-[6px] font-pretendard-semibold text-[18px]"
          style={{ color: Colors.primary }}
        >
          {amount}
        </Text>

        <Text className="font-pretendard-regular text-[14px] text-[#9C9C9C]">
          {date}
        </Text>
      </View>
    </View>
  );
}
