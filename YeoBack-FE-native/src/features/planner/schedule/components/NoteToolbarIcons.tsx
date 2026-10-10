import { Circle, Line, Path, Rect, Svg } from 'react-native-svg';

import { Colors } from '@/constants/theme';

const stroke = Colors.primary;

/** Bulleted-list icon: a column of dots beside horizontal lines. */
export function BulletListIcon({ size = 16 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 18 18">
      <Circle cx={2} cy={4} r={1.4} fill={stroke} />
      <Circle cx={2} cy={9} r={1.4} fill={stroke} />
      <Circle cx={2} cy={14} r={1.4} fill={stroke} />
      <Line x1={6} y1={4} x2={16} y2={4} stroke={stroke} strokeWidth={1.4} strokeLinecap="round" />
      <Line x1={6} y1={9} x2={16} y2={9} stroke={stroke} strokeWidth={1.4} strokeLinecap="round" />
      <Line x1={6} y1={14} x2={16} y2={14} stroke={stroke} strokeWidth={1.4} strokeLinecap="round" />
    </Svg>
  );
}

/** Numbered-list icon: 1/2/3 markers beside horizontal lines. */
export function NumberedListIcon({ size = 16 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 18 18">
      <Line x1={6} y1={4} x2={16} y2={4} stroke={stroke} strokeWidth={1.4} strokeLinecap="round" />
      <Line x1={6} y1={9} x2={16} y2={9} stroke={stroke} strokeWidth={1.4} strokeLinecap="round" />
      <Line x1={6} y1={14} x2={16} y2={14} stroke={stroke} strokeWidth={1.4} strokeLinecap="round" />
      <Path d="M1.5 3 h1.2 v3" stroke={stroke} strokeWidth={0.9} fill="none" strokeLinecap="round" />
      <Path d="M1.2 8.3 h1.6 l-1.6 1.7 h1.8" stroke={stroke} strokeWidth={0.9} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <Path d="M1.2 13 h1.6 v1 h-1.6 v1.2 h1.6" stroke={stroke} strokeWidth={0.9} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

/** Checklist icon: a checked box beside a horizontal line. */
export function ChecklistIcon({ size = 16 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 18 18">
      <Rect x={1} y={5} width={8} height={8} rx={1.6} fill="none" stroke={stroke} strokeWidth={1.3} />
      <Path d="M2.8 9 l1.8 1.8 l3.2 -3.6" stroke={stroke} strokeWidth={1.2} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <Line x1={12} y1={9} x2={17} y2={9} stroke={stroke} strokeWidth={1.4} strokeLinecap="round" />
    </Svg>
  );
}

/** Paragraph-alignment icon: stacked lines of varying width. */
export function AlignIcon({ size = 16 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 18 18">
      <Line x1={1} y1={4} x2={17} y2={4} stroke={stroke} strokeWidth={1.4} strokeLinecap="round" />
      <Line x1={1} y1={9} x2={12} y2={9} stroke={stroke} strokeWidth={1.4} strokeLinecap="round" />
      <Line x1={1} y1={14} x2={15} y2={14} stroke={stroke} strokeWidth={1.4} strokeLinecap="round" />
    </Svg>
  );
}

/** Link icon: two interlocked chain ovals. */
export function LinkIcon({ size = 16 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 18 18">
      <Path
        d="M7 11 L11 7 M6 12 a3 3 0 0 1 0 -4.2 l1.6 -1.6 a3 3 0 0 1 4.2 0"
        stroke={stroke}
        strokeWidth={1.4}
        fill="none"
        strokeLinecap="round"
      />
      <Path
        d="M11 7 a3 3 0 0 1 0 4.2 l-1.6 1.6 a3 3 0 0 1 -4.2 0"
        stroke={stroke}
        strokeWidth={1.4}
        fill="none"
        strokeLinecap="round"
      />
    </Svg>
  );
}

/** Table icon: a 2x2 grid. */
export function TableIcon({ size = 16 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 18 18">
      <Rect x={1} y={2} width={16} height={14} rx={1.5} fill="none" stroke={stroke} strokeWidth={1.3} />
      <Line x1={1} y1={9} x2={17} y2={9} stroke={stroke} strokeWidth={1.1} />
      <Line x1={9} y1={2} x2={9} y2={16} stroke={stroke} strokeWidth={1.1} />
    </Svg>
  );
}

/** Image icon: a frame with a mountain glyph. */
export function ImageGlyphIcon({ size = 16 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 18 18">
      <Rect x={1} y={2} width={16} height={14} rx={1.5} fill="none" stroke={stroke} strokeWidth={1.3} />
      <Path d="M3 13 L7 8 L10 11 L13 6 L15.5 13" stroke={stroke} strokeWidth={1.3} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <Circle cx={6} cy={5.5} r={1.1} fill={stroke} />
    </Svg>
  );
}

export function MinusIcon({ size = 16 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 18 18">
      <Line x1={2} y1={9} x2={16} y2={9} stroke={stroke} strokeWidth={1.6} strokeLinecap="round" />
    </Svg>
  );
}
