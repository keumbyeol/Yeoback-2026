import {
  Image,
  Pressable,
  Text,
  View,
  type ViewStyle,
} from 'react-native';

import {
  useEffect,
  useState,
} from 'react';

import {
  Colors,
  FontFamily,
} from '@/constants/theme';

import {
  HeartIcon,
  PinIcon,
} from '@/common/components/icon/SharedIcons';


type Props = {
  category: string;

  title: string;

  location: string;

  imageUrl?:
    string | null;

  placeholderColor?:
    string;

  width?:
    number;

  height?:
    number;

  imageHeight?:
    number;

  style?:
    ViewStyle;

  liked?:
    boolean;

  onToggleLike?:
    () => void;

  onAddToPlanner?:
    () => void;
};


export function LikePlaceCard({
  category,
  title,
  location,

  imageUrl,

  placeholderColor =
    '#9FB2CC',

  width =
    200,

  height =
    217,

  imageHeight =
    142,

  style,

  liked =
    true,

  onToggleLike,
  onAddToPlanner,
}: Props) {

  const [
    imageError,
    setImageError,
  ] =
    useState(
      false,
    );


  /*
   * 카드가 다른 장소로 재사용됐을 때
   * 이전 이미지 에러 상태가 남지 않도록 초기화
   */
  useEffect(() => {

    setImageError(
      false,
    );

  }, [
    imageUrl,
  ]);


  const normalizedImageUrl =
    imageUrl?.trim() ??
    '';


  const hasImage =
    normalizedImageUrl !==
      '' &&
    !imageError;


  return (
    <View
      style={[
        {
          width,
          height,

          borderRadius:
            12,

          backgroundColor:
            Colors.white,

          overflow:
            'hidden',

          boxShadow:
            '0px 4px 14px rgba(0, 31, 97, 0.12)',
        },

        style,
      ]}
    >

      {/* ============================================================= */}
      {/* Image */}
      {/* ============================================================= */}

      {hasImage ? (

        <Image
          source={{
            uri:
              normalizedImageUrl,
          }}

          style={{
            width:
              '100%',

            height:
              imageHeight,

            backgroundColor:
              placeholderColor,
          }}

          resizeMode="cover"

          onError={(
            event,
          ) => {

            console.error(
              '찜 카드 이미지 로드 실패:',
              normalizedImageUrl,
              event.nativeEvent,
            );


            setImageError(
              true,
            );
          }}
        />

      ) : (

        <View
          style={{
            width:
              '100%',

            height:
              imageHeight,

            backgroundColor:
              placeholderColor,
          }}
        />

      )}


      {/* ============================================================= */}
      {/* Category */}
      {/* ============================================================= */}

      <View
        style={{
          position:
            'absolute',

          left:
            8,

          top:
            17,

          paddingHorizontal:
            10,

          paddingVertical:
            4,

          borderRadius:
            6,

          backgroundColor:
            'rgba(0, 31, 97, 0.7)',

          zIndex:
            5,
        }}
      >

        <Text
          style={{
            fontFamily:
              FontFamily.medium,

            fontSize:
              13,

            color:
              Colors.white,
          }}
        >
          {category}
        </Text>

      </View>


      {/* ============================================================= */}
      {/* Heart */}
      {/* ============================================================= */}

      <Pressable
        onPress={(
          event,
        ) => {

          event.stopPropagation?.();


          onToggleLike?.();
        }}

        hitSlop={
          6
        }

        style={{
          position:
            'absolute',

          right:
            8,

          top:
            10,

          width:
            28,

          height:
            28,

          borderRadius:
            14,

          backgroundColor:
            'rgba(255, 255, 255, 0.9)',

          alignItems:
            'center',

          justifyContent:
            'center',

          zIndex:
            10,

          elevation:
            10,
        }}
      >

        <HeartIcon
          size={
            14
          }

          color={
            Colors.primary
          }

          filled={
            liked
          }
        />

      </Pressable>


      {/* ============================================================= */}
      {/* Title */}
      {/* ============================================================= */}

      <Text
        numberOfLines={
          1
        }

        style={{
          position:
            'absolute',

          left:
            12,

          top:
            148,

          right:
            12,

          fontFamily:
            FontFamily.semiBold,

          fontSize:
            18,

          color:
            Colors.textBody,
        }}
      >
        {title}
      </Text>


      {/* ============================================================= */}
      {/* Address */}
      {/* ============================================================= */}

      <View
        style={{
          position:
            'absolute',

          left:
            12,

          top:
            174,

          right:
            12,

          flexDirection:
            'row',

          alignItems:
            'center',

          gap:
            4,
        }}
      >

        <PinIcon
          size={
            11
          }

          color="#7D8BB0"
        />


        <Text
          numberOfLines={
            1
          }

          style={{
            flex:
              1,

            fontFamily:
              FontFamily.regular,

            fontSize:
              13,

            color:
              Colors.primaryMuted,
          }}
        >
          {location}
        </Text>

      </View>


      {/* ============================================================= */}
      {/* Add planner */}
      {/* ============================================================= */}

      <Pressable
        style={{
          position:
            'absolute',

          left:
            12,

          top:
            195,
        }}

        onPress={(
          event,
        ) => {

          event.stopPropagation?.();


          onAddToPlanner?.();
        }}
      >

        <Text
          style={{
            fontFamily:
              FontFamily.regular,

            fontSize:
              13,

            color:
              Colors.primaryMuted,
          }}
        >
          + 플래너에 추가
        </Text>

      </Pressable>

    </View>
  );
}