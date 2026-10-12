
import { Pressable, Text, type ViewStyle } from 'react-native';

type Props = {
  index: number;
  label: string;
  style?: ViewStyle;
  selected?: boolean;
  onPress?: () => void;
};

export function LocationResultRow({
  index,
  label,
  style,
  selected = false,
  onPress,
}: Props) {
  return (
    <Pressable
      style={style}
      onPress={onPress}
      className="w-full justify-center py-2"
    >
      <Text
        className={`text-[18px] ${
          selected
            ? 'font-pretendard-semibold text-[#3B6FD4]'
            : 'font-pretendard-medium text-text'
        }`}
      >
        {index}. {label}
      </Text>
    </Pressable>
  );
}
