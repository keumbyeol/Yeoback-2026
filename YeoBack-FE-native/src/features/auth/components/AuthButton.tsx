
import {
  Pressable,
  Text,
  type ViewStyle,
} from 'react-native';

type Props = {
  label: string;
  variant: 'filled' | 'outline';
  onPress?: () => void;
  style?: ViewStyle;
  disabled?: boolean;
};

export function AuthButton({
  label,
  variant,
  onPress,
  style,
  disabled = false,
}: Props) {
  const isFilled = variant === 'filled';

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      className={`
        h-[22px] min-w-0 items-center justify-center rounded-[10px]
        ${isFilled
          ? 'bg-primary-deepdark'
          : 'border-[3px] border-primary-deepdark bg-transparent'
        }
        ${disabled ? 'opacity-50' : ''}
      `}
      style={style}
    >
      <Text
        numberOfLines={1}
        adjustsFontSizeToFit
        className={`
          text-center font-pretendard-light text-[20px] tracking-[1.2px]
          ${isFilled ? 'text-white' : 'text-primary-deepdark'}
        `}
      >
        {label}
      </Text>
    </Pressable>
  );
}
