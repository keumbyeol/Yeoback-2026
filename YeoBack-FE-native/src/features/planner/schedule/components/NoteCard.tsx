
import React, { useState } from 'react';
import {
  Image,
  Pressable,
  Text,
  View,
  type ViewStyle,
} from 'react-native';

import {
  NoteCardCollapseIcon,
  NoteCardExpandIcon,
} from '@/features/planner/tool/components/icons';

import { Colors } from '@/constants/theme';

type Props = {
  imageUrl?: string | null;
  title?: string | null;
  location?: string | null;
  style?: ViewStyle;
  defaultExpanded?: boolean;
  onHide?: () => void;
};

export function NoteCard({
  imageUrl,
  title,
  location,
  style,
  defaultExpanded = false,
  onHide,
}: Props) {
  const [expanded, setExpanded] = useState(defaultExpanded);

  return (
    <Pressable
      onPress={() => setExpanded(prev => !prev)}
      className={`w-[270px] max-w-full overflow-hidden rounded-[14px] border border-[#E2E7EE] bg-white shadow-sm active:opacity-95 ${
        expanded
          ? 'p-3 pb-[15px]'
          : 'min-h-[56px] justify-center py-[10px] pl-[18px] pr-3'
      }`}
      style={style}
    >
      {!expanded ? (
        <View className="min-w-0 flex-row items-center justify-between gap-3">
          <Text
            numberOfLines={1}
            className="min-w-0 flex-1 font-pretendard-semibold text-[15px]"
            style={{
              color: Colors.primary,
            }}
          >
            {title || '장소명'}
          </Text>

          <View className="shrink-0 flex-row items-center gap-[6px]">
            {!!onHide && (
              <Pressable
                onPress={event => {
                  event.stopPropagation();
                  onHide();
                }}
                hitSlop={6}
                className="min-h-[26px] items-center justify-center rounded-[7px] px-2 active:bg-[#F1F4F8]"
              >
                <Text
                  className="font-pretendard text-[10px]"
                  style={{
                    color: Colors.primaryMuted,
                  }}
                >
                  숨기기
                </Text>
              </Pressable>
            )}

            <NoteCardExpandIcon size={30} />
          </View>
        </View>
      ) : (
        <View className="gap-3">
          {imageUrl ? (
            <Image
              source={{ uri: imageUrl }}
              resizeMode="cover"
              className="aspect-[1.35] w-full rounded-[10px] bg-[#F3F5F7]"
            />
          ) : (
            <View className="aspect-[1.35] w-full items-center justify-center rounded-[10px] bg-[#F3F5F7]">
              <Text
                className="font-pretendard text-[11px]"
                style={{
                  color: Colors.primaryMuted,
                }}
              >
                No image
              </Text>
            </View>
          )}

          <View className="gap-[5px] px-[2px]">
            <View className="min-w-0 flex-row items-center justify-between gap-3">
              <Text
                numberOfLines={1}
                className="min-w-0 flex-1 font-pretendard-semibold text-[15px]"
                style={{
                  color: Colors.primary,
                }}
              >
                {title || '장소명'}
              </Text>

              <View className="shrink-0 flex-row items-center gap-[6px]">
                {!!onHide && (
                  <Pressable
                    onPress={event => {
                      event.stopPropagation();
                      onHide();
                    }}
                    hitSlop={6}
                    className="min-h-[26px] items-center justify-center rounded-[7px] px-2 active:bg-[#F1F4F8]"
                  >
                    <Text
                      className="font-pretendard text-[10px]"
                      style={{
                        color: Colors.primaryMuted,
                      }}
                    >
                      숨기기
                    </Text>
                  </Pressable>
                )}

                <NoteCardCollapseIcon size={30} />
              </View>
            </View>

            {!!location && (
              <Text
                numberOfLines={2}
                className="pr-[34px] font-pretendard text-[12px] leading-[18px]"
                style={{
                  color: Colors.primaryMuted,
                }}
              >
                {location}
              </Text>
            )}
          </View>
        </View>
      )}
    </Pressable>
  );
}

export default NoteCard;
