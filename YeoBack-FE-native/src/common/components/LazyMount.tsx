import { useEffect, useRef, useState } from 'react';
import { Platform, View, type ViewStyle } from 'react-native';

type Props = {
  width: number;
  height: number;
  placeholderColor?: string;
  style?: ViewStyle;
  children: React.ReactNode;
};

/** 자신이 화면 근처(200px 여유)에 들어오기 전까지는 children을 렌더링하지 않음.
 * 카드 안의 <Image>가 화면 밖에서도 무조건 fetch를 시작하는 문제를 막기 위한 용도.
 * 웹 전용 (IntersectionObserver). 네이티브에서는 즉시 렌더링. */
export function LazyMount({ width, height, placeholderColor = '#EEF1F5', style, children }: Props) {
  const [visible, setVisible] = useState(Platform.OS !== 'web');
  const nodeRef = useRef<any>(null);

  useEffect(() => {
    if (Platform.OS !== 'web' || visible) return;
    const node = nodeRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: '200px' }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [visible]);

  return (
    <View ref={nodeRef} style={[{ width, height, backgroundColor: visible ? undefined : placeholderColor }, style]}>
      {visible ? children : null}
    </View>
  );
}