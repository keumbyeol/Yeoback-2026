import {
  Circle,
  Line,
  Path,
  Rect,
  Svg,
} from 'react-native-svg';

import type {
  StyleProp,
  ViewStyle,
} from 'react-native';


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


// =============================================================================
// Gear
// =============================================================================

export function IconGear({
  size = 24,
  color = '#001F61',
  style,
}: IconProps) {

  const teeth =
    Array.from(
      {
        length: 8,
      },
      (_, i) =>
        (i * 360) / 8,
    );


  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      style={style}
    >

      <Circle
        cx={12}
        cy={12}
        r={3.6}
        stroke={color}
        strokeWidth={STROKE}
      />


      {teeth.map(
        deg => {

          const rad =
            (deg * Math.PI) / 180;

          const x1 =
            12 + 6 * Math.sin(rad);

          const y1 =
            12 - 6 * Math.cos(rad);

          const x2 =
            12 + 9 * Math.sin(rad);

          const y2 =
            12 - 9 * Math.cos(rad);


          return (
            <Line
              key={deg}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke={color}
              strokeWidth={STROKE}
              strokeLinecap="round"
            />
          );
        },
      )}

    </Svg>
  );
}


// =============================================================================
// Briefcase
// =============================================================================

export function IconBriefcase({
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

      <Rect
        x={3}
        y={7.5}
        width={18}
        height={12}
        rx={2}
        stroke={color}
        strokeWidth={STROKE}
      />


      <Path
        d="M9 7.5V5.8a1.5 1.5 0 0 1 1.5-1.5h3A1.5 1.5 0 0 1 15 5.8V7.5"
        stroke={color}
        strokeWidth={STROKE}
        strokeLinecap="round"
        strokeLinejoin="round"
      />


      <Line
        x1={3}
        y1={13}
        x2={21}
        y2={13}
        stroke={color}
        strokeWidth={STROKE}
      />

    </Svg>
  );
}


// =============================================================================
// File Text
// =============================================================================

export function IconFileText({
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
        d="M6.5 3h7l4 4v13a1 1 0 0 1-1 1h-10a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z"
        stroke={color}
        strokeWidth={STROKE}
        strokeLinecap="round"
        strokeLinejoin="round"
      />


      <Path
        d="M13.5 3v4h4"
        stroke={color}
        strokeWidth={STROKE}
        strokeLinecap="round"
        strokeLinejoin="round"
      />

    </Svg>
  );
}


// =============================================================================
// More Horizontal
// =============================================================================

export function IconMoreHorizontal({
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

      <Circle
        cx={4.5}
        cy={12}
        r={1.7}
        fill={color}
      />

      <Circle
        cx={12}
        cy={12}
        r={1.7}
        fill={color}
      />

      <Circle
        cx={19.5}
        cy={12}
        r={1.7}
        fill={color}
      />

    </Svg>
  );
}


// =============================================================================
// Camera
// =============================================================================

export function IconCamera({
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
        d="M8.5 6.5 9.8 4h4.4l1.3 2.5H20a2 2 0 0 1 2 2V18a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8.5a2 2 0 0 1 2-2h4.5z"
        stroke={color}
        strokeWidth={STROKE}
        strokeLinecap="round"
        strokeLinejoin="round"
      />


      <Circle
        cx={12}
        cy={13}
        r={3.4}
        stroke={color}
        strokeWidth={STROKE}
      />

    </Svg>
  );
}


// =============================================================================
// Bed
// =============================================================================

export function IconBed({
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


      <Path
        d="M2 20v-3M22 20v-3"
        stroke={color}
        strokeWidth={STROKE}
        strokeLinecap="round"
      />

    </Svg>
  );
}


// =============================================================================
// Utensils
// =============================================================================

export function IconUtensils({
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


      <Path
        d="M17 12v10"
        stroke={color}
        strokeWidth={STROKE}
        strokeLinecap="round"
      />

    </Svg>
  );
}


// =============================================================================
// Car
// =============================================================================

export function IconCar({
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
        d="M3.5 13.5 5 8.8A2 2 0 0 1 6.9 7.4h10.2a2 2 0 0 1 1.9 1.4l1.5 4.7"
        stroke={color}
        strokeWidth={STROKE}
        strokeLinecap="round"
        strokeLinejoin="round"
      />


      <Rect
        x={2}
        y={13.5}
        width={20}
        height={5}
        rx={1.6}
        stroke={color}
        strokeWidth={STROKE}
      />


      <Circle
        cx={7}
        cy={19}
        r={1.5}
        stroke={color}
        strokeWidth={STROKE}
      />


      <Circle
        cx={17}
        cy={19}
        r={1.5}
        stroke={color}
        strokeWidth={STROKE}
      />

    </Svg>
  );
}


// =============================================================================
// Chevron
// =============================================================================

export {
  ChevronDownIcon as IconChevronDown,
  ChevronRightIcon as IconChevronRight,
} from './SharedIcons';


// =============================================================================
// Plus
// =============================================================================

export function IconPlus({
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

      <Line
        x1={12}
        y1={5}
        x2={12}
        y2={19}
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
      />


      <Line
        x1={5}
        y1={12}
        x2={19}
        y2={12}
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
      />

    </Svg>
  );
}


// =============================================================================
// Bell
//
// 다른 아이콘보다 조금 더 가늘고,
// 전체적으로 둥근 형태의 알림 종
// =============================================================================

export function IconBell({
  size = 24,
  color = '#003078',
  style,
}: IconProps) {

  const BELL_STROKE =
    1.15;


  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      style={style}
    >

      {/* ===============================================================
          위쪽 고리
      =============================================================== */}

      <Path
        d="
          M10.4 4.4
          V3.7
          C10.4 2.75 11.1 2.1 12 2.1
          C12.9 2.1 13.6 2.75 13.6 3.7
          V4.4
        "
        stroke={color}
        strokeWidth={BELL_STROKE}
        strokeLinecap="round"
        strokeLinejoin="round"
      />


      {/* ===============================================================
          둥근 종 몸통
      =============================================================== */}

      <Path
        d="
          M12 4.2

          C8.65 4.2
          6.35 6.75
          6.35 10.15

          V13.85

          C6.35 15.05
          5.95 16.05
          5.15 16.85

          L4.75 17.25

          C4.35 17.65
          4.65 18.3
          5.25 18.3

          H18.75

          C19.35 18.3
          19.65 17.65
          19.25 17.25

          L18.85 16.85

          C18.05 16.05
          17.65 15.05
          17.65 13.85

          V10.15

          C17.65 6.75
          15.35 4.2
          12 4.2
        "
        stroke={color}
        strokeWidth={BELL_STROKE}
        strokeLinecap="round"
        strokeLinejoin="round"
      />


      {/* ===============================================================
          아래쪽 둥근 추
      =============================================================== */}

      <Path
        d="
          M9.75 18.45

          C9.95 19.9
          10.75 20.75
          12 20.75

          C13.25 20.75
          14.05 19.9
          14.25 18.45
        "
        stroke={color}
        strokeWidth={BELL_STROKE}
        strokeLinecap="round"
        strokeLinejoin="round"
      />

    </Svg>
  );
}