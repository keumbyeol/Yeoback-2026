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

import {
  AuthButton,
} from '@/components/common/AuthButton';

import {
  ModalCard,
} from '@/components/common/ModalCard';

import {
  RefreshIcon,
} from '@/components/common/SharedIcons';

import {
  FlameIcon,
} from '@/components/like/icons';

import {
  FilterOptionTile,
} from '@/components/like/FilterOptionTile';

import {
  Colors,
  FontFamily,
} from '@/constants/theme';


type LikeCategory =
  | 'ALL'
  | 'PLACE'
  | 'RESTAURANT'
  | 'ACCOMMODATION';


type LikeSort =
  | 'default'
  | 'name'
  | 'popular';


type IconComponent = (
  props: {
    size?: number;
    color?: string;
  },
) => React.ReactElement;


const abs = (
  left: number,
  top: number,
  width?: number,
  height?: number,
) => ({
  position:
    'absolute' as const,

  left,
  top,

  ...(width !== undefined
    ? { width }
    : {}),

  ...(height !== undefined
    ? { height }
    : {}),
});


const CATEGORIES: {
  label: string;
  value: LikeCategory;
}[] = [
  {
    label: '전체',
    value: 'ALL',
  },

  {
    label: '관광지',
    value: 'PLACE',
  },

  {
    label: '식당',
    value: 'RESTAURANT',
  },

  {
    label: '숙소',
    value: 'ACCOMMODATION',
  },
];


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


function DefaultSortIcon({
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
      ≡
    </Text>
  );
}


const SORT_OPTIONS: {
  label: string;
  caption: string;
  value: LikeSort;
  icon: IconComponent;
}[] = [
  {
    icon:
      DefaultSortIcon,

    label:
      '기본순',

    caption:
      '찜한 순서',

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
      FlameIcon,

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
  icon: Icon,
  label,
  caption,
  active,
  onPress,
  style,
}: {
  icon: IconComponent;
  label: string;
  caption: string;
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


export default function LikeFilterScreen() {

  const router =
    useRouter();


  const params =
    useLocalSearchParams<{
      category?: string;
      region?: string;
      sort?: string;
    }>();


  // ===========================================================================
  // Initial values
  // ===========================================================================

  const initialCategory:
    LikeCategory =
      params.category ===
        'PLACE' ||
      params.category ===
        'RESTAURANT' ||
      params.category ===
        'ACCOMMODATION'
        ? params.category
        : 'ALL';


  const initialRegion =
    typeof params.region ===
      'string' &&
    params.region.trim() !== ''
      ? params.region
      : '전체';


  const initialSort:
    LikeSort =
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
    category,
    setCategory,
  ] =
    useState<LikeCategory>(
      initialCategory,
    );


  const [
    region,
    setRegion,
  ] =
    useState(
      initialRegion,
    );


  const [
    sort,
    setSort,
  ] =
    useState<LikeSort>(
      initialSort,
    );


  // ===========================================================================
  // Reset
  // ===========================================================================

  const handleReset =
    () => {

      setCategory(
        'ALL',
      );


      setRegion(
        '전체',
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
          '/like',

        params: {
          category:
            category ===
            'ALL'
              ? ''
              : category,

          region:
            region ===
            '전체'
              ? ''
              : region,

          sort,
        },
      });
    };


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

      {/* =============================================================== */}
      {/* Header */}
      {/* =============================================================== */}

      <Text
        style={[
          abs(
            40,
            45,
            480,
            26,
          ),

          styles.title,
        ]}
      >
        찜한 장소를 더 편하게 찾아보세요
      </Text>


      <Text
        style={[
          abs(
            40,
            74,
            480,
            18,
          ),

          styles.subtitle,
        ]}
      >
        카테고리와 지역을 선택하고 정렬해 보세요.
      </Text>


      {/* =============================================================== */}
      {/* 01 Category */}
      {/* =============================================================== */}

      <Text
        style={[
          abs(
            40,
            112,
            40,
            16,
          ),

          styles.stepNumber,
        ]}
      >
        01
      </Text>


      <Text
        style={[
          abs(
            40,
            130,
            130,
            22,
          ),

          styles.sectionLabel,
        ]}
      >
        카테고리
      </Text>


      <Text
        style={[
          abs(
            40,
            154,
            120,
            36,
          ),

          styles.sectionDesc,
        ]}
      >
        확인할 장소 종류를{'\n'}
        선택하세요.
      </Text>


      {CATEGORIES.map(
        (
          item,
          index,
        ) => (

          <FilterOptionTile
            key={
              item.value
            }

            label={
              item.label
            }

            selected={
              category ===
              item.value
            }

            width={
              70
            }

            height={
              38
            }

            onPress={() =>
              setCategory(
                item.value,
              )
            }

            style={
              abs(
                175 +
                  index *
                    78,

                126,
              )
            }
          />
        ),
      )}


      <View
        style={[
          abs(
            40,
            204,
            478,
            1,
          ),

          styles.divider,
        ]}
      />


      {/* =============================================================== */}
      {/* 02 Region */}
      {/* =============================================================== */}

      <Text
        style={[
          abs(
            40,
            222,
            40,
            16,
          ),

          styles.stepNumber,
        ]}
      >
        02
      </Text>


      <Text
        style={[
          abs(
            40,
            240,
            130,
            22,
          ),

          styles.sectionLabel,
        ]}
      >
        지역
      </Text>


      <Text
        style={[
          abs(
            40,
            264,
            120,
            36,
          ),

          styles.sectionDesc,
        ]}
      >
        원하는 지역의 장소만{'\n'}
        확인하세요.
      </Text>


      {REGIONS.map(
        (
          item,
          index,
        ) => (

          <RegionChip
            key={
              item
            }

            label={
              item
            }

            active={
              region ===
              item
            }

            onPress={() =>
              setRegion(
                item,
              )
            }

            style={
              abs(
                175 +
                  (
                    index %
                    4
                  ) *
                    78,

                226 +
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
            40,
            316,
            478,
            1,
          ),

          styles.divider,
        ]}
      />


      {/* =============================================================== */}
      {/* 03 Sort */}
      {/* =============================================================== */}

      <Text
        style={[
          abs(
            40,
            334,
            40,
            16,
          ),

          styles.stepNumber,
        ]}
      >
        03
      </Text>


      <Text
        style={[
          abs(
            40,
            352,
            130,
            22,
          ),

          styles.sectionLabel,
        ]}
      >
        정렬 기준
      </Text>


      <Text
        style={[
          abs(
            40,
            376,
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

                336,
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
            40,
            448,
            100,
            20,
          ),

          styles.resetRow,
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
            340,
            436,
            178,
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

    fontSize:
      19,

    color:
      Colors.primary,
  },


  subtitle: {
    fontFamily:
      FontFamily.regular,

    fontSize:
      13,

    color:
      Colors.textBody,
  },


  stepNumber: {
    fontFamily:
      FontFamily.semiBold,

    fontSize:
      11,

    color:
      '#7FA6E0',
  },


  sectionLabel: {
    fontFamily:
      FontFamily.bold,

    fontSize:
      16,

    color:
      Colors.primary,
  },


  sectionDesc: {
    fontFamily:
      FontFamily.regular,

    fontSize:
      11,

    color:
      Colors.textBody,

    lineHeight:
      16,
  },


  divider: {
    backgroundColor:
      '#E4E4E4',
  },


  resetRow: {
    flexDirection:
      'row' as const,

    alignItems:
      'center' as const,

    gap:
      4,
  },


  resetLabel: {
    fontFamily:
      FontFamily.regular,

    fontSize:
      14,

    color:
      Colors.primary,
  },
};