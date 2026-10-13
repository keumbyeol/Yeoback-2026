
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
      className={`w-[270px] max-w-full overflow-hidden rounded-[7px] border border-[#E6EAF0] bg-white ${
        expanded
          ? 'p-3 pb-[14px]'
          : 'min-h-[52px] justify-center py-[10px] pl-[15px] pr-3'
      }`}
      style={style}
      accessibilityRole="button"
      accessibilityLabel={title || '장소명'}
    >
      {!expanded ? (
        <View className="min-w-0 flex-row items-center justify-between gap-3">
          <Text
            numberOfLines={1}
            className="min-w-0 flex-1 font-pretendard-semibold text-[14px]"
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
                className="min-h-[26px] items-center justify-center rounded-[5px] px-2 active:bg-[#F5F7FA]"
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

            <NoteCardExpandIcon size={25} />
          </View>
        </View>
      ) : (
        <View className="gap-[11px]">
          {imageUrl ? (
            <Image
              source={{ uri: imageUrl }}
              resizeMode="cover"
              className="aspect-[1.35] w-full rounded-[5px] bg-[#F6F8FA]"
            />
          ) : (
            <View className="aspect-[1.35] w-full items-center justify-center rounded-[5px] bg-[#F6F8FA]">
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

          <View className="gap-[5px] px-[1px]">
            <View className="min-w-0 flex-row items-center justify-between gap-3">
              <Text
                numberOfLines={1}
                className="min-w-0 flex-1 font-pretendard-semibold text-[14px]"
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
                    className="min-h-[26px] items-center justify-center rounded-[5px] px-2 active:bg-[#F5F7FA]"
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

                <NoteCardCollapseIcon size={25} />
              </View>
            </View>

            {!!location && (
              <Text
                numberOfLines={2}
                className="pr-[30px] font-pretendard text-[12px] leading-[18px]"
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
