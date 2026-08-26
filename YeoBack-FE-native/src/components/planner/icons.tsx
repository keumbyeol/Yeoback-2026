import { Circle, Line, Path, Rect, Svg } from 'react-native-svg';

import { Colors } from '@/constants/theme';

type IconProps = {
  size?: number;
  color?: string;
};

/** Circular "filter / sort" icon button used at the top-right of planner screens. */
export function FilterIcon({ size = 32, color = Colors.primary }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32">
      <Circle cx={16} cy={16} r={15} fill="rgba(0,31,97,0.06)" stroke={color} strokeWidth={1} />
      <Line x1={10} y1={12} x2={22} y2={12} stroke={color} strokeWidth={1.5} strokeLinecap="round" />
      <Line x1={10} y1={16} x2={19} y2={16} stroke={color} strokeWidth={1.5} strokeLinecap="round" />
      <Line x1={10} y1={20} x2={16} y2={20} stroke={color} strokeWidth={1.5} strokeLinecap="round" />
    </Svg>
  );
}

/** Circular "collapse / expand" arrow icon used near the planner trip title. */
export function ArrowCircleIcon({ size = 32, color = Colors.primary }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32">
      <Circle cx={16} cy={16} r={15} fill="none" stroke={color} strokeWidth={1} />
      <Path d="M12 10 L20 16 L12 22" stroke={color} strokeWidth={1.6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

/** Circular "+" icon — 여행 전환/추가 스위처를 여는 버튼. 화살표(ArrowCircleIcon)는 이동
 * 아이콘처럼 보여서 헷갈린다는 피드백으로, 더 명확한 + 아이콘으로 새로 만듦. */
export function PlusCircleIcon({ size = 32, color = Colors.primary }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32">
      <Circle cx={16} cy={16} r={15} fill="none" stroke={color} strokeWidth={1} />
      <Line x1={16} y1={10} x2={16} y2={22} stroke={color} strokeWidth={1.6} strokeLinecap="round" />
      <Line x1={10} y1={16} x2={22} y2={16} stroke={color} strokeWidth={1.6} strokeLinecap="round" />
    </Svg>
  );
}

export function PinIcon({ size = 12, color = Colors.primary }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 16 16">
      <Path
        d="M8 1C5.24 1 3 3.24 3 6c0 3.75 5 8.5 5 8.5s5-4.75 5-8.5c0-2.76-2.24-5-5-5z"
        fill="none"
        stroke={color}
        strokeWidth={1.3}
      />
      <Circle cx={8} cy={6} r={1.8} fill={color} />
    </Svg>
  );
}

export function WalletIcon({ size = 12, color = Colors.primary }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 16 16">
      <Rect x={1.5} y={3.5} width={13} height={9} rx={1.5} fill="none" stroke={color} strokeWidth={1.3} />
      <Path d="M1.5 6.5 H14.5" stroke={color} strokeWidth={1.1} />
      <Circle cx={11.3} cy={9.3} r={1} fill={color} />
    </Svg>
  );
}

export function MoreIcon({ size = 16, color = Colors.primary }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 4 16">
      <Circle cx={2} cy={2} r={1.6} fill={color} />
      <Circle cx={2} cy={8} r={1.6} fill={color} />
      <Circle cx={2} cy={14} r={1.6} fill={color} />
    </Svg>
  );
}

export function RadioSelectedIcon({ size = 16, color = Colors.primary }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 16 16">
      <Circle cx={8} cy={8} r={7} fill="none" stroke={color} strokeWidth={1.3} />
      <Circle cx={8} cy={8} r={3.2} fill={color} />
    </Svg>
  );
}

export function CardWalletIcon({ size = 36, color = Colors.primary }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 36 32">
      <Rect x={2} y={7} width={32} height={22} rx={3} fill="none" stroke={color} strokeWidth={1.8} />
      <Path d="M2 13 H34" stroke={color} strokeWidth={1.8} />
      <Rect x={6} y={2} width={20} height={7} rx={2} fill="none" stroke={color} strokeWidth={1.6} />
    </Svg>
  );
}
