
import type { ReactNode } from 'react';

import {
  Text,
  View,
} from 'react-native';
import { Colors } from '@/constants/theme';

type Props = {
  left: number;
  top: number;
  width: number;
  height: number;
  title: string;
  subtitle: string;
  children?: ReactNode;
};

export function SettingsCard({
  left,
  top,
  width,
  height,
  title,
  subtitle,
  children,
}: Props) {
  return (
    <View
      className="absolute rounded-[12px] border pl-[58px] pt-[30px]"
      style={{
        left,
        top,
        width,
        height,
        borderColor: 'rgba(0, 31, 97, 0.2)',
        backgroundColor: 'rgba(255, 255, 255, 0.55)',
      }}
    >
      <Text
        className="font-pretendard-semibold text-[18px]"
        style={{ color: Colors.primary }}
      >
        {title}
      </Text>

      <Text
        className="mt-2 font-pretendard-regular text-[14px]"
        style={{ color: Colors.textBody }}
      >
        {subtitle}
      </Text>

      {children}
    </View>
  );
}
