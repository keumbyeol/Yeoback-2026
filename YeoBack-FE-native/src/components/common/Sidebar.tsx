import { useRouter } from 'expo-router';

import {
  Image,
  Pressable,
  Text,
  View,
  type ImageSourcePropType,
} from 'react-native';

import {
  Colors,
  FontFamily,
} from '@/constants/theme';

type NavItem = {
  label: string;

  route: string;

  icon: ImageSourcePropType;
};

/* =========================================================
 * Navigation groups
 * ======================================================= */

const GROUPS: NavItem[][] = [
  [
    {
      label:
        '관광지',

      route:
        '/search/attractions',

      icon:
        require(
          '../../../assets/images/nav/nav-attractions.png'
        ),
    },

    {
      label:
        '식당',

      route:
        '/search/restaurant',

      icon:
        require(
          '../../../assets/images/nav/nav-restaurant.png'
        ),
    },

    {
      label:
        '숙소',

      route:
        '/search/accommodation',

      icon:
        require(
          '../../../assets/images/nav/nav-accommodation.png'
        ),
    },

    {
      label:
        '버스·기차',

      route:
        '/search/flight',

      icon:
        require(
          '../../../assets/images/nav/nav-flight.png'
        ),
    },
  ],

  [
    {
      label:
        '타임라인',

      route:
        '/planner/timeline',

      icon:
        require(
          '../../../assets/images/nav/nav-timeline.png'
        ),
    },

    {
      label:
        '노트',

      route:
        '/planner/note',

      icon:
        require(
          '../../../assets/images/nav/nav-note.png'
        ),
    },

    {
      label:
        '데이터',

      route:
        '/planner/data',

      icon:
        require(
          '../../../assets/images/nav/nav-data.png'
        ),
    },
  ],

  [
    {
      label:
        '찜',

      route:
        '/like',

      icon:
        require(
          '../../../assets/images/nav/nav-like.png'
        ),
    },

    {
      label:
        '여행 기록',

      route:
        '/trip-list',

      icon:
        require(
          '../../../assets/images/nav/nav-triplist.png'
        ),
    },

    {
      label:
        '여행 도안',

      route:
        '/trip-template',

      icon:
        require(
          '../../../assets/images/nav/nav-template.png'
        ),
    },

    {
      label:
        '가계부',

      route:
        '/budget',

      icon:
        require(
          '../../../assets/images/nav/nav-budget.png'
        ),
    },

    {
      label:
        '지도',

      route:
        '/map',

      icon:
        require(
          '../../../assets/images/nav/nav-map.png'
        ),
    },
  ],

  [
    {
      label:
        '마이페이지',

      route:
        '/mypage',

      icon:
        require(
          '../../../assets/images/nav/nav-mypage.png'
        ),
    },
  ],
];

/* =========================================================
 * Sidebar
 * ======================================================= */

export function Sidebar({
  activeRoute,
}: {
  activeRoute?: string;
}) {
  const router =
    useRouter();

  return (
    <View
      style={
        styles.root
      }
    >
      {GROUPS.map(
        (
          group,
          groupIndex,
        ) => (
          <View
            key={
              groupIndex
            }
            style={
              groupIndex >
              0
                ? styles.group
                : undefined
            }
          >
            {group.map(
              (
                item,
              ) => {
                const isActive =
                  item.route ===
                  activeRoute;

                return (
                  <Pressable
                    key={
                      item.route
                    }
                    onPress={() =>
                      router.push(
                        item.route as never,
                      )
                    }
                    style={[
                      styles.row,

                      isActive &&
                        styles.rowActive,
                    ]}
                  >
                    <Image
                      source={
                        item.icon
                      }
                      style={
                        styles.icon
                      }
                      resizeMode="contain"
                    />

                    <Text
                      style={[
                        styles.label,

                        isActive &&
                          styles.labelActive,
                      ]}
                      numberOfLines={
                        1
                      }
                    >
                      {
                        item.label
                      }
                    </Text>
                  </Pressable>
                );
              },
            )}
          </View>
        ),
      )}
    </View>
  );
}

/* =========================================================
 * Styles
 * ======================================================= */

const styles = {
  root: {
    borderRightWidth:
      1,

    borderRightColor:
      Colors.primaryMuted,

    paddingTop:
      18,

    paddingBottom:
      24,
  },

  group: {
    borderTopWidth:
      1,

    borderTopColor:
      Colors.primaryMuted,

    marginTop:
      10,

    paddingTop:
      10,
  },

  row: {
    flexDirection:
      'row' as const,

    alignItems:
      'center' as const,

    height:
      56,

    paddingHorizontal:
      24,

    gap:
      14,
  },

  rowActive: {
    backgroundColor:
      '#EAF2FF',

    marginHorizontal:
      12,

    paddingHorizontal:
      12,

    borderRadius:
      8,
  },

  icon: {
    width:
      31,

    height:
      31,
  },

  label: {
    fontFamily:
      FontFamily.regular,

    fontSize:
      21,

    color:
      Colors.primary,
  },

  labelActive: {
    fontFamily:
      FontFamily.medium,
  },
};