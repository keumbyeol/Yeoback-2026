
import {
  useEffect,
  useMemo,
  useState,
} from 'react';

import { useRouter } from 'expo-router';

import {
  ActivityIndicator,
  Image,
  Modal,
  Pressable,
  ScrollView,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';

import type { Planner } from '@/api/planner';

import {
  getPlannerSharePreview,
  importSharedPlanner,
  type PlannerSharePreview,
} from '@/api/plannerShare';

import { setActivePlannerIdImmediate } from '@/features/planner/hooks/useActivePlanner';

type Props = {
  visible: boolean;
  trip: Planner | null;
  onClose: () => void;
};

type TimelineItem = PlannerSharePreview['details'][number];

function getDuration(
  startDate?: string | null,
  endDate?: string | null,
) {
  if (!startDate || !endDate) return '일정 미정';

  const start = Date.parse(
    `${startDate.slice(0, 10)}T00:00:00Z`,
  );
  const end = Date.parse(
    `${endDate.slice(0, 10)}T00:00:00Z`,
  );

  if (!Number.isFinite(start) || !Number.isFinite(end)) {
    return '일정 미정';
  }

  const nights = Math.max(
    0,
    Math.round((end - start) / 86400000),
  );

  return nights === 0
    ? '당일치기'
    : `${nights}박 ${nights + 1}일`;
}

function getDayDate(
  startDate: string,
  dayNumber: number,
) {
  if (!startDate) return '';

  const date = new Date(
    `${startDate.slice(0, 10)}T00:00:00Z`,
  );

  if (Number.isNaN(date.getTime())) return '';

  date.setUTCDate(
    date.getUTCDate() + dayNumber - 1,
  );

  return [
    date.getUTCFullYear(),
    String(date.getUTCMonth() + 1).padStart(2, '0'),
    String(date.getUTCDate()).padStart(2, '0'),
  ].join('.');
}

export function SharedTripPreviewModal({
  visible,
  trip,
  onClose,
}: Props) {
  const router = useRouter();
  const { height } = useWindowDimensions();

  const [preview, setPreview] =
    useState<PlannerSharePreview | null>(null);

  const [loading, setLoading] = useState(false);
  const [importing, setImporting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!visible || !trip) {
      setPreview(null);
      setError('');
      return;
    }

    let cancelled = false;

    setLoading(true);
    setError('');
    setPreview(null);

    if (!trip.shareToken) {
      setError(
        '공유 정보가 없는 여행입니다. 공유 목록 API 응답을 확인해 주세요.',
      );
      setLoading(false);
      return;
    }

    getPlannerSharePreview(trip.shareToken)
      .then((result) => {
        if (!cancelled) {
          setPreview(result);
        }
      })
      .catch((err) => {
        console.error('공유 여행 미리보기 실패:', err);

        if (!cancelled) {
          setError(
            '여행 미리보기를 불러오지 못했습니다.',
          );
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [visible, trip?.plannerId, trip?.shareToken]);

  const days = useMemo(() => {
    const grouped = new Map<number, TimelineItem[]>();

    for (const item of preview?.details ?? []) {
      const day = Math.max(1, item.dayNumber ?? 1);

      grouped.set(day, [
        ...(grouped.get(day) ?? []),
        item,
      ]);
    }

    return [...grouped.entries()]
      .sort(([a], [b]) => a - b)
      .map(([day, items]) => ({
        day,
        items: items.sort(
          (a, b) =>
            (a.travelOrder ?? 0) -
            (b.travelOrder ?? 0),
        ),
      }));
  }, [preview]);

  const handleImport = async () => {
    if (!trip?.shareToken || importing || !preview) {
      return;
    }

    setImporting(true);
    setError('');

    try {
      const copied = await importSharedPlanner(
        trip.shareToken,
      );

      await setActivePlannerIdImmediate(
        copied.plannerId,
      );

      onClose();

      router.push('/planner/schedule/timeline');
    } catch (err) {
      console.error('공유 여행 불러오기 실패:', err);

      setError(
        '여행을 내 플래너로 불러오지 못했습니다. 다시 시도해 주세요.',
      );
    } finally {
      setImporting(false);
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View className="flex-1 items-center justify-center bg-black/50 p-3 tablet:p-8">
        <Pressable
          onPress={onClose}
          className="absolute inset-0"
        />

        <View
          className="w-full max-w-[1100px] overflow-hidden rounded-modal bg-white"
          style={{
            height: Math.min(
              Math.max(height - 32, 320),
              900,
            ),
          }}
        >
          {/* 모달 헤더 */}
          <View className="flex-row items-center justify-between gap-4 border-b border-border px-5 py-4 tablet:px-8">
            <View className="min-w-0 flex-1 gap-1">
              <Text className="font-pretendard-semibold text-xl text-text">
                공유 여행 미리보기
              </Text>

              <Text className="font-pretendard text-xs text-text-secondary">
                읽기 전용 · 원본 여행은 변경되지 않습니다.
              </Text>
            </View>

            <Pressable
              onPress={onClose}
              className="rounded-lg bg-surface-muted px-4 py-2 active:opacity-75"
            >
              <Text className="font-pretendard-medium text-sm text-text">
                닫기 ✕
              </Text>
            </Pressable>
          </View>

          {/* 안내 */}
          <View className="bg-primary-lighter px-5 py-3 tablet:px-8">
            <Text className="font-pretendard text-xs leading-5 text-primary-deepdark">
              다른 여행자가 공유한 일정입니다.
              내 플래너로 불러오면 별도의 여행으로 저장되어
              자유롭게 수정할 수 있습니다.
            </Text>
          </View>

          {/* 미리보기 본문 */}
          <ScrollView
            className="min-h-0 flex-1"
            contentContainerClassName="px-5 py-6 pb-10 tablet:px-8"
          >
            {loading ? (
              <View className="min-h-[240px] items-center justify-center gap-4">
                <ActivityIndicator
                  size="large"
                  color="#6A9DD2"
                />

                <Text className="font-pretendard text-sm text-text-secondary">
                  여행 일정을 불러오는 중...
                </Text>
              </View>
            ) : preview ? (
              <>
                {preview.coverImageUrl ? (
                  <Image
                    source={{
                      uri: preview.coverImageUrl,
                    }}
                    resizeMode="cover"
                    className="mb-5 h-44 w-full rounded-card tablet:h-56"
                  />
                ) : null}

                <Text className="font-pretendard-bold text-2xl text-text">
                  {preview.title}
                </Text>

                <Text className="mt-2 font-pretendard text-sm text-text-secondary">
                  {preview.ownerNickname || '작성자'}님
                  {' · '}
                  {preview.region || '지역 미정'}
                  {' · '}
                  {getDuration(
                    preview.startDate,
                    preview.endDate,
                  )}
                </Text>

                <Text className="mt-1 font-pretendard text-sm text-text-secondary">
                  {preview.startDate}
                  {' ~ '}
                  {preview.endDate}
                </Text>

                {!!preview.themes?.length && (
                  <View className="mt-4 flex-row flex-wrap gap-2">
                    {preview.themes.map((theme) => (
                      <View
                        key={theme}
                        className="rounded-full bg-primary-lighter px-3 py-1"
                      >
                        <Text className="font-pretendard-medium text-xs text-primary-dark">
                          #{theme}
                        </Text>
                      </View>
                    ))}
                  </View>
                )}

                <View className="my-6 h-px bg-border" />

                <Text className="mb-5 font-pretendard-semibold text-lg text-text">
                  여행 일정
                </Text>

                {days.length === 0 ? (
                  <View className="items-center justify-center py-12">
                    <Text className="font-pretendard text-sm text-text-secondary">
                      등록된 일정이 없습니다.
                    </Text>
                  </View>
                ) : (
                  days.map(({ day, items }) => (
                    <View
                      key={day}
                      className="mb-7 gap-3"
                    >
                      <View className="flex-row items-center gap-3 border-b border-border pb-3">
                        <View className="rounded-lg bg-primary-lighter px-4 py-2">
                          <Text className="font-pretendard-semibold text-sm text-primary-dark">
                            DAY {day}
                          </Text>
                        </View>

                        <Text className="font-pretendard text-sm text-text-secondary">
                          {getDayDate(
                            preview.startDate,
                            day,
                          )}
                        </Text>
                      </View>

                      {items.map((item, index) => (
                        <View
                          key={item.detailId ?? index}
                          className="flex-row items-start gap-3 rounded-card border border-border bg-surface p-4"
                        >
                          <View className="h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary-lighter">
                            <Text className="font-pretendard-semibold text-xs text-primary-deep">
                              {index + 1}
                            </Text>
                          </View>

                          <View className="min-w-0 flex-1 gap-2">
                            <Text className="font-pretendard-semibold text-base text-text">
                              {item.placeName ||
                                '이름 없는 일정'}
                            </Text>

                            {!!item.placeAddress && (
                              <Text className="font-pretendard text-sm text-text-secondary">
                                {item.placeAddress}
                              </Text>
                            )}

                            {!!item.time && (
                              <Text className="font-pretendard-medium text-xs text-primary-dark">
                                시간: {item.time}
                              </Text>
                            )}

                            {!!item.duration && (
                              <Text className="font-pretendard text-xs text-text-muted">
                                소요 시간: {item.duration}
                              </Text>
                            )}

                            {!!item.memo && (
                              <Text className="font-pretendard text-sm leading-5 text-text-secondary">
                                {item.memo}
                              </Text>
                            )}
                          </View>

                          {!!item.imageUrl && (
                            <Image
                              source={{
                                uri: item.imageUrl,
                              }}
                              resizeMode="cover"
                              className="h-20 w-20 rounded-lg"
                            />
                          )}
                        </View>
                      ))}
                    </View>
                  ))
                )}
              </>
            ) : null}

            {!!error && (
              <View className="mt-4 rounded-lg bg-[#FFF0F1] p-4">
                <Text className="font-pretendard text-sm text-error">
                  {error}
                </Text>
              </View>
            )}
          </ScrollView>

          {/* 하단 버튼 */}
          <View className="border-t border-border bg-white px-5 py-4 tablet:px-8">
            <View className="flex-row items-center justify-end gap-3">
              <Pressable
                onPress={onClose}
                disabled={importing}
                className="rounded-button border border-border px-5 py-3 active:bg-surface-muted"
              >
                <Text className="font-pretendard-medium text-sm text-text">
                  취소
                </Text>
              </Pressable>

              <Pressable
                onPress={() => {
                  void handleImport();
                }}
                disabled={!preview || importing}
                className={`items-center justify-center rounded-button px-5 py-3 ${
                  !preview || importing
                    ? 'bg-primary-light'
                    : 'bg-primary active:opacity-75'
                }`}
              >
                {importing ? (
                  <ActivityIndicator
                    size="small"
                    color="#FFFFFF"
                  />
                ) : (
                  <Text className="font-pretendard-semibold text-sm text-white">
                    내 플래너로 불러오기
                  </Text>
                )}
              </Pressable>
            </View>
          </View>
        </View>
      </View>
    </Modal>
  );
}

export default SharedTripPreviewModal;
