import {
  useRouter,
  type Href,
} from 'expo-router';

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

export type SidebarMode = 'global' | 'planner';

type NavItem = {
  label: string;
  route?: Href;
  icon: ImageSourcePropType;
};

/* =========================================================
 * Global navigation groups
 * ======================================================= */

const GLOBAL_GROUPS: NavItem[][] = [
  [
    {
      label: '전체 여행 리스트',
      route: '/global/trips',
      icon: require('@/assets/images/nav/nav-triplist.png'),
    },
    {
      label: '대시보드',
      route: '/global/dashboard',
      icon: require('@/assets/images/nav/nav-template.png'),
    },
    {
      label: '찜',
      route: '/global/wishlist',
      icon: require('@/assets/images/nav/nav-like.png'),
    },
    {
      label: '검색',
      route: '/search/attraction/attractions',
      icon: require('@/assets/images/nav/nav-attractions.png'),
    },
    {
      label: '여행 불러오기',
      route: '/global/trips/shared',
      icon: require('@/assets/images/nav/nav-flight.png'),
    },
    {
      label: '챌린지',
      route: '/global/challenge',
      icon: require('@/assets/images/nav/nav-timeline.png'),
    },
  ],
  [
    {
      label: '마이페이지',
      route: '/global/account/mypage',
      icon: require('@/assets/images/nav/nav-mypage.png'),
    },
  ],
];

/* =========================================================
 * Planner navigation groups
 * ======================================================= */

const PLANNER_GROUPS: NavItem[][] = [
  [
    {
      label: '플래너',
      route: '/planner/schedule/timeline',
      icon: require('@/assets/images/nav/nav-timeline.png'),
    },
    {
      label: '대시보드',
      icon: require('@/assets/images/nav/nav-template.png'),
    },
    {
      label: '가계부',
      route: '/planner/budget/budget',
      icon: require('@/assets/images/nav/nav-budget.png'),
    },
    {
      label: '지도',
      route: '/planner/map/map',
      icon: require('@/assets/images/nav/nav-map.png'),
    },
  ],
  [
    {
      label: '전체 여행 리스트',
      route: '/global/trips',
      icon: require('@/assets/images/nav/nav-triplist.png'),
    },
    {
      label: '마이페이지',
      route: '/global/account/mypage',
      icon: require('@/assets/images/nav/nav-mypage.png'),
    },
  ],
];

/* =========================================================
 * Sidebar
 * ======================================================= */

export function Sidebar({
  activeRoute,
  mode = 'global',
}: {
  activeRoute?: string;
  mode?: SidebarMode;
}) {
  const router = useRouter();

  const groups =
    mode === 'planner'
      ? PLANNER_GROUPS
      : GLOBAL_GROUPS;

  return (
    <View style={styles.root}>
      {groups.map((group, groupIndex) => (
        <View
          key={groupIndex}
          style={groupIndex > 0 ? styles.group : undefined}
        >
          {group.map((item) => {
            const isActive =
              item.route !== undefined &&
              typeof item.route === 'string' &&
              item.route === activeRoute;

            return (
              <Pressable
                key={item.label}
                onPress={() => {
                  if (item.route) {
                    router.push(item.route);
                  }
                }}
                style={[
                  styles.row,
                  isActive && styles.rowActive,
                ]}
                accessibilityRole="button"
                accessibilityLabel={item.label}
                accessibilityState={{
                  disabled: !item.route,
                  selected: isActive,
                }}
                disabled={!item.route}
              >
                <Image
                  source={item.icon}
                  style={styles.icon}
                  resizeMode="contain"
                />

                <Text
                  style={[
                    styles.label,
                    isActive && styles.labelActive,
                  ]}
                  numberOfLines={1}
                >
                  {item.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      ))}
    </View>
  );
}

/* =========================================================
 * Styles
 * ======================================================= */

const styles = {
  root: {
    borderRightWidth: 1,
    borderRightColor: Colors.primaryMuted,
    paddingTop: 18,
    paddingBottom: 24,
  },

  group: {
    borderTopWidth: 1,
    borderTopColor: Colors.primaryMuted,
    marginTop: 10,
    paddingTop: 10,
  },

  row: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    height: 56,
    paddingHorizontal: 24,
    gap: 14,
  },

  rowActive: {
    backgroundColor: '#EAF2FF',
    marginHorizontal: 12,
    paddingHorizontal: 12,
    borderRadius: 8,
  },

  icon: {
    width: 31,
    height: 31,
  },

  label: {
    fontFamily: FontFamily.regular,
    fontSize: 21,
    color: Colors.primary,
  },

  labelActive: {
    fontFamily: FontFamily.medium,
  },
};