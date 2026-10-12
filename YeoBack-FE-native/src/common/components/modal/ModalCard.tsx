
import {
  Platform,
  Pressable,
  View,
  useWindowDimensions,
  type ViewStyle,
} from 'react-native';

type Props = {
  width: number;
  height: number;
  onRequestClose?: () => void;
  children?: React.ReactNode;
  style?: ViewStyle;
  allowOverflow?: boolean;
};

export function ModalCard({
  width,
  height,
  onRequestClose,
  children,
  style,
  allowOverflow = false,
}: Props) {
  const { width: windowWidth, height: windowHeight } =
    useWindowDimensions();

  const horizontalMargin = windowWidth < 768 ? 16 : 32;
  const verticalMargin = windowHeight < 600 ? 16 : 32;

  const modalWidth = Math.min(
    width,
    Math.max(0, windowWidth - horizontalMargin * 2),
  );

  const modalHeight = Math.min(
    height,
    Math.max(0, windowHeight - verticalMargin * 2),
  );

  return (
    <View
      pointerEvents="box-none"
      className="absolute inset-0 z-[9999] items-center justify-center"
    >
      <Pressable
        className="absolute inset-0 bg-[rgba(11,25,48,0.26)]"
        onPress={onRequestClose}
        accessibilityRole="button"
        accessibilityLabel="모달 닫기"
      />

      {Platform.OS === 'web' && (
        <View
          pointerEvents="none"
          className="absolute inset-0 bg-[rgba(255,255,255,0.035)]"
          style={
            {
              backdropFilter: 'blur(7px)',
              WebkitBackdropFilter: 'blur(7px)',
            } as ViewStyle
          }
        />
      )}

      <View
        className={`relative rounded-2xl border border-[rgba(0,31,97,0.08)] bg-[rgba(255,255,255,0.97)] ${
          allowOverflow ? 'overflow-visible' : 'overflow-hidden'
        }`}
        style={[
          {
            width: modalWidth,
            height: modalHeight,
            shadowColor: '#001F61',
            shadowOffset: {
              width: 0,
              height: 10,
            },
            shadowOpacity: 0.15,
            shadowRadius: 24,
            elevation: 14,
          },
          style,
        ]}
      >
        {children}
      </View>
    </View>
  );
}
