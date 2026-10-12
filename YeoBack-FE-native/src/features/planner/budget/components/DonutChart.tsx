
import { Text, View } from 'react-native';
import { Circle, G, Svg } from 'react-native-svg';

export type DonutSegment = {
  label: string;
  value: number;
  color: string;
};

type Props = {
  data: DonutSegment[];
  size: number;
  strokeWidth?: number;
  centerLabel?: string;
  centerLabelColor?: string;
};

export function DonutChart({
  data,
  size,
  strokeWidth = 34,
  centerLabel,
  centerLabelColor = '#001F61',
}: Props) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const total = data.reduce((sum, d) => sum + d.value, 0) || 1;

  let cumulative = 0;

  const segments = data.map((seg) => {
    const segLength = (seg.value / total) * circumference;
    const dashOffset = -cumulative;

    cumulative += segLength;

    return {
      ...seg,
      segLength,
      dashOffset,
    };
  });

  return (
    <View
      className="items-center justify-center"
      style={{
        width: size,
        height: size,
      }}
    >
      <Svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        style={{
          position: 'absolute',
        }}
      >
        <G transform={`rotate(-90, ${size / 2}, ${size / 2})`}>
          {segments.map((seg) => (
            <Circle
              key={seg.label}
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="none"
              stroke={seg.color}
              strokeWidth={strokeWidth}
              strokeDasharray={`${seg.segLength} ${circumference - seg.segLength}`}
              strokeDashoffset={seg.dashOffset}
            />
          ))}
        </G>
      </Svg>

      {centerLabel ? (
        <Text
          className="font-pretendard-regular text-[16px]"
          style={{
            color: centerLabelColor,
          }}
        >
          {centerLabel}
        </Text>
      ) : null}
    </View>
  );
}
