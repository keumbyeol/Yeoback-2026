import Svg, { Circle, Line, Path, Polygon, Rect } from 'react-native-svg';

type IconProps = {
  size?: number;
  color?: string;
};

/** Small hand-drawn icon set (react-native-svg) approximating the Figma glyphs
 * used across the search screens. No new icon-font dependency required. */

export function SearchIcon({ size = 20, color = '#001F61' }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx="10.5" cy="10.5" r="6.5" stroke={color} strokeWidth={2} />
      <Line x1="15.4" y1="15.4" x2="21" y2="21" stroke={color} strokeWidth={2} strokeLinecap="round" />
    </Svg>
  );
}

export function StarIcon({ size = 14, color = '#FFC107' }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Polygon
        points="12,2 14.9,8.6 22,9.3 16.6,13.9 18.2,21 12,17.3 5.8,21 7.4,13.9 2,9.3 9.1,8.6"
        fill={color}
        stroke={color}
        strokeWidth={1}
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function WifiIcon({ size = 14, color = '#001F61' }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M2 8.5a15 15 0 0 1 20 0" stroke={color} strokeWidth={1.6} strokeLinecap="round" fill="none" />
      <Path d="M5.5 12.5a10 10 0 0 1 13 0" stroke={color} strokeWidth={1.6} strokeLinecap="round" fill="none" />
      <Path d="M9 16.3a5 5 0 0 1 6 0" stroke={color} strokeWidth={1.6} strokeLinecap="round" fill="none" />
      <Circle cx="12" cy="19.5" r="1.3" fill={color} />
    </Svg>
  );
}

export function ParkingIcon({ size = 14, color = '#001F61' }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Rect x="3" y="3" width="18" height="18" rx="4" stroke={color} strokeWidth={1.6} fill="none" />
      <Path
        d="M9.5 17V7h3.4a3 3 0 0 1 0 6H9.5"
        stroke={color}
        strokeWidth={1.6}
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
    </Svg>
  );
}

export function RestaurantIcon({ size = 14, color = '#001F61' }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M7 2v8a2 2 0 0 0 4 0V2" stroke={color} strokeWidth={1.5} strokeLinecap="round" fill="none" />
      <Line x1="9" y1="2" x2="9" y2="22" stroke={color} strokeWidth={1.5} strokeLinecap="round" />
      <Path
        d="M17 2c-1.7 0-3 1.8-3 4v4c0 1.3 0.8 2.3 2 2.7V22"
        stroke={color}
        strokeWidth={1.5}
        strokeLinecap="round"
        fill="none"
      />
    </Svg>
  );
}

export function PlaneIcon({ size = 18, color = '#001F61' }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M2 15.5l8-2.5 3.5-9c0.3-0.8 1.5-0.8 1.7 0.1l1.3 8 5.3 3-0.4 1.5-5.9-1.3-3.6 5 2 3-1.2 1-3.4-3-3-1-1.3 2-1.3-0.3 0.6-2.9-3.4-1 0.6-2.5Z"
        fill={color}
      />
    </Svg>
  );
}

/** 기차 아이콘 — 항공권 화면을 버스/기차 화면으로 바꾸면서 비행기 아이콘 대신 씀 */
export function TrainIcon({ size = 18, color = '#001F61' }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Rect x="5" y="3" width="14" height="13" rx="4" stroke={color} strokeWidth={1.6} fill="none" />
      <Line x1="5" y1="10" x2="19" y2="10" stroke={color} strokeWidth={1.6} />
      <Circle cx="8.5" cy="13" r="1.1" fill={color} />
      <Circle cx="15.5" cy="13" r="1.1" fill={color} />
      <Path d="M8 16.5l-2.5 4M16 16.5l2.5 4" stroke={color} strokeWidth={1.6} strokeLinecap="round" />
    </Svg>
  );
}

export function PersonIcon({ size = 14, color = '#001F61' }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx="12" cy="8" r="4" stroke={color} strokeWidth={1.6} fill="none" />
      <Path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7" stroke={color} strokeWidth={1.6} strokeLinecap="round" fill="none" />
    </Svg>
  );
}

export function CheckboxIcon({ size = 14, color = '#001F61', checked = false }: IconProps & { checked?: boolean }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Rect x="3" y="3" width="18" height="18" rx="4" stroke={color} strokeWidth={1.6} fill={checked ? color : 'none'} />
      {checked && (
        <Path d="M7 12.5l3.2 3.2L17 8.5" stroke="#fff" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      )}
    </Svg>
  );
}

export function PlusIcon({ size = 12, color = '#001F61' }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Line x1="12" y1="4" x2="12" y2="20" stroke={color} strokeWidth={2.2} strokeLinecap="round" />
      <Line x1="4" y1="12" x2="20" y2="12" stroke={color} strokeWidth={2.2} strokeLinecap="round" />
    </Svg>
  );
}

export function ArrowUpRightIcon({ size = 12, color = '#001F61' }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Line x1="6" y1="18" x2="18" y2="6" stroke={color} strokeWidth={2} strokeLinecap="round" />
      <Path d="M9 6h9v9" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </Svg>
  );
}

export function CloseIcon({ size = 16, color = '#001F61' }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Line x1="5" y1="5" x2="19" y2="19" stroke={color} strokeWidth={2} strokeLinecap="round" />
      <Line x1="19" y1="5" x2="5" y2="19" stroke={color} strokeWidth={2} strokeLinecap="round" />
    </Svg>
  );
}

export function FireIcon({ size = 20, color = '#001F61' }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M12 2c1 3-3 4-3 8a3 3 0 0 0 6 0c1 1 1.5 2.3 1.5 3.5a4.5 4.5 0 0 1-9 0C7.5 9 9 6 12 2Z"
        stroke={color}
        strokeWidth={1.6}
        fill="none"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function DocumentIcon({ size = 20, color = '#001F61' }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Rect x="5" y="3" width="14" height="18" rx="2" stroke={color} strokeWidth={1.6} fill="none" />
      <Line x1="8.5" y1="8" x2="15.5" y2="8" stroke={color} strokeWidth={1.4} strokeLinecap="round" />
      <Line x1="8.5" y1="12" x2="15.5" y2="12" stroke={color} strokeWidth={1.4} strokeLinecap="round" />
      <Line x1="8.5" y1="16" x2="12.5" y2="16" stroke={color} strokeWidth={1.4} strokeLinecap="round" />
    </Svg>
  );
}
