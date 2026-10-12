import { useEffect, type ReactNode } from 'react';
import { View, useWindowDimensions } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

type Props = {
  visible: boolean;
  children: ReactNode;
  width?: number;
  duration?: number;
  mobileBreakpoint?: number;
  className?: string;
};

export function AnimatedSidePanel({
  visible,
  children,
  width = 320,
  duration = 280,
  mobileBreakpoint = 768,
  className,
}: Props) {
  const { width: screenWidth } = useWindowDimensions();
  const isMobile = screenWidth < mobileBreakpoint;
  const progress = useSharedValue(visible ? 1 : 0);

  useEffect(() => {
    progress.value = withTiming(visible ? 1 : 0, {
      duration,
      easing: Easing.out(Easing.cubic),
    });
  }, [visible, duration, progress]);

  const animatedStyle = useAnimatedStyle(() => {
    if (isMobile) {
      return {
        opacity: progress.value,
        maxHeight: progress.value * 1600,
        transform: [{ translateY: (1 - progress.value) * 12 }],
      };
    }

    return {
      width: progress.value * (width + 24),
      marginLeft: progress.value * 16,
      opacity: progress.value,
      transform: [{ translateX: (1 - progress.value) * 12 }],
    };
  });

  return (
    <Animated.View
      className={className}
      pointerEvents={visible ? 'auto' : 'none'}
      style={[
        {
          overflow: 'hidden',
          flexShrink: 0,
          ...(isMobile ? { width: '100%' as const, paddingTop: 16, paddingHorizontal: 16 } : { alignSelf: 'stretch' as const, paddingTop: 24, paddingRight: 24 }),
        },
        animatedStyle,
      ]}
    >
      <View style={isMobile ? { width: '100%' } : { width }}>
        {children}
      </View>
    </Animated.View>
  );
}
