import type { StyleProp, ViewStyle } from 'react-native';
import { Circle, Line, Path, Rect, Svg } from 'react-native-svg';

/**
 * Shared icon set consolidated from the per-domain icon files
 * (src/components/{common,search,like,planner}/*icons.tsx).
 *
 * Several of these screens were built independently by different agents who
 * each hand-drew their own small SVG icon set, resulting in the same visual
 * concept (heart, pin, chevron, etc.) being defined multiple times with
 * near-identical paths. This file holds a single canonical implementation
 * per genuinely-duplicated icon concept so there is one source of truth.
 *
 * Icons that only *look* similarly named but are visually distinct (e.g. a
 * filled-triangle "chevron" vs an outline caret, or a pin with a solid center
 * dot vs a hollow ring) were intentionally left in their original domain
 * files rather than merged here.
 */
export type IconProps = {
  size?: number;
  color?: string;
  style?: StyleProp<ViewStyle>;
};

export function HeartIcon({ size = 16, color = '#001F61', style, filled = false }: IconProps & { filled?: boolean }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={style}>
      <Path
        d="M12 20.5s-7.5-4.6-10-9.2C0.3 8 2 4.5 5.6 4.1c2-0.2 3.7 0.8 4.9 2.4h1c1.2-1.6 2.9-2.6 4.9-2.4C20 4.5 21.7 8 22 11.3c-2.5 4.6-10 9.2-10 9.2Z"
        stroke={color}
        strokeWidth={1.6}
        fill={filled ? color : 'transparent'}
      />
    </Svg>
  );
}

export function PinIcon({ size = 12, color = '#8A8A8A', style }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={style}>
      <Path
        d="M12 21s-7-6.2-7-11.5C5 5.4 8.1 2 12 2s7 3.4 7 7.5C19 14.8 12 21 12 21Z"
        stroke={color}
        strokeWidth={1.6}
        fill="none"
      />
      <Circle cx={12} cy={9.5} r={2.4} stroke={color} strokeWidth={1.6} fill="none" />
    </Svg>
  );
}

export function SlidersIcon({ size = 20, color = '#001F61', style }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={style}>
      <Line x1={3} y1={7} x2={21} y2={7} stroke={color} strokeWidth={1.6} strokeLinecap="round" />
      <Line x1={3} y1={12} x2={21} y2={12} stroke={color} strokeWidth={1.6} strokeLinecap="round" />
      <Line x1={3} y1={17} x2={21} y2={17} stroke={color} strokeWidth={1.6} strokeLinecap="round" />
      <Circle cx={8} cy={7} r={2.1} fill="#fff" stroke={color} strokeWidth={1.6} />
      <Circle cx={16} cy={12} r={2.1} fill="#fff" stroke={color} strokeWidth={1.6} />
      <Circle cx={10} cy={17} r={2.1} fill="#fff" stroke={color} strokeWidth={1.6} />
    </Svg>
  );
}

export function ChevronDownIcon({ size = 24, color = '#001F61', style }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={style}>
      <Path d="M6 9l6 6 6-6" stroke={color} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

export function ChevronRightIcon({ size = 24, color = '#001F61', style }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={style}>
      <Path d="M9 6l6 6-6 6" stroke={color} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

export function RefreshIcon({ size = 14, color = '#001F61', style }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={style}>
      <Path
        d="M4 12a8 8 0 0 1 14-5.3M20 12a8 8 0 0 1-14 5.3"
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
        fill="none"
      />
      <Path d="M18 3v4h-4" stroke={color} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <Path d="M6 21v-4h4" stroke={color} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </Svg>
  );
}

export function ClockIcon({ size = 14, color = '#8A8A8A', style }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={style}>
      <Circle cx={12} cy={12} r={9} stroke={color} strokeWidth={1.6} fill="none" />
      <Path d="M12 7v5.5l3.5 2" stroke={color} strokeWidth={1.6} strokeLinecap="round" fill="none" />
    </Svg>
  );
}

export function CalendarIcon({ size = 14, color = '#001F61', style }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={style}>
      <Rect x={3} y={5} width={18} height={16} rx={2} stroke={color} strokeWidth={1.6} fill="none" />
      <Line x1={3} y1={9.5} x2={21} y2={9.5} stroke={color} strokeWidth={1.6} />
      <Line x1={8} y1={2.5} x2={8} y2={6.5} stroke={color} strokeWidth={1.6} strokeLinecap="round" />
      <Line x1={16} y1={2.5} x2={16} y2={6.5} stroke={color} strokeWidth={1.6} strokeLinecap="round" />
    </Svg>
  );
}
