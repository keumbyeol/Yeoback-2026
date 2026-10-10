import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  Dispatch,
  SetStateAction,
  useEffect,
  useRef,
  useState,
} from 'react';


/**
 * useState처럼 사용하지만,
 * 값을 AsyncStorage에 저장하고
 * 앱/페이지가 다시 열렸을 때 복구한다.
 *
 * 반환값:
 *
 * [value, setValue, ready]
 *
 * ready === false
 * → 아직 AsyncStorage 값을 읽는 중
 *
 * ready === true
 * → 저장된 값 복구 완료
 */
export function usePersistedState<T>(
  key: string,
  initialValue: T,
): readonly [
  T,
  Dispatch<SetStateAction<T>>,
  boolean,
] {
  const [
    value,
    setValue,
  ] = useState<T>(
    initialValue,
  );

  const [
    ready,
    setReady,
  ] = useState(false);

  /**
   * AsyncStorage의 기존 값을 읽기 전
   * initialValue가 저장소를 덮어쓰는 것을 방지한다.
   */
  const loadedRef =
    useRef(false);


  // =======================================================
  // 저장된 값 불러오기
  // =======================================================

  useEffect(() => {
    let cancelled = false;


    const load =
      async () => {
        try {
          const raw =
            await AsyncStorage.getItem(
              key,
            );

          if (
            cancelled
          ) {
            return;
          }

          if (
            raw !== null &&
            raw !== 'undefined'
          ) {
            try {
              const parsed =
                JSON.parse(
                  raw,
                ) as T;

              setValue(
                parsed,
              );
            } catch (
              parseError
            ) {
              console.warn(
                `PersistedState JSON 파싱 실패: ${key}`,
                parseError,
              );

              /**
               * 깨진 저장값은 삭제한다.
               */
              await AsyncStorage.removeItem(
                key,
              );
            }
          }
        } catch (
          error
        ) {
          console.error(
            `PersistedState 로딩 실패: ${key}`,
            error,
          );
        } finally {
          if (
            !cancelled
          ) {
            loadedRef.current =
              true;

            setReady(
              true,
            );
          }
        }
      };


    load();


    return () => {
      cancelled =
        true;
    };
  }, [key]);


  // =======================================================
  // 값 변경 시 저장
  // =======================================================

  useEffect(() => {
    /**
     * 기존 데이터를 아직 읽기 전이라면
     * initialValue를 저장하면 안 된다.
     */
    if (
      !loadedRef.current
    ) {
      return;
    }

    /**
     * JSON.stringify(undefined)는
     * 올바른 JSON 문자열을 만들지 않는다.
     */
    if (
      value === undefined
    ) {
      return;
    }


    AsyncStorage.setItem(
      key,
      JSON.stringify(
        value,
      ),
    ).catch(
      (error) => {
        console.error(
          `PersistedState 저장 실패: ${key}`,
          error,
        );
      },
    );
  }, [
    key,
    value,
  ]);


  return [
    value,
    setValue,
    ready,
  ] as const;
}