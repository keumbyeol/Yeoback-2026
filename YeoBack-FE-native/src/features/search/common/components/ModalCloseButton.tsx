
import { Pressable, type ViewStyle } from 'react-native';

import { CloseIcon } from './icons';

type Props = {
  onPress: () => void;
  style?: ViewStyle;
};

export function ModalCloseButton({ onPress, style }: Props) {
  return (
    <Pressable
      onPress={onPress}
      hitSlop={8}
      className="h-7 w-7 items-center justify-center"
      style={style}
    >
      <CloseIcon size={16} color="#A0AEC0" />
    </Pressable>
  );
}
