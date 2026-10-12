
import { Pressable, Text, View, type ViewStyle } from 'react-native';

type Props = {
  name: string;
  logoText: string;
  logoColor: string;
  logoTextColor?: string;
  style?: ViewStyle;
  selected?: boolean;
  onPress?: () => void;
};

export function ReservationSiteRow({
  name,
  logoText,
  logoColor,
  logoTextColor = '#FFFFFF',
  style,
  selected = false,
  onPress,
}: Props) {
  return (
    <Pressable
      onPress={onPress}
      className="w-full flex-row items-center gap-4 py-1"
      style={style}
    >
      <View
        className={`h-12 w-12 shrink-0 items-center justify-center rounded-[10px] border ${
          selected
            ? 'border-2 border-[#3B6FD4]'
            : 'border-[#E5E9EF]'
        }`}
        style={{ backgroundColor: logoColor }}
      >
        <Text
          className="font-pretendard-semibold text-[11px]"
          style={{ color: logoTextColor }}
          numberOfLines={1}
          adjustsFontSizeToFit
        >
          {logoText}
        </Text>
      </View>

      <Text
        className={`min-w-0 flex-1 text-right text-[16px] ${
          selected
            ? 'font-pretendard-semibold text-[#3B6FD4]'
            : 'font-pretendard-medium text-text'
        }`}
        numberOfLines={2}
      >
        {name}
      </Text>
    </Pressable>
  );
}
