
import { useEffect, useRef, useState } from 'react';
import { Animated, Text } from 'react-native';

type ToastState = { message: string; key: number } | null;

/** Call from a screen: const { toast, showToast } = useToast(); showToast('실패했습니다'); */
export function useToast(durationMs = 2200) {
  const [toast, setToast] = useState<ToastState>(null);
  const counter = useRef(0);

  const showToast = (message: string) => {
    counter.current += 1;
    setToast({ message, key: counter.current });
  };

  useEffect(() => {
    if (!toast) return;

    const timer = setTimeout(
      () =>
        setToast((t) =>
          t?.key === toast.key ? null : t,
        ),
      durationMs,
    );

    return () => clearTimeout(timer);
  }, [toast, durationMs]);

  return { toast, showToast };
}

/** Renders a small dark pill that fades in, holds, then fades out on its own. */
export function Toast({ message }: { message: string }) {
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const sequence = Animated.sequence([
      Animated.timing(opacity, {
        toValue: 1,
        duration: 150,
        useNativeDriver: true,
      }),
      Animated.delay(1600),
      Animated.timing(opacity, {
        toValue: 0,
        duration: 350,
        useNativeDriver: true,
      }),
    ]);

    sequence.start();

    return () => sequence.stop();
  }, [opacity]);

  return (
    <Animated.View
      pointerEvents="none"
      className="absolute bottom-6 max-w-[86%] self-center rounded-[10px] bg-[rgba(30,30,30,0.92)] px-[18px] py-[10px]"
      style={{ opacity }}
    >
      <Text className="text-center text-[13px] text-white">
        {message}
      </Text>
    </Animated.View>
  );
}
