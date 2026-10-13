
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

export type SidebarMode = 'global' | 'planner';

type NavItem = {
  label: string;
  route?: Href;
  icon: ImageSourcePropType;
};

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

const PLANNER_GROUPS: NavItem[][] = [
  [
    {
      label: '플래너',
      route: '/planner/schedule/timeline',
      icon: require('@/assets/images/nav/nav-timeline.png'),
    },
    {
      label: '대시보드',
      route: '/planner/dashboard',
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

  const handleNavigation = (
    item: NavItem,
  ) => {
    console.log(
      '[Sidebar] 메뉴 클릭:',
      item.label,
    );

    console.log(
      '[Sidebar] 이동 경로:',
      item.route,
    );

    console.log(
      '[Sidebar] 현재 모드:',
      mode,
    );

    if (!item.route) {
      console.warn(
        '[Sidebar] 이동 경로가 없습니다:',
        item.label,
      );

      return;
    }

    try {
      router.push(item.route);

      console.log(
        '[Sidebar] router.push 호출 완료:',
        item.route,
      );
    } catch (error) {
      console.error(
        '[Sidebar] 라우팅 오류:',
        error,
      );
    }
  };

  return (
    <View className="min-h-full w-full bg-transparent pb-6 pt-[18px]">
      {groups.map((group, groupIndex) => (
        <View
          key={groupIndex}
          className={
            groupIndex > 0
              ? 'mt-2.5 border-t border-text-text pt-2.5'
              : ''
          }
        >
          {group.map((item) => {
            const isActive =
              item.route !== undefined &&
              typeof item.route === 'string' &&
              item.route === activeRoute;

            return (
              <Pressable
                key={item.label}
                onPress={() =>
                  handleNavigation(item)
                }
                className={
                  isActive
                    ? 'mx-3 h-14 flex-row items-center gap-3.5 rounded-lg bg-primary-lighter/65 px-3'
                    : 'h-14 flex-row items-center gap-3.5 px-6 hover:bg-primary-lighter/35 active:bg-primary-lighter/50'
                }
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
                  style={{
                    width: 31,
                    height: 31,
                  }}
                  resizeMode="contain"
                />

                <Text
                  className={
                    isActive
                      ? 'min-w-0 flex-1 font-pretendard-medium text-[21px] text-text'
                      : 'min-w-0 flex-1 font-pretendard text-[21px] text-text'
                  }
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
