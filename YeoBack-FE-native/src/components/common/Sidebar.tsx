import { useRouter } from 'expo-router';
import { Image, Pressable, Text, View, type ImageSourcePropType } from 'react-native';

import { Colors, FontFamily } from '@/constants/theme';

type NavItem = {
  label: string;
  route: string;
  icon: ImageSourcePropType;
};

// 그룹 사이에 구분선이 하나씩 들어감 (기존 디자인의 그룹 구성 그대로 유지)
const GROUPS: NavItem[][] = [
  [
    { label: '관광지', route: '/search/attractions', icon: require('../../../assets/images/nav/nav-attractions.png') },
    { label: '식당', route: '/search/restaurant', icon: require('../../../assets/images/nav/nav-restaurant.png') },
    { label: '숙소', route: '/search/accommodation', icon: require('../../../assets/images/nav/nav-accommodation.png') },
    { label: '버스·기차', route: '/search/flight', icon: require('../../../assets/images/nav/nav-flight.png') },
  ],
  [
    { label: '타임라인', route: '/planner/timeline', icon: require('../../../assets/images/nav/nav-timeline.png') },
    { label: '노트', route: '/planner/note', icon: require('../../../assets/images/nav/nav-note.png') },
    { label: '데이터', route: '/planner/data', icon: require('../../../assets/images/nav/nav-data.png') },
  ],
  [
    { label: '찜', route: '/like', icon: require('../../../assets/images/nav/nav-like.png') },
    { label: '여행 기록', route: '/trip-list', icon: require('../../../assets/images/nav/nav-triplist.png') },
    { label: '여행 도안', route: '/trip-template', icon: require('../../../assets/images/nav/nav-template.png') },
    { label: '가계부', route: '/budget', icon: require('../../../assets/images/nav/nav-budget.png') },
    { label: '지도', route: '/map', icon: require('../../../assets/images/nav/nav-map.png') },
  ],
  [{ label: '마이페이지', route: '/mypage', icon: require('../../../assets/images/nav/nav-mypage.png') }],
];

/** 세로 flex 목록으로 채워지는 사이드바 — 창 높이가 어떻든 위에서부터 자연스럽게 쌓이고,
 * 항목이 넘치면 (AppShell에서 감싸는) ScrollView로 스크롤됨. 예전엔 954px 고정 캔버스에
 * 좌표를 하나하나 박아뒀는데, 그러면 창 높이가 다르면 사이드바가 화면을 꽉 못 채우거나
 * 빈 공간이 남는 문제가 있어서 flex로 바꿈. */
export function Sidebar({ activeRoute }: { activeRoute?: string }) {
  const router = useRouter();

  return (
    <View style={styles.root}>
      {GROUPS.map((group, gi) => (
        <View key={gi} style={gi > 0 ? styles.group : undefined}>
          {group.map((item) => {
            const isActive = item.route === activeRoute;
            return (
              <Pressable
                key={item.route}
                onPress={() => router.push(item.route as never)}
                style={[styles.row, isActive && styles.rowActive]}
              >
                <Image source={item.icon} style={styles.icon} resizeMode="contain" />
                <Text style={[styles.label, isActive && styles.labelActive]} numberOfLines={1}>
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

const styles = {
  // ScrollView 안에 바로 들어가는 컴포넌트라 flex:1을 주면 안 됨(그러면 "쓸 수 있는 공간"이
  // 애매해져서 찌그러지거나 잘림) — 그냥 내용물 크기만큼 자연스럽게 차지하게 둠
  root: {
    borderRightWidth: 1,
    borderRightColor: Colors.primaryMuted,
    paddingTop: 24,
    paddingBottom: 24,
  },
  group: {
    borderTopWidth: 1,
    borderTopColor: Colors.primaryMuted,
    marginTop: 12,
    paddingTop: 12,
  },
  row: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    height: 58,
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
    width: 32,
    height: 32,
  },
  label: {
    fontFamily: FontFamily.regular,
    fontSize: 22,
    color: Colors.primary,
  },
  labelActive: {
    fontFamily: FontFamily.medium,
  },
};
