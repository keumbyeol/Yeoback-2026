import Svg, { Circle, Line, Path, Rect } from 'react-native-svg';

/**
 * Small line-icon set (react-native-svg) for the like / add-friends / like-list
 * screens. The Figma vector export wasn't available (API rate-limited), only
 * rasterized screenshots — these are hand-drawn approximations styled to match
 * the thin navy/blue outline icons seen in those screenshots.
 */
type IconProps = {
  size?: number;
  color?: string;
};

export function PersonPlusIcon({ size = 20, color = '#001F61' }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx="9.5" cy="7.5" r="3.6" stroke={color} strokeWidth={1.6} />
      <Path d="M2.5 20c0-3.6 3.1-6 7-6s7 2.4 7 6" stroke={color} strokeWidth={1.6} strokeLinecap="round" />
      <Line x1="19" y1="6" x2="19" y2="12" stroke={color} strokeWidth={1.6} strokeLinecap="round" />
      <Line x1="16" y1="9" x2="22" y2="9" stroke={color} strokeWidth={1.6} strokeLinecap="round" />
    </Svg>
  );
}

export function LinkIcon({ size = 18, color = '#001F61' }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M9.5 14.5 14.5 9.5" stroke={color} strokeWidth={1.6} strokeLinecap="round" />
      <Path d="M11 6.5 12.6 4.9a3.8 3.8 0 0 1 5.4 5.4L16 12" stroke={color} strokeWidth={1.6} strokeLinecap="round" />
      <Path d="M13 17.5 11.4 19.1a3.8 3.8 0 0 1-5.4-5.4L8 12" stroke={color} strokeWidth={1.6} strokeLinecap="round" />
    </Svg>
  );
}

export function EnvelopeIcon({ size = 16, color = '#8C9AB8' }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Rect x="2.5" y="5" width="19" height="14" rx="2.4" stroke={color} strokeWidth={1.4} />
      <Path d="M3.5 6.5 12 13l8.5-6.5" stroke={color} strokeWidth={1.4} strokeLinejoin="round" />
    </Svg>
  );
}

export function CopyIcon({ size = 16, color = '#001F61' }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Rect x="8.5" y="8.5" width="12" height="12" rx="2" stroke={color} strokeWidth={1.5} />
      <Path d="M15.5 8.5V5.5A2 2 0 0 0 13.5 3.5H5.5a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h3" stroke={color} strokeWidth={1.5} />
    </Svg>
  );
}

export function CrownIcon({ size = 16, color = '#001F61' }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M3 8.5 7.5 12 12 5l4.5 7L21 8.5 19.5 18h-15L3 8.5Z"
        fill={color}
        stroke={color}
        strokeWidth={1}
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function KebabIcon({ size = 16, color = '#001F61' }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx="12" cy="5" r="1.8" fill={color} />
      <Circle cx="12" cy="12" r="1.8" fill={color} />
      <Circle cx="12" cy="19" r="1.8" fill={color} />
    </Svg>
  );
}

export function ChevronRightIcon({ size = 14, color = '#9DB0DE' }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M8 4.5 17 12 8 19.5Z" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" fill={color} fillOpacity={0.15} />
    </Svg>
  );
}

export function FlameIcon({ size = 20, color = '#2F5FD6' }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M12 21c4 0 6.5-2.6 6.5-6 0-3-1.8-4.6-2.6-6.7-.5 1.4-1.3 2.2-2.2 2.2.6-2.7-.4-5.1-2.4-7-1 2.6-2.3 4-3.7 5.4C6.1 10.4 5.5 12 5.5 14c0 3.6 2.6 7 6.5 7Z"
        stroke={color}
        strokeWidth={1.6}
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function ClockRefreshIcon({ size = 20, color = '#2F5FD6' }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M6 5.5A7.5 7.5 0 1 1 4.6 10" stroke={color} strokeWidth={1.6} strokeLinecap="round" />
      <Path d="M4 3v4.2h4.2" stroke={color} strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" />
      <Path d="M12 8v5l3.2 1.8" stroke={color} strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

export function LocationPinIcon({ size = 20, color = '#2F5FD6' }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx="12" cy="10" r="6.5" stroke={color} strokeWidth={1.6} />
      <Circle cx="12" cy="10" r="2.2" fill={color} />
      <Path d="M12 16.5V21" stroke={color} strokeWidth={1.6} strokeLinecap="round" />
    </Svg>
  );
}
