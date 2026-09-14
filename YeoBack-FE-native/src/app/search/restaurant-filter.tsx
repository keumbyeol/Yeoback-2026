import {
  useLocalSearchParams,
  useRouter,
} from 'expo-router';

import {
  useState,
} from 'react';

import {
  Pressable,
  Text,
  View,
} from 'react-native';

import { AuthButton } from '@/components/common/AuthButton';
import { ModalCard } from '@/components/common/ModalCard';

import {
  RefreshIcon,
} from '@/components/common/SharedIcons';

import { ModalCloseButton } from '@/components/search/ModalCloseButton';
import { FireIcon } from '@/components/search/icons';

import {
  Colors,
  FontFamily,
} from '@/constants/theme';

import type {
  SearchSort,
} from '@/api/search';


type IconComponent = (
  props: {
    size?: number;
    color?: string;
  },
) =>
  React.ReactElement;


const abs = (
  left:
    number,

  top:
    number,

  width?:
    number,

  height?:
    number,
) => ({
  position:
    'absolute' as const,

  left,
  top,

  ...(width !==
  undefined
    ? {
        width,
      }
    : {}),

  ...(height !==
  undefined
    ? {
        height,
      }
    : {}),
});


/*
 * 현재 실제 DB에 데이터가 있는 광역 지역.
 *
 * 추후 /api/search/regions 같은 API를 추가하면
 * 이 배열만 서버 조회 방식으로 바꾸면 됨.
 */
const REGIONS = [
  '전체',
  '서울',
  '부산',
  '인천',
  '강원',
];


function NameSortIcon({
  size = 14,
  color = Colors.primary,
}: {
  size?: number;
  color?: string;
}) {

  return (
    <Text
      style={{
        fontFamily:
          FontFamily.bold,

        fontSize:
          Math.max(
            10,
            size - 2,
          ),

        color,
      }}
    >
      가
    </Text>
  );
}


const SORT_OPTIONS: {
  label: string;
  caption: string;
  value: SearchSort;
  icon: IconComponent;
}[] = [

  {
    icon:
      RefreshIcon,

    label:
      '기본순',

    caption:
      '기본 정렬',

    value:
      'default',
  },


  {
    icon:
      NameSortIcon,

    label:
      '이름순',

    caption:
      '가나다순',

    value:
      'name',
  },


  {
    icon:
      FireIcon,

    label:
      '인기순',

    caption:
      '찜 많은 순',

    value:
      'popular',
  },
];


function RegionChip({
  label,
  active,
  onPress,
  style,
}: {
  label: string;
  active: boolean;
  onPress: () => void;
  style: object;
}) {

  return (
    <Pressable
      onPress={
        onPress
      }

      style={[
        {
          width: 68,

          height: 40,

          borderRadius: 10,

          borderWidth: 1,

          borderColor:
            active
              ? Colors.primary
              : '#D8E0EC',

          backgroundColor:
            active
              ? '#EAF2FF'
              : Colors.white,

          alignItems:
            'center',

          justifyContent:
            'center',
        },

        style,
      ]}
    >
      <Text
        style={{
          fontFamily:
            FontFamily.medium,

          fontSize: 13,

          color:
            Colors.primary,
        }}
      >
        {label}
      </Text>
    </Pressable>
  );
}


function SortOptionTile({
  icon:
    Icon,

  label,
  caption,
  active,
  onPress,
  style,
}: {
  icon:
    IconComponent;

  label:
    string;

  caption:
    string;

  active:
    boolean;

  onPress:
    () => void;

  style:
    object;
}) {

  return (
    <Pressable
      onPress={
        onPress
      }

      style={[
        {
          width: 88,

          height: 66,

          borderRadius: 10,

          borderWidth: 1,

          borderColor:
            active
              ? Colors.primary
              : '#D8E0EC',

          backgroundColor:
            active
              ? '#EAF2FF'
              : Colors.white,

          alignItems:
            'center',

          justifyContent:
            'center',

          gap: 4,
        },

        style,
      ]}
    >
      <View
        style={{
          width: 22,

          height: 22,

          borderRadius: 11,

          backgroundColor:
            active
              ? Colors.primary
              : 'transparent',

          alignItems:
            'center',

          justifyContent:
            'center',
        }}
      >
        <Icon
          size={
            14
          }

          color={
            active
              ? Colors.white
              : Colors.primary
          }
        />
      </View>


      <Text
        style={{
          fontFamily:
            FontFamily.medium,

          fontSize: 12,

          color:
            Colors.primary,
        }}
      >
        {label}
      </Text>


      <Text
        style={{
          fontFamily:
            FontFamily.regular,

          fontSize: 8,

          color:
            '#8A8A8A',
        }}
      >
        {caption}
      </Text>
    </Pressable>
  );
}


export default function RestaurantFilterScreen() {

  const router =
    useRouter();


  // ===========================================================================
  // Params
  // ===========================================================================

  const params =
    useLocalSearchParams<{
      region?: string;
      imageOnly?: string;
      sort?: string;
    }>();


  const initialRegion =
    typeof params.region ===
      'string' &&
    params.region.trim() !==
      ''
      ? params.region
      : '전체';


  const initialImageOnly =
    params.imageOnly ===
    'true';


  const initialSort:
    SearchSort =
      params.sort ===
        'name' ||
      params.sort ===
        'popular'
        ? params.sort
        : 'default';


  // ===========================================================================
  // State
  // ===========================================================================

  const [
    selectedRegion,
    setSelectedRegion,
  ] =
    useState(
      initialRegion,
    );


  const [
    imageOnly,
    setImageOnly,
  ] =
    useState(
      initialImageOnly,
    );


  const [
    sort,
    setSort,
  ] =
    useState<SearchSort>(
      initialSort,
    );


  // ===========================================================================
  // Reset
  // ===========================================================================

  const handleReset =
    () => {

      setSelectedRegion(
        '전체',
      );


      setImageOnly(
        false,
      );


      setSort(
        'default',
      );
    };


  // ===========================================================================
  // Apply
  // ===========================================================================

  const handleApply =
    () => {

      router.replace({
        pathname:
          '/search/restaurant',

        params: {
          region:
            selectedRegion ===
            '전체'
              ? ''
              : selectedRegion,

          imageOnly:
            String(
              imageOnly,
            ),

          sort,
        },
      });
    };


  // ===========================================================================
  // Render
  // ===========================================================================

  return (
    <ModalCard
      width={
        558
      }

      height={
        489
      }

      onRequestClose={() =>
        router.back()
      }
    >

      <ModalCloseButton
        onPress={() =>
          router.back()
        }

        style={
          abs(
            518,
            24,
          )
        }
      />


      {/* =============================================================== */}
      {/* Header */}
      {/* =============================================================== */}

      <Text
        style={[
          abs(
            32,
            40,
            380,
            28,
          ),

          styles.title,
        ]}
      >
        식당을 더 편하게 찾아보세요
      </Text>


      <Text
        style={[
          abs(
            32,
            70,
            420,
            20,
          ),

          styles.subtitle,
        ]}
      >
        원하는 지역과 조건을 선택해 보세요.
      </Text>


      {/* =============================================================== */}
      {/* 01 Region */}
      {/* =============================================================== */}

      <Text
        style={[
          abs(
            32,
            118,
            30,
            20,
          ),

          styles.stepNumber,
        ]}
      >
        01
      </Text>


      <Text
        style={[
          abs(
            32,
            136,
            160,
            24,
          ),

          styles.sectionLabel,
        ]}
      >
        지역
      </Text>


      <Text
        style={[
          abs(
            32,
            160,
            120,
            34,
          ),

          styles.sectionDesc,
        ]}
      >
        식당을 찾을 지역을{'\n'}
        선택하세요.
      </Text>


      {REGIONS.map(
        (
          region,
          index,
        ) => (

          <RegionChip
            key={
              region
            }

            label={
              region
            }

            active={
              selectedRegion ===
              region
            }

            onPress={() =>
              setSelectedRegion(
                region,
              )
            }

            style={
              abs(
                170 +
                  (
                    index %
                    4
                  ) *
                    78,

                120 +
                  Math.floor(
                    index /
                      4,
                  ) *
                    48,
              )
            }
          />
        ),
      )}


      <View
        style={[
          abs(
            32,
            214,
            494,
            1,
          ),

          {
            backgroundColor:
              '#E5E9EF',
          },
        ]}
      />


      {/* =============================================================== */}
      {/* 02 Image */}
      {/* =============================================================== */}

      <Text
        style={[
          abs(
            32,
            232,
            30,
            20,
          ),

          styles.stepNumber,
        ]}
      >
        02
      </Text>


      <Text
        style={[
          abs(
            32,
            250,
            180,
            24,
          ),

          styles.sectionLabel,
        ]}
      >
        사진
      </Text>


      <Text
        style={[
          abs(
            32,
            274,
            130,
            34,
          ),

          styles.sectionDesc,
        ]}
      >
        사진이 있는 식당만{'\n'}
        확인할 수 있어요.
      </Text>


      <Pressable
        onPress={() =>
          setImageOnly(
            (current) =>
              !current,
          )
        }

        style={[
          abs(
            192,
            254,
            230,
            48,
          ),

          styles.imageOnlyBox,

          imageOnly &&
            styles.imageOnlyBoxActive,
        ]}
      >

        <View
          style={[
            styles.checkbox,

            imageOnly &&
              styles.checkboxActive,
          ]}
        >
          {imageOnly && (
            <Text
              style={
                styles.checkText
              }
            >
              ✓
            </Text>
          )}
        </View>


        <View>
          <Text
            style={
              styles.imageOnlyTitle
            }
          >
            사진 있는 식당만 보기
          </Text>


          <Text
            style={
              styles.imageOnlyDesc
            }
          >
            이미지가 등록된 결과만 표시
          </Text>
        </View>
      </Pressable>


      <View
        style={[
          abs(
            32,
            320,
            494,
            1,
          ),

          {
            backgroundColor:
              '#E5E9EF',
          },
        ]}
      />


      {/* =============================================================== */}
      {/* 03 Sort */}
      {/* =============================================================== */}

      <Text
        style={[
          abs(
            32,
            338,
            30,
            20,
          ),

          styles.stepNumber,
        ]}
      >
        03
      </Text>


      <Text
        style={[
          abs(
            32,
            356,
            160,
            24,
          ),

          styles.sectionLabel,
        ]}
      >
        정렬 기준
      </Text>


      <Text
        style={[
          abs(
            32,
            380,
            120,
            34,
          ),

          styles.sectionDesc,
        ]}
      >
        결과를 어떤 순서로{'\n'}
        볼지 선택하세요.
      </Text>


      {SORT_OPTIONS.map(
        (
          option,
          index,
        ) => (

          <SortOptionTile
            key={
              option.value
            }

            icon={
              option.icon
            }

            label={
              option.label
            }

            caption={
              option.caption
            }

            active={
              sort ===
              option.value
            }

            onPress={() =>
              setSort(
                option.value,
              )
            }

            style={
              abs(
                192 +
                  index *
                    98,

                340,
              )
            }
          />
        ),
      )}


      {/* =============================================================== */}
      {/* Bottom */}
      {/* =============================================================== */}

      <Pressable
        style={[
          abs(
            32,
            445,
            90,
            22,
          ),

          {
            flexDirection:
              'row',

            alignItems:
              'center',

            gap: 4,
          },
        ]}

        onPress={
          handleReset
        }
      >
        <RefreshIcon
          size={
            13
          }

          color={
            Colors.primary
          }
        />


        <Text
          style={
            styles.resetLabel
          }
        >
          초기화
        </Text>
      </Pressable>


      <AuthButton
        label="적용하기"

        variant="filled"

        onPress={
          handleApply
        }

        style={{
          ...abs(
            350,
            438,
            176,
            36,
          ),

          borderRadius:
            10,
        }}
      />
    </ModalCard>
  );
}


const styles = {

  title: {
    fontFamily:
      FontFamily.semiBold,

    fontSize: 20,

    color:
      Colors.primary,
  },


  subtitle: {
    fontFamily:
      FontFamily.regular,

    fontSize: 13,

    color:
      '#8A8A8A',
  },


  stepNumber: {
    fontFamily:
      FontFamily.bold,

    fontSize: 13,

    color:
      Colors.primary,
  },


  sectionLabel: {
    fontFamily:
      FontFamily.semiBold,

    fontSize: 17,

    color:
      Colors.primary,
  },


  sectionDesc: {
    fontFamily:
      FontFamily.regular,

    fontSize: 11,

    color:
      '#8A8A8A',

    lineHeight: 15,
  },


  imageOnlyBox: {
    borderWidth: 1,

    borderColor:
      '#D8E0EC',

    borderRadius: 10,

    backgroundColor:
      Colors.white,

    flexDirection:
      'row' as const,

    alignItems:
      'center' as const,

    paddingHorizontal:
      14,

    gap: 12,
  },


  imageOnlyBoxActive: {
    borderColor:
      Colors.primary,

    backgroundColor:
      '#EAF2FF',
  },


  checkbox: {
    width: 18,

    height: 18,

    borderRadius: 4,

    borderWidth: 1,

    borderColor:
      Colors.primaryMuted,

    alignItems:
      'center' as const,

    justifyContent:
      'center' as const,
  },


  checkboxActive: {
    borderColor:
      Colors.primary,

    backgroundColor:
      Colors.primary,
  },


  checkText: {
    fontFamily:
      FontFamily.bold,

    fontSize: 11,

    color:
      Colors.white,
  },


  imageOnlyTitle: {
    fontFamily:
      FontFamily.medium,

    fontSize: 13,

    color:
      Colors.primary,
  },


  imageOnlyDesc: {
    marginTop: 2,

    fontFamily:
      FontFamily.regular,

    fontSize: 9,

    color:
      '#8A8A8A',
  },


  resetLabel: {
    fontFamily:
      FontFamily.medium,

    fontSize: 14,

    color:
      Colors.primary,
  },
};