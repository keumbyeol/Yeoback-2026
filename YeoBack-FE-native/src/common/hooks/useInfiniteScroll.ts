import { useEffect, useRef } from 'react';
import { Platform } from 'react-native';

/**
 * 반환된 ref를 리스트 맨 아래 "감지용" 엘리먼트에 달아두면,
 * 그 엘리먼트가 화면 근처(300px 여유)에 들어오는 순간 onLoadMore를 호출한다.
 * onLoadMore는 매 렌더마다 새로 만들어진 함수여도 상관없다 (ref로 최신 값만 참조).
 * hasMore가 실제로 바뀔 때만 옵저버를 새로 만들어서, 렌더될 때마다 옵저버가
 * 재생성되는 걸 막는다. (웹 전용)
 */
export function useInfiniteScroll(hasMore: boolean, onLoadMore: () => void) {
  const sentinelRef = useRef<any>(null);
  const loadingRef = useRef(false);
  const onLoadMoreRef = useRef(onLoadMore);
  onLoadMoreRef.current = onLoadMore; // 매 렌더마다 최신 콜백으로만 갱신, effect는 재실행 안 시킴

  useEffect(() => {
    if (Platform.OS !== 'web') return;
    if (!hasMore) return;

    const node = sentinelRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && !loadingRef.current) {
          loadingRef.current = true;
          onLoadMoreRef.current();
          setTimeout(() => {
            loadingRef.current = false;
          }, 400);
        }
      },
      { rootMargin: '300px' }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [hasMore]);

  return sentinelRef;
}