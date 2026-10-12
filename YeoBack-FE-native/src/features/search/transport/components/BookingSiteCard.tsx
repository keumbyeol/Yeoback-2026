
import { Linking, Pressable, Text, View, type ViewStyle } from 'react-native';

import { ArrowUpRightIcon } from '../../common/components/icons';

type Props = {
  brand: string;
  color: string;
  url: string;
  width?: number;
  height?: number;
  fontSize?: number;
  style?: ViewStyle;
};

export function BookingSiteCard({
  brand,
  color,
  url,
  width,
  height = 100,
  fontSize = 21,
  style,
}: Props) {
  return (
    <View
      className="min-w-0 items-center justify-center gap-3 rounded-[10px] border border-[#D8E0EC] bg-white px-3 py-3"
      style={[
        {
          width: width ?? '100%',
          minHeight: height,
        },
        style,
      ]}
    >
      <Text
        className="max-w-full text-center font-pretendard-semibold"
        style={{ fontSize, color }}
        numberOfLines={2}
      >
        {brand}
      </Text>

      <Pressable
        onPress={() => Linking.openURL(url)}
        className="flex-row items-center justify-center gap-1 rounded-md bg-[#E7F1FF] px-3 py-[5px]"
      >
        <Text className="font-pretendard-regular text-[12px] text-text">
          사이트 방문
        </Text>

        <ArrowUpRightIcon size={11} color="#173C76" />
      </Pressable>
    </View>
  );
}
