
import {
  Image,
  Text,
  View,
  type ImageSourcePropType,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { Colors } from '@/constants/theme';

type Props = {
  image: ImageSourcePropType;
  label: string;
  style?: StyleProp<ViewStyle>;
};

export function GuideCard({ image, label, style }: Props) {
  return (
    <View
      className="overflow-hidden rounded-[10px] bg-white"
      style={[
        {
          boxShadow: '0px 4px 12px rgba(0, 31, 97, 0.12)',
        },
        style,
      ]}
    >
      <Image
        source={image}
        className="h-[121px] w-full"
        resizeMode="cover"
      />

      <View className="flex-1 items-center justify-center">
        <Text
          className="text-center font-pretendard-semibold text-[18px]"
          style={{ color: Colors.primary }}
        >
          {label}
        </Text>
      </View>
    </View>
  );
}
