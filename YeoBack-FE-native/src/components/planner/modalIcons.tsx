import { Circle, Line, Path, Rect, Svg } from 'react-native-svg';

import { Colors } from '@/constants/theme';

const stroke = Colors.primary;

type IconProps = {
  size?: number;
};

/** Circular outline used as the background bubble for the Planner Setting popover icons. */
function CircleBadge({ size, children }: { size: number; children: React.ReactNode }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 48 48">
      <Circle cx={24} cy={24} r={22.5} fill="none" stroke={stroke} strokeWidth={1.5} />
      {children}
    </Svg>
  );
}

/** "새로 만들기 / 불러오기" — a document with a plus and a return arrow. */
export function CreateNewIcon({ size = 48 }: IconProps) {
  return (
    <CircleBadge size={size}>
      <Path d="M17 14 H27 L31 18 V34 H17 Z" fill="none" stroke={stroke} strokeWidth={1.6} strokeLinejoin="round" />
      <Path d="M27 14 V18 H31" fill="none" stroke={stroke} strokeWidth={1.6} strokeLinejoin="round" />
      <Line x1={20.5} y1={24} x2={26.5} y2={24} stroke={stroke} strokeWidth={1.4} strokeLinecap="round" />
      <Line x1={23.5} y1={21} x2={23.5} y2={27} stroke={stroke} strokeWidth={1.4} strokeLinecap="round" />
    </CircleBadge>
  );
}

/** "저장하기" — floppy-disk save icon. */
export function SaveIcon({ size = 48 }: IconProps) {
  return (
    <CircleBadge size={size}>
      <Path d="M15 15 H29 L33 19 V33 H15 Z" fill="none" stroke={stroke} strokeWidth={1.6} strokeLinejoin="round" />
      <Rect x={19} y={15} width={8} height={7} fill="none" stroke={stroke} strokeWidth={1.4} />
      <Rect x={18} y={25} width={12} height={8} fill="none" stroke={stroke} strokeWidth={1.4} />
    </CircleBadge>
  );
}

/** "일행 추가" — person with a plus. */
export function AddPersonIcon({ size = 48 }: IconProps) {
  return (
    <CircleBadge size={size}>
      <Circle cx={21} cy={19} r={4.2} fill="none" stroke={stroke} strokeWidth={1.5} />
      <Path d="M13 33 c0 -6 4.5 -9.5 8 -9.5 s8 3.5 8 9.5" fill="none" stroke={stroke} strokeWidth={1.5} strokeLinecap="round" />
      <Line x1={31} y1={19} x2={37} y2={19} stroke={stroke} strokeWidth={1.5} strokeLinecap="round" />
      <Line x1={34} y1={16} x2={34} y2={22} stroke={stroke} strokeWidth={1.5} strokeLinecap="round" />
    </CircleBadge>
  );
}

/** "찜 목록" — outline heart. */
export function HeartOutlineIcon({ size = 48 }: IconProps) {
  return (
    <CircleBadge size={size}>
      <Path
        d="M24 34 C15 27 12 22.5 12 18.3 C12 14.8 14.8 12 18.2 12 C20.6 12 22.7 13.4 24 15.4 C25.3 13.4 27.4 12 29.8 12 C33.2 12 36 14.8 36 18.3 C36 22.5 33 27 24 34 Z"
        fill="none"
        stroke={stroke}
        strokeWidth={1.6}
        strokeLinejoin="round"
      />
    </CircleBadge>
  );
}

/** "지도 & 장소" — folded map. */
export function MapFoldIcon({ size = 48 }: IconProps) {
  return (
    <CircleBadge size={size}>
      <Path
        d="M15 16 L21 14 L27 16 L33 14 V32 L27 34 L21 32 L15 34 Z"
        fill="none"
        stroke={stroke}
        strokeWidth={1.5}
        strokeLinejoin="round"
      />
      <Line x1={21} y1={14} x2={21} y2={32} stroke={stroke} strokeWidth={1.3} />
      <Line x1={27} y1={16} x2={27} y2={34} stroke={stroke} strokeWidth={1.3} />
    </CircleBadge>
  );
}

/** "여행 공유하기" — three connected nodes (share). */
export function ShareNodesIcon({ size = 48 }: IconProps) {
  return (
    <CircleBadge size={size}>
      <Circle cx={31} cy={16} r={3} fill="none" stroke={stroke} strokeWidth={1.5} />
      <Circle cx={31} cy={32} r={3} fill="none" stroke={stroke} strokeWidth={1.5} />
      <Circle cx={16} cy={24} r={3} fill="none" stroke={stroke} strokeWidth={1.5} />
      <Line x1={18.6} y1={22.6} x2={28.4} y2={17.4} stroke={stroke} strokeWidth={1.4} />
      <Line x1={18.6} y1={25.4} x2={28.4} y2={30.6} stroke={stroke} strokeWidth={1.4} />
    </CircleBadge>
  );
}

/** "AI 추천 일정 생성" — sparkle / twinkle. */
export function SparkleIcon({ size = 20 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 20 20">
      <Path
        d="M10 2 C10.5 6 11 8.5 14 9.5 C11 10.5 10.5 13 10 17 C9.5 13 9 10.5 6 9.5 C9 8.5 9.5 6 10 2 Z"
        fill="none"
        stroke={stroke}
        strokeWidth={1.3}
        strokeLinejoin="round"
      />
      <Circle cx={16} cy={4} r={1.2} fill={stroke} />
    </Svg>
  );
}

/** "일정 직접 계획" — a note with a pencil, used both in New Plan and the Self Plan header. */
export function EditPlanIcon({ size = 20 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 20 20">
      <Path
        d="M11.5 3.5 L15.5 7.5 L7 16 L3 17 L4 13 Z"
        fill="none"
        stroke={stroke}
        strokeWidth={1.3}
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      <Line x1={10} y1={5} x2={14} y2={9} stroke={stroke} strokeWidth={1.1} />
    </Svg>
  );
}

/** "일정 불러오기" — a tray with an upward arrow (import/load). */
export function UploadTrayIcon({ size = 20 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 20 20">
      <Path d="M4 12.5 V16 a1 1 0 0 0 1 1 h10 a1 1 0 0 0 1 -1 v-3.5" fill="none" stroke={stroke} strokeWidth={1.3} strokeLinecap="round" strokeLinejoin="round" />
      <Line x1={10} y1={2.5} x2={10} y2={12} stroke={stroke} strokeWidth={1.3} strokeLinecap="round" />
      <Path d="M6.5 5.5 L10 2 L13.5 5.5" fill="none" stroke={stroke} strokeWidth={1.3} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

/** "AI 추천 생성중" loading illustration — a paper plane looping on a trail,
 * with a couple of small sparkles, used on the AI Recommend loading screen. */
export function RocketOrbitIcon({ size = 64 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 64 64">
      <Path d="M20 34 L46 20 L36 46 L32 36 Z" fill="none" stroke={stroke} strokeWidth={1.6} strokeLinejoin="round" />
      <Line x1={32} y1={36} x2={46} y2={20} stroke={stroke} strokeWidth={1.2} />
      <Path d="M14 40 C 24 48, 42 48, 50 36" fill="none" stroke={stroke} strokeWidth={1.2} strokeLinecap="round" />
      <Path
        d="M46 12 C 46.4 14.5 46.8 16 48.5 16.7 C 46.8 17.4 46.4 18.9 46 21.4 C 45.6 18.9 45.2 17.4 43.5 16.7 C 45.2 16 45.6 14.5 46 12 Z"
        fill={stroke}
      />
      <Circle cx={16} cy={20} r={1.4} fill={stroke} />
      <Circle cx={54} cy={44} r={1.2} fill={stroke} />
    </Svg>
  );
}

