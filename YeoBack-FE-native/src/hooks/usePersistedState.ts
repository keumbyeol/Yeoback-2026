import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useRef, useState } from 'react';

/**
 * Like useState, but the value is saved to on-device storage (localStorage on
 * web) under `key` and restored on mount — so content survives navigation and
 * page reloads even before a real backend save endpoint exists.
 */
export function usePersistedState<T>(key: string, initialValue: T) {
  const [value, setValue] = useState<T>(initialValue);
  // ready=false인 동안은 아직 저장된 값을 못 읽어온 상태 — 이때 value는 initialValue일 뿐,
  // "진짜로 저장된 값이 initialValue다"가 아니므로 이 값에 기대어 리다이렉트 등을 하면 안 됨.
  const [ready, setReady] = useState(false);
  const loaded = useRef(false);

  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(key);
        // "undefined" 문자열은 JSON.parse가 못 읽는 값 — 예전에 undefined가 그대로
        // 저장돼버린 경우(아래 write쪽에서 지금은 막음)라 깨진 값으로 보고 그냥 무시
        if (raw !== null && raw !== 'undefined') setValue(JSON.parse(raw));
      } finally {
        loaded.current = true;
        setReady(true);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  useEffect(() => {
    if (!loaded.current) return; // don't overwrite saved data with the initial value before it's loaded
    if (value === undefined) return; // JSON.stringify(undefined)는 undefined를 반환해 "undefined" 문자열로 깨져 저장됨
    AsyncStorage.setItem(key, JSON.stringify(value)).catch(() => {});
  }, [key, value]);

  return [value, setValue, ready] as const;
}
