import { useRouter } from 'expo-router';
import { Image, Pressable, Text, View, type ImageSourcePropType } from 'react-native';

import { Colors, FontFamily } from '@/constants/theme';

const abs = (left: number, top: number, width?: number, height?: number) => ({
  position: 'absolute' as const,
  left,
  top,
  ...(width !== undefined ? { width } : {}),
  ...(height !== undefined ? { height } : {}),
});

type NavItem = {
  label: string;
  route: string;
  icon: ImageSourcePropType;
  iconBox: [number, number, number, number];
  labelBox: [number, number, number, number];
};

const items: NavItem[] = [
  { label: '관광지', route: '/search/attractions', icon: require('../../../assets/images/nav/nav-attractions.png'), iconBox: [55, 121, 32, 32], labelBox: [119, 123, 64, 26] },
  { label: '식당', route: '/search/restaurant', icon: require('../../../assets/images/nav/nav-restaurant.png'), iconBox: [56, 179, 31, 31], labelBox: [119, 181, 41, 26] },
  { label: '숙소', route: '/search/accommodation', icon: require('../../../assets/images/nav/nav-accommodation.png'), iconBox: [56, 236, 35, 35], labelBox: [119, 237, 41, 26] },
  { label: '버스·기차', route: '/search/flight', icon: require('../../../assets/images/nav/nav-flight.png'), iconBox: [58, 293, 32, 32], labelBox: [119, 293, 90, 26] },
  { label: '타임라인', route: '/planner/timeline', icon: require('../../../assets/images/nav/nav-timeline.png'), iconBox: [51, 379, 35, 35], labelBox: [112, 382, 83, 26] },
  { label: '노트', route: '/planner/note', icon: require('../../../assets/images/nav/nav-note.png'), iconBox: [51, 435, 35, 35], labelBox: [112, 438, 41, 26] },
  { label: '데이터', route: '/planner/data', icon: require('../../../assets/images/nav/nav-data.png'), iconBox: [53, 491, 32, 32], labelBox: [112, 494, 62, 26] },
  { label: '찜', route: '/like', icon: require('../../../assets/images/nav/nav-like.png'), iconBox: [49, 573, 30, 30], labelBox: [102, 575, 20, 26] },
  { label: '여행 기록', route: '/trip-list', icon: require('../../../assets/images/nav/nav-triplist.png'), iconBox: [49, 624, 32, 32], labelBox: [104, 627, 91, 26] },
  { label: '여행 도안', route: '/trip-template', icon: require('../../../assets/images/nav/nav-template.png'), iconBox: [49, 677, 30, 30], labelBox: [102, 679, 91, 26] },
  { label: '가계부', route: '/budget', icon: require('../../../assets/images/nav/nav-budget.png'), iconBox: [49, 728, 30, 30], labelBox: [102, 730, 62, 26] },
  { label: '지도', route: '/map', icon: require('../../../assets/images/nav/nav-map.png'), iconBox: [47, 773, 35, 35], labelBox: [102, 777, 41, 26] },
  { label: '마이페이지', route: '/mypage', icon: require('../../../assets/images/nav/nav-mypage.png'), iconBox: [51, 868, 32, 32], labelBox: [102, 871, 104, 26] },
];

const dividers: [number, number][] = [
  [18, 351],
  [16, 554],
  [16, 838],
];

export function Sidebar({ activeRoute }: { activeRoute?: string }) {
  const router = useRouter();

  return (
    <View style={[abs(0, 0, 313, 954), { pointerEvents: 'box-none' }]}>
      <View style={[abs(313, 0, 1, 954), { backgroundColor: Colors.primaryMuted }]} />
      {dividers.map(([x, y]) => (
        <View key={`${x}-${y}`} style={[abs(x, y - 96, 275.12, 1), { backgroundColor: Colors.primaryMuted }]} />
      ))}

      {items.map((item) => {
        const rowTop = Math.min(item.iconBox[1], item.labelBox[1]) - 96 - 8;
        const isActive = item.route === activeRoute;
        return (
          <Pressable key={item.route} onPress={() => router.push(item.route as never)} style={abs(0, rowTop, 313, 42)}>
            {isActive && <View style={[abs(42, 0, 208, 38), { backgroundColor: '#EAF2FF', borderRadius: 5 }]} />}
            <Image
              source={item.icon}
              style={abs(item.iconBox[0], item.iconBox[1] - 96 - rowTop, item.iconBox[2], item.iconBox[3])}
              resizeMode="contain"
            />
            <Text
              style={[
                abs(item.labelBox[0], item.labelBox[1] - 96 - rowTop, item.labelBox[2], item.labelBox[3]),
                { fontFamily: FontFamily.regular, fontSize: 22, color: Colors.primary },
              ]}
            >
              {item.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
