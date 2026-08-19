import type { ReactNode } from 'react';
import { Pressable, Text, View } from 'react-native';

import { Colors, FontFamily } from '@/constants/theme';

type Props = {
  left: number;
  top: number;
  title: string;
  dateRange: string;
  description: string;
  onPress?: () => void;
  onMenuPress?: () => void;
  /** 케밥 메뉴 눌렀을 때 카드 위에 띄울 내용(삭제 확인 등) — 넘기면 메뉴가 열린 것으로 간주 */
  menuContent?: ReactNode;
};

const CARD_WIDTH = 788;
const CARD_HEIGHT = 125;
const PHOTO_WIDTH = 285;

/**
 * Horizontal trip-record card used on the "여행 기록" (trip-list) screen:
 * photo left, title/date/description right, kebab menu top-right.
 */
export function TripCard({ left, top, title, dateRange, description, onPress, onMenuPress, menuContent }: Props) {
  return (
    <Pressable
      onPress={onPress}
      style={{
        position: 'absolute',
        left,
        top,
        width: CARD_WIDTH,
        height: CARD_HEIGHT,
        flexDirection: 'row',
        borderWidth: 1,
        borderColor: Colors.border,
        borderRadius: 6,
        backgroundColor: Colors.white,
        overflow: 'hidden',
      }}
    >
      <View style={{ width: PHOTO_WIDTH, height: '100%', backgroundColor: Colors.placeholder }} />

      <View style={{ flex: 1, paddingLeft: 24, paddingTop: 22, paddingRight: 40 }}>
        <Text style={{ fontFamily: FontFamily.semiBold, fontSize: 20, color: Colors.primary }}>{title}</Text>
        <Text style={{ fontFamily: FontFamily.regular, fontSize: 15, color: Colors.textBody, marginTop: 6 }}>
          {dateRange}
        </Text>
        <Text style={{ fontFamily: FontFamily.regular, fontSize: 15, color: Colors.textBody, marginTop: 22 }}>
          {description}
        </Text>
      </View>

      <Pressable
        onPress={(e) => {
          e.stopPropagation?.();
          onMenuPress?.();
        }}
        style={{ position: 'absolute', right: 16, top: 20 }}
      >
        <Text style={{ fontSize: 20, lineHeight: 20, color: Colors.primaryMuted }}>⋮</Text>
      </Pressable>

      {menuContent && (
        <View
          style={{
            position: 'absolute',
            right: 16,
            top: 44,
            backgroundColor: Colors.white,
            borderRadius: 8,
            borderWidth: 1,
            borderColor: Colors.border,
            boxShadow: '0px 4px 14px rgba(0, 31, 97, 0.15)',
            zIndex: 10,
          }}
        >
          {menuContent}
        </View>
      )}
    </Pressable>
  );
}
