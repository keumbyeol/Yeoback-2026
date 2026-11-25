import {
  Circle,
  Line,
  Path,
  Rect,
  Svg,
} from 'react-native-svg';

import { Colors } from '@/constants/theme';

type IconProps = {
  size?: number;
  color?: string;
};

/** Circular "filter / sort" icon button used at the top-right of planner screens. */
export function FilterIcon({
  size = 32,
  color = Colors.primary,
}: IconProps) {
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
    >
      <Circle
        cx={16}
        cy={16}
        r={15}
        fill="rgba(0,31,97,0.06)"
        stroke={color}
        strokeWidth={1}
      />

      <Line
        x1={10}
        y1={12}
        x2={22}
        y2={12}
        stroke={color}
        strokeWidth={1.5}
        strokeLinecap="round"
      />

      <Line
        x1={10}
        y1={16}
        x2={19}
        y2={16}
        stroke={color}
        strokeWidth={1.5}
        strokeLinecap="round"
      />

      <Line
        x1={10}
        y1={20}
        x2={16}
        y2={20}
        stroke={color}
        strokeWidth={1.5}
        strokeLinecap="round"
      />
    </Svg>
  );
}

/** Circular "collapse / expand" arrow icon used near the planner trip title. */
export function ArrowCircleIcon({
  size = 32,
  color = Colors.primary,
}: IconProps) {
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
    >
      <Circle
        cx={16}
        cy={16}
        r={15}
        fill="none"
        stroke={color}
        strokeWidth={1}
      />

      <Path
        d="M12 10 L20 16 L12 22"
        stroke={color}
        strokeWidth={1.6}
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

/** Circular "+" icon — 여행 전환/추가 스위처를 여는 버튼. */
export function PlusCircleIcon({
  size = 32,
  color = Colors.primary,
}: IconProps) {
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
    >
      <Circle
        cx={16}
        cy={16}
        r={15}
        fill="none"
        stroke={color}
        strokeWidth={1}
      />

      <Line
        x1={16}
        y1={10}
        x2={16}
        y2={22}
        stroke={color}
        strokeWidth={1.6}
        strokeLinecap="round"
      />

      <Line
        x1={10}
        y1={16}
        x2={22}
        y2={16}
        stroke={color}
        strokeWidth={1.6}
        strokeLinecap="round"
      />
    </Svg>
  );
}

export function PinIcon({
  size = 12,
  color = Colors.primary,
}: IconProps) {
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
    >
      <Path
        d="M8 1C5.24 1 3 3.24 3 6c0 3.75 5 8.5 5 8.5s5-4.75 5-8.5c0-2.76-2.24-5-5-5z"
        fill="none"
        stroke={color}
        strokeWidth={1.3}
      />

      <Circle
        cx={8}
        cy={6}
        r={1.8}
        fill={color}
      />
    </Svg>
  );
}

export function WalletIcon({
  size = 12,
  color = Colors.primary,
}: IconProps) {
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
    >
      <Rect
        x={1.5}
        y={3.5}
        width={13}
        height={9}
        rx={1.5}
        fill="none"
        stroke={color}
        strokeWidth={1.3}
      />

      <Path
        d="M1.5 6.5 H14.5"
        stroke={color}
        strokeWidth={1.1}
      />

      <Circle
        cx={11.3}
        cy={9.3}
        r={1}
        fill={color}
      />
    </Svg>
  );
}

export function MoreIcon({
  size = 16,
  color = Colors.primary,
}: IconProps) {
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 4 16"
    >
      <Circle cx={2} cy={2} r={1.6} fill={color} />
      <Circle cx={2} cy={8} r={1.6} fill={color} />
      <Circle cx={2} cy={14} r={1.6} fill={color} />
    </Svg>
  );
}

export function RadioSelectedIcon({
  size = 16,
  color = Colors.primary,
}: IconProps) {
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
    >
      <Circle
        cx={8}
        cy={8}
        r={7}
        fill="none"
        stroke={color}
        strokeWidth={1.3}
      />

      <Circle
        cx={8}
        cy={8}
        r={3.2}
        fill={color}
      />
    </Svg>
  );
}

export function CardWalletIcon({
  size = 36,
  color = Colors.primary,
}: IconProps) {
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 36 32"
    >
      <Rect
        x={2}
        y={7}
        width={32}
        height={22}
        rx={3}
        fill="none"
        stroke={color}
        strokeWidth={1.8}
      />

      <Path
        d="M2 13 H34"
        stroke={color}
        strokeWidth={1.8}
      />

      <Rect
        x={6}
        y={2}
        width={20}
        height={7}
        rx={2}
        fill="none"
        stroke={color}
        strokeWidth={1.6}
      />
    </Svg>
  );
}

/* =========================================================
 * ListButton 부가기능 아이콘
 * ======================================================= */

export function CompanionAddIcon({
  size = 42,
  color = Colors.primary,
}: IconProps) {
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 42 42"
    >
      <Circle
        cx={15}
        cy={13}
        r={5}
        fill="none"
        stroke={color}
        strokeWidth={1.8}
      />

      <Path
        d="M6 29 C6 24 10 21 15 21 C20 21 24 24 24 29"
        fill="none"
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
      />

      <Line
        x1={30}
        y1={13}
        x2={40}
        y2={13}
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
      />

      <Line
        x1={35}
        y1={8}
        x2={35}
        y2={18}
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
      />
    </Svg>
  );
}

export function HeartIcon({
  size = 42,
  color = Colors.primary,
}: IconProps) {
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 42 42"
    >
      <Path
        d="
          M21 34
          C19.8 32.9 8 23.8 8 15.8
          C8 11.2 11.3 8 15.5 8
          C18.1 8 20.2 9.4 21 11.4
          C21.8 9.4 23.9 8 26.5 8
          C30.7 8 34 11.2 34 15.8
          C34 23.8 22.2 32.9 21 34
          Z
        "
        fill="none"
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function MapIcon({
  size = 42,
  color = Colors.primary,
}: IconProps) {
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 42 42"
    >
      <Path
        d="M5 11 L15 7 L27 11 L37 7 V31 L27 35 L15 31 L5 35 Z"
        fill="none"
        stroke={color}
        strokeWidth={1.8}
        strokeLinejoin="round"
      />

      <Line
        x1={15}
        y1={7}
        x2={15}
        y2={31}
        stroke={color}
        strokeWidth={1.8}
      />

      <Line
        x1={27}
        y1={11}
        x2={27}
        y2={35}
        stroke={color}
        strokeWidth={1.8}
      />
    </Svg>
  );
}

export function ListIcon({
  size = 28,
  color = Colors.primary,
}: IconProps) {
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
    >
      <Line
        x1={7}
        y1={9}
        x2={25}
        y2={9}
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
      />

      <Line
        x1={7}
        y1={16}
        x2={25}
        y2={16}
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
      />

      <Line
        x1={7}
        y1={23}
        x2={21}
        y2={23}
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
      />
    </Svg>
  );
}

export function ShareIcon({
  size = 42,
  color = Colors.primary,
}: IconProps) {
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 42 42"
    >
      <Line
        x1={13}
        y1={21}
        x2={29}
        y2={13}
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
      />

      <Line
        x1={13}
        y1={21}
        x2={29}
        y2={29}
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
      />

      <Circle
        cx={10}
        cy={21}
        r={3.5}
        fill="none"
        stroke={color}
        strokeWidth={1.8}
      />

      <Circle
        cx={32}
        cy={11}
        r={3.5}
        fill="none"
        stroke={color}
        strokeWidth={1.8}
      />

      <Circle
        cx={32}
        cy={31}
        r={3.5}
        fill="none"
        stroke={color}
        strokeWidth={1.8}
      />
    </Svg>
  );
}

/* =========================================================
 * NoteCard 펼치기 / 접기 아이콘
 * ======================================================= */

/**
 * NoteCard 펼치기
 *
 * 참고 이미지처럼 둥근 사각형 안에
 * 부드러운 V 모양의 chevron을 배치한다.
 */
export function NoteCardExpandIcon({
  size = 32,
  color = Colors.primary,
}: IconProps) {
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
    >
      <Rect
        x={1}
        y={1}
        width={30}
        height={30}
        rx={9}
        fill="rgba(0,31,97,0.045)"
      />

      <Path
        d="M9.5 12.5 L16 19 L22.5 12.5"
        fill="none"
        stroke={color}
        strokeWidth={2.2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

/**
 * NoteCard 접기
 */
export function NoteCardCollapseIcon({
  size = 32,
  color = Colors.primary,
}: IconProps) {
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
    >
      <Rect
        x={1}
        y={1}
        width={30}
        height={30}
        rx={9}
        fill="rgba(0,31,97,0.045)"
      />

      <Path
        d="M9.5 19.5 L16 13 L22.5 19.5"
        fill="none"
        stroke={color}
        strokeWidth={2.2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
} 