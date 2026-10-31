
import { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';

import {
  copyPlanner,
  getPlanner,
  type Planner,
} from '@/api/planner';

import { setActivePlannerIdImmediate } from '@/features/planner/hooks/useActivePlanner';

type PreviewDetail = {
  detailId: number;
  dayNumber?: number | null;
  travelOrder?: number | null;
  customTitle?: string | null;
  placeName?: string | null;
  customLocation?: string | null;
  placeAddress?: string | null;
  time?: string | null;
  duration?: number | null;
  memo?: string | null;
  imageUrl?: string | null;
};

type PreviewPlanner = Planner & {
  details?: PreviewDetail[];
  travelDetails?: PreviewDetail[];
};

type Props = {
  visible: boolean;
  trip: Planner | null;
  onClose: () => void;
};

function formatDate(value?: string | null) {
  return value ? value.replaceAll('-', '.') : '';
}

function getDayDate(
  startDate: string,
  dayNumber: number,
): string {
  if (!startDate) return '';

  const date = new Date(`${startDate}T00:00:00`);

  if (Number.isNaN(date.getTime())) {
    return '';
  }

  date.setDate(date.getDate() + dayNumber - 1);

  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
  ].join('.');
}

function showError(message: string) {
  if (Platform.OS === 'web') {
    window.alert(message);
  } else {
    Alert.alert('안내', message);
  }
}

export function SharedTripPreviewModal({
  visible,
  trip,
  onClose,
}: Props) {
  const router = useRouter();
  const { width, height } = useWindowDimensions();

  const [detail, setDetail] = useState<PreviewPlanner | null>(null);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [importing, setImporting] = useState(false);

  const isMobile = width < 768;

  useEffect(() => {
    if (!visible || !trip) {
      setDetail(null);
      setLoadError('');
      return;
    }

    let cancelled = false;

    const loadDetail = async () => {
      setLoading(true);
      setLoadError('');
      setDetail(null);

      try {
        const result = await getPlanner(trip.plannerId);

        if (!cancelled) {
          setDetail(result as PreviewPlanner);
        }
      } catch (error) {
        console.error('공유 여행 상세 조회 실패:', error);

        if (!cancelled) {
          setLoadError(
            '여행 일정을 불러오지 못했습니다.',
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    void loadDetail();

    return () => {
      cancelled = true;
    };
  }, [visible, trip?.plannerId]);

  const dayGroups = useMemo(() => {
    const items =
      detail?.details ??
      detail?.travelDetails ??
      [];

    const groups = new Map<number, PreviewDetail[]>();

    for (const item of items) {
      const day = Math.max(1, item.dayNumber ?? 1);
      const entries = groups.get(day) ?? [];

      entries.push(item);
      groups.set(day, entries);
    }

    return [...groups.entries()]
      .sort(([a], [b]) => a - b)
      .map(([day, entries]) => ({
        day,
        entries: [...entries].sort(
          (a, b) =>
            (a.travelOrder ?? 0) -
            (b.travelOrder ?? 0),
        ),
      }));
  }, [detail]);

  const handleImport = async () => {
    if (!trip || importing) return;

    setImporting(true);

    try {
      const copied = await copyPlanner(trip.plannerId);

      await setActivePlannerIdImmediate(copied.plannerId);

      onClose();
      router.push('/planner/schedule/timeline');
    } catch (error) {
      console.error('공유 여행 불러오기 실패:', error);

      showError(
        '여행을 내 플래너로 불러오지 못했습니다. 다시 시도해 주세요.',
      );
    } finally {
      setImporting(false);
    }
  };

  const modalWidth = isMobile
    ? Math.max(0, width - 20)
    : Math.min(1100, width * 0.85);

  const modalHeight = Math.min(
    height * (isMobile ? 0.95 : 0.88),
    900,
  );

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View className="flex-1 items-center justify-center bg-[#0A1C348C]">
        <Pressable
          onPress={onClose}
          className="absolute inset-0"
        />

        <View
          className="overflow-hidden rounded-modal bg-white"
          style={{
            width: modalWidth,
            height: modalHeight,
          }}
        >
          {/* 상단 */}
          <View className="flex-row items-start justify-between gap-4 border-b border-border px-5 pb-5 pt-6 tablet:px-7">
            <View className="min-w-0 flex-1 gap-2">
              <Text className="font-pretendard-medium text-xs text-primary-deep">
                공유 여행 미리보기
              </Text>

              <Text
                className="font-nanum text-[32px] text-text"
                numberOfLines={2}
              >
                {trip?.title ?? '여행 일정'}
              </Text>

              <Text className="font-pretendard text-sm text-text-secondary">
                {trip?.region || '지역 미지정'}
                {' · '}
                {formatDate(trip?.startDate)}
                {' ~ '}
                {formatDate(trip?.endDate)}
              </Text>
            </View>

            <Pressable
              onPress={onClose}
              accessibilityRole="button"
              accessibilityLabel="미리보기 닫기"
              className="h-9 w-9 items-center justify-center rounded-full bg-surface-muted active:opacity-70"
            >
              <Text className="text-lg text-text">✕</Text>
            </Pressable>
          </View>

          {/* 읽기 전용 안내 */}
          <View className="bg-primary-lighter px-5 py-3 tablet:px-7">
            <Text className="font-pretendard text-xs leading-5 text-primary-deepdark">
              이 화면은 읽기 전용입니다. 여행을 수정하려면
              내 플래너로 불러와 주세요.
            </Text>
          </View>

          {/* 일정 */}
          <ScrollView
            className="flex-1"
            contentContainerClassName="gap-7 px-5 py-6 pb-10 tablet:px-7"
          >
            {loading ? (
              <View className="min-h-[220px] items-center justify-center gap-4">
                <ActivityIndicator
                  size="large"
                  color="#397FC2"
                />

                <Text className="font-pretendard text-sm text-text-secondary">
                  여행 일정을 불러오는 중...
                </Text>
              </View>
            ) : loadError ? (
              <View className="min-h-[220px] items-center justify-center">
                <Text className="font-pretendard text-sm text-error">
                  {loadError}
                </Text>
              </View>
            ) : dayGroups.length === 0 ? (
              <View className="min-h-[220px] items-center justify-center">
                <Text className="font-pretendard text-sm text-text-secondary">
                  등록된 여행 일정이 없습니다.
                </Text>
              </View>
            ) : (
              dayGroups.map(({ day, entries }) => (
                <View key={day} className="gap-4">
                  <View className="flex-row items-center gap-3 border-b-2 border-primary pb-3">
                    <Text className="font-pretendard-semibold text-xl text-text">
                      DAY {day}
                    </Text>

                    <Text className="font-pretendard text-sm text-text-secondary">
                      {getDayDate(
                        trip?.startDate ?? '',
                        day,
                      )}
                    </Text>
                  </View>

                  <View className="gap-3">
                    {entries.map((item, index) => {
                      const placeName =
                        item.placeName ||
                        item.customTitle ||
                        '이름 없는 장소';

                      const address =
                        item.placeAddress ||
                        item.customLocation ||
                        '';

                      return (
                        <View
                          key={item.detailId ?? index}
                          className="flex-row items-start gap-3 rounded-xl border border-border bg-white p-4"
                        >
                          <View className="h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary-lighter">
                            <Text className="font-pretendard-medium text-xs text-primary-deep">
                              {index + 1}
                            </Text>
                          </View>

                          <View className="min-w-0 flex-1 gap-2">
                            <Text className="font-pretendard-semibold text-base text-text">
                              {placeName}
                            </Text>

                            {!!address && (
                              <Text className="font-pretendard text-sm text-text-secondary">
                                {address}
                              </Text>
                            )}

                            {!!item.time && (
                              <Text className="font-pretendard text-xs text-text-muted">
                                시간: {item.time}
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
                              className="h-[85px] w-[95px] rounded-lg"
                            />
                          )}
                        </View>
                      );
                    })}
                  </View>
                </View>
              ))
            )}
          </ScrollView>

          {/* 하단 */}
          <View className="gap-3 border-t border-border bg-white px-5 py-4 tablet:px-7">
            <Text className="font-pretendard text-xs text-text-secondary">
              불러온 여행은 내 플래너에 별도로 저장됩니다.
            </Text>

            <View className="flex-row items-center justify-end gap-2">
              <Pressable
                onPress={onClose}
                disabled={importing}
                className="items-center justify-center rounded-button border border-border px-5 py-3 active:bg-surface-muted"
              >
                <Text className="font-pretendard-medium text-sm text-text">
                  닫기
                </Text>
              </Pressable>

              <Pressable
                onPress={() => {
                  void handleImport();
                }}
                disabled={importing || loading || !!loadError}
                className={`min-w-[175px] items-center justify-center rounded-button bg-primary-deep px-5 py-3 ${
                  importing || loading || !!loadError
                    ? 'opacity-50'
                    : 'active:opacity-75'
                }`}
              >
                {importing ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <Text className="font-pretendard-medium text-sm text-white">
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
