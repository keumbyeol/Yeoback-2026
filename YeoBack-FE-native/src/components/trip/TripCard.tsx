import type { ReactNode } from 'react';

import {
  Image,
  Pressable,
  Text,
  View,
  type ViewStyle,
} from 'react-native';

import {
  Colors,
  FontFamily,
} from '@/constants/theme';

type Props = {
  title: string;
  dateRange: string;
  description: string;

  imageUrl?: string | null;

  onPress?: () => void;
  onMenuPress?: () => void;

  menuContent?: ReactNode;

  style?: ViewStyle;
};

const CARD_WIDTH = 788;
const CARD_HEIGHT = 125;
const PHOTO_WIDTH = 285;

export function TripCard({
  title,
  dateRange,
  description,
  imageUrl,
  onPress,
  onMenuPress,
  menuContent,
  style,
}: Props) {
  const hasImage =
    Boolean(
      imageUrl &&
        imageUrl.trim(),
    );

  return (
    <Pressable
      onPress={onPress}
      style={[
        {
          width:
            CARD_WIDTH,

          height:
            CARD_HEIGHT,

          flexDirection:
            'row',

          borderWidth:
            1,

          borderColor:
            Colors.border,

          borderRadius:
            6,

          backgroundColor:
            Colors.white,

          overflow:
            'visible',

          position:
            'relative',

          zIndex:
            menuContent
              ? 20
              : 1,
        },

        style,
      ]}
    >
      {/* =====================================================
          대표 이미지
      ====================================================== */}

      <View
        style={{
          width:
            PHOTO_WIDTH,

          height:
            '100%',

          backgroundColor:
            Colors.placeholder,

          overflow:
            'hidden',

          borderTopLeftRadius:
            6,

          borderBottomLeftRadius:
            6,
        }}
      >
        {hasImage ? (
          <Image
            source={{
              uri:
                imageUrl as string,
            }}
            resizeMode="cover"
            style={{
              width:
                '100%',

              height:
                '100%',
            }}
          />
        ) : (
          <View
            style={{
              flex:
                1,

              alignItems:
                'center',

              justifyContent:
                'center',
            }}
          >
            <Text
              style={{
                fontFamily:
                  FontFamily.regular,

                fontSize:
                  14,

                color:
                  Colors.primaryMuted,
              }}
            >
              대표 사진 없음
            </Text>
          </View>
        )}
      </View>

      {/* =====================================================
          여행 정보
      ====================================================== */}

      <View
        style={{
          flex:
            1,

          paddingLeft:
            24,

          paddingTop:
            22,

          paddingRight:
            48,
        }}
      >
        <Text
          numberOfLines={1}
          style={{
            fontFamily:
              FontFamily.semiBold,

            fontSize:
              20,

            color:
              Colors.primary,
          }}
        >
          {title}
        </Text>

        <Text
          style={{
            fontFamily:
              FontFamily.regular,

            fontSize:
              15,

            color:
              Colors.textBody,

            marginTop:
              6,
          }}
        >
          {dateRange}
        </Text>

        {Boolean(
          description &&
            description.trim(),
        ) && (
          <Text
            numberOfLines={1}
            style={{
              fontFamily:
                FontFamily.regular,

              fontSize:
                15,

              color:
                Colors.textBody,

              marginTop:
                22,
            }}
          >
            {description}
          </Text>
        )}
      </View>

      {/* =====================================================
          메뉴 버튼
      ====================================================== */}

      <Pressable
        onPress={(event) => {
          event.stopPropagation?.();

          onMenuPress?.();
        }}
        hitSlop={10}
        style={{
          position:
            'absolute',

          right:
            14,

          top:
            16,

          width:
            32,

          height:
            32,

          alignItems:
            'center',

          justifyContent:
            'center',

          zIndex:
            100,
        }}
      >
        <Text
          style={{
            fontSize:
              22,

            lineHeight:
              22,

            color:
              Colors.primaryMuted,
          }}
        >
          ⋮
        </Text>
      </Pressable>

      {/* =====================================================
          메뉴 팝업
      ====================================================== */}

      {menuContent && (
        <Pressable
          onPress={(event) => {
            event.stopPropagation?.();
          }}
          style={{
            position:
              'absolute',

            right:
              14,

            top:
              48,

            minWidth:
              130,

            backgroundColor:
              Colors.white,

            borderRadius:
              8,

            borderWidth:
              1,

            borderColor:
              Colors.border,

            boxShadow:
              '0px 4px 14px rgba(0, 31, 97, 0.15)',

            zIndex:
              200,
          }}
        >
          {menuContent}
        </Pressable>
      )}
    </Pressable>
  );
}