
import { Pressable, Text, View, useWindowDimensions, type ViewStyle } from 'react-native';

type Props = {
  label: string;
  sublabel?: string;
  selected: boolean;
  onPress: () => void;
  style?: ViewStyle;
};

export function OptionButton({
  label,
  sublabel,
  selected,
  onPress,
  style,
}: Props) {
  const { width } = useWindowDimensions();
  const isMobile = width < 768;

  return (
    <Pressable
      onPress={onPress}
      className={`items-center justify-center rounded-lg border ${
        selected
          ? 'border-primary bg-primary'
          : 'border-primary bg-white'
      } ${isMobile ? 'px-2 py-2' : 'px-3 py-2.5'}`}
      style={style}
    >
      <View className="flex-row flex-wrap items-baseline justify-center">
        <Text
          className={`font-pretendard-medium ${
            isMobile ? 'text-[12px]' : 'text-[13px]'
          } ${selected ? 'text-white' : 'text-text'}`}
        >
          {label}
        </Text>

        {sublabel ? (
          <Text
            className={`font-pretendard ${
              isMobile ? 'text-[9px]' : 'text-[10px]'
            } ${selected ? 'text-white/85' : 'text-text-secondary'}`}
          >
            {' '}{sublabel}
          </Text>
        ) : null}
      </View>
    </Pressable>
  );
}
