import { Circle, Line, Path, Rect, Svg } from 'react-native-svg';
import type { StyleProp, ViewStyle } from 'react-native';

/**
 * Small line-icon set used by My Page / Settings / Budget.
 * Hand-drawn approximations (Figma vector export wasn't available — only
 * rasterized screenshots were provided), styled to match the thin navy
 * outline icons seen in those screens.
 */
export type IconProps = {
  size?: number;
  color?: string;
  style?: StyleProp<ViewStyle>;
};

const STROKE = 1.6;

export function IconGear({ size = 24, color = '#001F61', style }: IconProps) {
  const teeth = Array.from({ length: 8 }, (_, i) => (i * 360) / 8);
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={style}>
      <Circle cx={12} cy={12} r={3.6} stroke={color} strokeWidth={STROKE} />
      {teeth.map((deg) => {
        const rad = (deg * Math.PI) / 180;
        const x1 = 12 + 6 * Math.sin(rad);
        const y1 = 12 - 6 * Math.cos(rad);
        const x2 = 12 + 9 * Math.sin(rad);
        const y2 = 12 - 9 * Math.cos(rad);
        return (
          <Line key={deg} x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth={STROKE} strokeLinecap="round" />
        );
      })}
    </Svg>
  );
}

export function IconBriefcase({ size = 24, color = '#001F61', style }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={style}>
      <Rect x={3} y={7.5} width={18} height={12} rx={2} stroke={color} strokeWidth={STROKE} />
      <Path
        d="M9 7.5V5.8a1.5 1.5 0 0 1 1.5-1.5h3A1.5 1.5 0 0 1 15 5.8V7.5"
        stroke={color}
        strokeWidth={STROKE}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Line x1={3} y1={13} x2={21} y2={13} stroke={color} strokeWidth={STROKE} />
    </Svg>
  );
}

export function IconFileText({ size = 24, color = '#001F61', style }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={style}>
      <Path
        d="M6.5 3h7l4 4v13a1 1 0 0 1-1 1h-10a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z"
        stroke={color}
        strokeWidth={STROKE}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path d="M13.5 3v4h4" stroke={color} strokeWidth={STROKE} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

export function IconMoreHorizontal({ size = 24, color = '#001F61', style }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={style}>
      <Circle cx={4.5} cy={12} r={1.7} fill={color} />
      <Circle cx={12} cy={12} r={1.7} fill={color} />
      <Circle cx={19.5} cy={12} r={1.7} fill={color} />
    </Svg>
  );
}

export function IconCamera({ size = 24, color = '#001F61', style }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={style}>
      <Path
        d="M8.5 6.5 9.8 4h4.4l1.3 2.5H20a2 2 0 0 1 2 2V18a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8.5a2 2 0 0 1 2-2h4.5z"
        stroke={color}
        strokeWidth={STROKE}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Circle cx={12} cy={13} r={3.4} stroke={color} strokeWidth={STROKE} />
    </Svg>
  );
}

export function IconBed({ size = 24, color = '#001F61', style }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={style}>
      <Path
        d="M2 17V8a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v3"
        stroke={color}
        strokeWidth={STROKE}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M2 17h20v-4a2 2 0 0 0-2-2H8"
        stroke={color}
        strokeWidth={STROKE}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path d="M2 20v-3M22 20v-3" stroke={color} strokeWidth={STROKE} strokeLinecap="round" />
    </Svg>
  );
}

export function IconUtensils({ size = 24, color = '#001F61', style }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={style}>
      <Path
        d="M6 2v6a2 2 0 0 0 4 0V2M8 2v20M6 2v4M10 2v4"
        stroke={color}
        strokeWidth={STROKE}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M17 2c-2.2 0-4 2.2-4 5s1.8 5 4 5 4-2.2 4-5-1.8-5-4-5z"
        stroke={color}
        strokeWidth={STROKE}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path d="M17 12v10" stroke={color} strokeWidth={STROKE} strokeLinecap="round" />
    </Svg>
  );
}

export function IconCar({ size = 24, color = '#001F61', style }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={style}>
      <Path
        d="M3.5 13.5 5 8.8A2 2 0 0 1 6.9 7.4h10.2a2 2 0 0 1 1.9 1.4l1.5 4.7"
        stroke={color}
        strokeWidth={STROKE}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Rect x={2} y={13.5} width={20} height={5} rx={1.6} stroke={color} strokeWidth={STROKE} />
      <Circle cx={7} cy={19} r={1.5} stroke={color} strokeWidth={STROKE} />
      <Circle cx={17} cy={19} r={1.5} stroke={color} strokeWidth={STROKE} />
    </Svg>
  );
}

// IconChevronDown / IconChevronRight were hand-drawn duplicates of the same
// chevron concept defined in search/like/planner icon sets. Consolidated to
// SharedIcons; kept as re-exports here (same names) for backwards compat.
export { ChevronDownIcon as IconChevronDown, ChevronRightIcon as IconChevronRight } from './SharedIcons';

export function IconPlus({ size = 24, color = '#001F61', style }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={style}>
      <Line x1={12} y1={5} x2={12} y2={19} stroke={color} strokeWidth={1.8} strokeLinecap="round" />
      <Line x1={5} y1={12} x2={19} y2={12} stroke={color} strokeWidth={1.8} strokeLinecap="round" />
    </Svg>
  );
}

export function IconBell({
  size = 24,
  color = '#001F61',
  style,
}: IconProps) {
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      style={style}
    >
      <Path
        d="
          M6.5 9.5
          C6.5 6.2 8.7 4 12 4
          C15.3 4 17.5 6.2 17.5 9.5
          V13.2
          C17.5 14.3 17.9 15.4 18.6 16.3
          L19.5 17.5
          H4.5
          L5.4 16.3
          C6.1 15.4 6.5 14.3 6.5 13.2
          V9.5
        "
        stroke={color}
        strokeWidth={STROKE}
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      <Path
        d="
          M9.5 19
          C9.8 20.2 10.7 21 12 21
          C13.3 21 14.2 20.2 14.5 19
        "
        stroke={color}
        strokeWidth={STROKE}
        strokeLinecap="round"
      />

      <Path
        d="M10.3 4 C10.5 2.9 11.1 2.4 12 2.4 C12.9 2.4 13.5 2.9 13.7 4"
        stroke={color}
        strokeWidth={STROKE}
        strokeLinecap="round"
      />
    </Svg>
  );
}
