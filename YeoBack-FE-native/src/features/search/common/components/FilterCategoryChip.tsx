
import { Pressable, Text, type ViewStyle } from 'react-native';

type Props = {
  label: string;
  caption: string;
  active?: boolean;
  width?: number;
  height?: number;
  style?: ViewStyle;
};

export function FilterCategoryChip({
  label,
  caption,
  active = false,
  width = 68,
  height = 50,
  style,
}: Props) {
  return (
    <Pressable
      className={`min-w-0 items-center justify-center gap-0.5 rounded-[10px] border px-1 ${
        active
          ? 'border-[#173C76] bg-[#E7F1FF]'
          : 'border-[#D8E0EC] bg-white'
      }`}
      style={[{ width, height }, style]}
    >
      <Text
        className="max-w-full text-center font-pretendard-medium text-[13px] text-text"
        numberOfLines={1}
        adjustsFontSizeToFit
      >
        {label}
      </Text>

      <Text
        className="max-w-full text-center font-pretendard-regular text-[9px] text-text-secondary"
        numberOfLines={1}
        adjustsFontSizeToFit
      >
        {caption}
      </Text>
    </Pressable>
  );
}
