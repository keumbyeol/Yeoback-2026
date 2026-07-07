import { Pressable, type ViewStyle } from 'react-native';

import { Colors } from '@/constants/theme';

import { CloseIcon } from './icons';

type Props = {
  onPress: () => void;
  style?: ViewStyle;
};

/** Small X close button used in the top-right corner of the modal-sized
 * search screens (filters, location picker, reservation list). */
export function ModalCloseButton({ onPress, style }: Props) {
  return (
    <Pressable
      onPress={onPress}
      style={[{ width: 28, height: 28, alignItems: 'center', justifyContent: 'center' }, style]}
    >
      <CloseIcon size={16} color={Colors.primaryMuted} />
    </Pressable>
  );
}
