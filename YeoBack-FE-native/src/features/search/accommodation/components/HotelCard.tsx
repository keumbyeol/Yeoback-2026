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

import {
  ChevronRightIcon,
  HeartIcon,
  PinIcon,
} from '@/common/components/icon/SharedIcons';


type Props = {
  width: number;
  height: number;

  title: string;
  location: string;

  placeholderColor?: string;
  imageUrl?: string;

  style?: ViewStyle;

  liked?: boolean;
  onToggleLike?: () => void;

  onNaverMapPress?: () => void;

  onPress?: () => void;
};


export function HotelCard({
  width,
  height,

  title,
  location,

  placeholderColor =
    '#9FB2CC',

  imageUrl,

  style,

  liked,
  onToggleLike,

  onNaverMapPress,

  onPress,
}: Props) {

  return (
    <View
      style={[
        {
          width,
          height,

          flexDirection:
            'row',

          backgroundColor:
            Colors.white,

          borderRadius:
            10,

          overflow:
            'hidden',

          boxShadow:
            '0px 2px 12px rgba(0, 31, 97, 0.08)',
        },

        style,
      ]}
    >

      {/* =============================================================== */}
      {/* 이미지 */}
      {/* =============================================================== */}

      <View
        style={{
          width:
            228,

          height:
            '100%',

          position:
            'relative',
        }}
      >
        {imageUrl ? (

          <Image
            source={{
              uri:
                imageUrl,
            }}

            style={{
              width:
                '100%',

              height:
                '100%',
            }}

            resizeMode="cover"
          />

        ) : (

          <View
            style={{
              width:
                '100%',

              height:
                '100%',

              backgroundColor:
                placeholderColor,
            }}
          />
        )}


        {/* ============================================================= */}
        {/* 찜 */}
        {/* ============================================================= */}

        <Pressable
          onPress={(
            event,
          ) => {

            event.stopPropagation?.();


            onToggleLike?.();
          }}

          hitSlop={
            8
          }

          style={({
            pressed,
          }) => [
            {
              position:
                'absolute',

              left:
                10,

              top:
                10,

              width:
                30,

              height:
                30,

              borderRadius:
                15,

              backgroundColor:
                'rgba(255, 255, 255, 0.94)',

              alignItems:
                'center',

              justifyContent:
                'center',

              zIndex:
                20,

              elevation:
                20,
            },

            pressed && {
              backgroundColor:
                '#EAF2FF',

              transform: [
                {
                  scale:
                    0.96,
                },
              ],
            },
          ]}
        >
          <HeartIcon
            size={
              15
            }

            color={
              Colors.primary
            }

            filled={
              liked
            }
          />
        </Pressable>
      </View>


      {/* =============================================================== */}
      {/* 숙소 정보 */}
      {/* =============================================================== */}

      <View
        style={{
          flex:
            1,

          paddingHorizontal:
            22,

          paddingVertical:
            18,

          justifyContent:
            'center',
        }}
      >

        <Text
          style={{
            fontFamily:
              FontFamily.semiBold,

            fontSize:
              19,

            color:
              Colors.primary,
          }}

          numberOfLines={
            1
          }
        >
          {title}
        </Text>


        <View
          style={{
            flexDirection:
              'row',

            alignItems:
              'flex-start',

            gap:
              6,

            marginTop:
              10,
          }}
        >
          <PinIcon
            size={
              14
            }

            color={
              Colors.primaryMuted
            }
          />


          <Text
            style={{
              flex:
                1,

              fontFamily:
                FontFamily.regular,

              fontSize:
                13,

              lineHeight:
                19,

              color:
                '#707070',
            }}

            numberOfLines={
              2
            }
          >
            {location}
          </Text>
        </View>


        {/* ============================================================= */}
        {/* 네이버 지도 */}
        {/* ============================================================= */}

        <Pressable
          onPress={(
            event,
          ) => {

            event.stopPropagation?.();


            onNaverMapPress?.();
          }}

          style={({
            pressed,
          }) => [
            {
              alignSelf:
                'flex-start',

              flexDirection:
                'row',

              alignItems:
                'center',

              justifyContent:
                'center',

              gap:
                5,

              marginTop:
                16,

              height:
                32,

              paddingHorizontal:
                12,

              borderRadius:
                8,

              borderWidth:
                1,

              borderColor:
                '#CAD5E5',

              backgroundColor:
                Colors.white,
            },

            pressed && {
              backgroundColor:
                '#EAF2FF',

              borderColor:
                Colors.primary,
            },
          ]}
        >
          <PinIcon
            size={
              13
            }

            color={
              Colors.primary
            }
          />


          <Text
            style={{
              fontFamily:
                FontFamily.medium,

              fontSize:
                12,

              color:
                Colors.primary,
            }}
          >
            네이버 지도에서 보기
          </Text>
        </Pressable>

      </View>


      {/* =============================================================== */}
      {/* 구분선 */}
      {/* =============================================================== */}

      <View
        style={{
          width:
            1,

          height:
            '68%',

          backgroundColor:
            Colors.primaryMuted,

          opacity:
            0.35,

          alignSelf:
            'center',
        }}
      />


      {/* =============================================================== */}
      {/* 플래너 추가 */}
      {/* =============================================================== */}

      <Pressable
        onPress={(
          event,
        ) => {

          event.stopPropagation?.();


          onPress?.();
        }}

        style={({
          pressed,
        }) => [
          {
            width:
              92,

            alignItems:
              'center',

            justifyContent:
              'center',

            gap:
              4,
          },

          pressed && {
            backgroundColor:
              '#F5F8FC',
          },
        ]}
      >

        <Text
          style={{
            fontFamily:
              FontFamily.regular,

            fontSize:
              13,

            lineHeight:
              18,

            color:
              Colors.primary,

            textAlign:
              'center',
          }}
        >
          플래너{'\n'}추가
        </Text>


        <ChevronRightIcon
          size={
            14
          }

          color={
            Colors.primary
          }
        />

      </Pressable>

    </View>
  );
}