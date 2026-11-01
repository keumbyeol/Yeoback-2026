import { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Platform,
  Pressable,
  Text,
  View,
} from 'react-native';

import * as ImagePicker from 'expo-image-picker';

import {
  Camera,
  CheckCircle2,
  Clock3,
  ImagePlus,
  RotateCcw,
  X,
  XCircle,
} from 'lucide-react-native';

import {
  uploadChallengeImage,
  submitChallengePhoto,
  type ChallengeItem,
  type ChallengeItemStatus,
} from '@/api/challenge';

type PhotoChecklistProps = {
  challengeId: number;
  items: ChallengeItem[];
  onRefresh?: () => void | Promise<void>;
};

type SelectedPhoto = {
  uri: string;
  name: string;
  type: string;
  file?: File;
};

const STATUS_LABELS: Record<ChallengeItemStatus, string> = {
  NOT_SUBMITTED: '인증 전',
  PENDING: '심사 중',
  APPROVED: '인증 완료',
  REJECTED: '반려됨',
};

const STATUS_COLORS: Record<ChallengeItemStatus, string> = {
  NOT_SUBMITTED: '#8A9AAB',
  PENDING: '#D6A14C',
  APPROVED: '#4A9B83',
  REJECTED: '#D66B73',
};

const MAX_IMAGE_SIZE = 10 * 1024 * 1024;

function showMessage(title: string, message: string) {
  if (Platform.OS === 'web') {
    if (typeof window !== 'undefined') {
      window.alert(`${title}\n${message}`);
    }
    return;
  }

  Alert.alert(title, message);
}

function getStatusIcon(status: ChallengeItemStatus) {
  const color = STATUS_COLORS[status];

  switch (status) {
    case 'APPROVED':
      return (
        <CheckCircle2
          size={19}
          color={color}
          strokeWidth={1.8}
        />
      );

    case 'PENDING':
      return (
        <Clock3
          size={19}
          color={color}
          strokeWidth={1.8}
        />
      );

    case 'REJECTED':
      return (
        <XCircle
          size={19}
          color={color}
          strokeWidth={1.8}
        />
      );

    default:
      return (
        <Camera
          size={19}
          color={color}
          strokeWidth={1.8}
        />
      );
  }
}

function getStatusClass(status: ChallengeItemStatus) {
  switch (status) {
    case 'APPROVED':
      return 'text-success';

    case 'PENDING':
      return 'text-warning';

    case 'REJECTED':
      return 'text-error';

    default:
      return 'text-text-muted';
  }
}

export function PhotoChecklist({
  challengeId,
  items,
  onRefresh,
}: PhotoChecklistProps) {
  const [selectedItemId, setSelectedItemId] = useState<
    number | null
  >(null);

  const [selectedPhoto, setSelectedPhoto] = useState<
    SelectedPhoto | null
  >(null);

  const [pickingPhoto, setPickingPhoto] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const busy = pickingPhoto || submitting;

  const sortedItems = [...(items ?? [])].sort(
    (a, b) =>
      (a.displayOrder ?? 0) - (b.displayOrder ?? 0) ||
      a.itemId - b.itemId
  );

  const approvedCount = sortedItems.filter(
    (item) => item.status === 'APPROVED'
  ).length;

  const pendingCount = sortedItems.filter(
    (item) => item.status === 'PENDING'
  ).length;

  const progressPercent =
    sortedItems.length > 0
      ? Math.round(
          (approvedCount / sortedItems.length) * 100
        )
      : 0;

  const closeForm = () => {
    if (busy) {
      return;
    }

    setSelectedItemId(null);
    setSelectedPhoto(null);
  };

  const openForm = (item: ChallengeItem) => {
    if (busy) {
      return;
    }

    if (
      item.status === 'PENDING' ||
      item.status === 'APPROVED'
    ) {
      return;
    }

    setSelectedItemId(item.itemId);
    setSelectedPhoto(null);
  };

  /**
   * 기기 갤러리에서 인증 사진 선택
   */
  const handlePickPhoto = async () => {
    if (busy) {
      return;
    }

    try {
      setPickingPhoto(true);

      if (Platform.OS !== 'web') {
        const permission =
          await ImagePicker.requestMediaLibraryPermissionsAsync();

        if (!permission.granted) {
          showMessage(
            '사진 접근 권한',
            '사진을 선택하려면 갤러리 접근 권한이 필요합니다.'
          );
          return;
        }
      }

      const result =
        await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ['images'],
          allowsEditing: false,
          quality: 0.85,
          allowsMultipleSelection: false,
        });

      if (result.canceled || !result.assets?.length) {
        return;
      }

      const asset = result.assets[0];

      if (!asset.uri) {
        showMessage(
          '사진 선택 실패',
          '선택한 사진을 불러올 수 없습니다.'
        );
        return;
      }

      const fileName =
        asset.fileName ||
        `challenge-photo-${Date.now()}.jpg`;

      const mimeType =
        asset.mimeType || 'image/jpeg';

      const allowedTypes = [
        'image/jpeg',
        'image/png',
        'image/webp',
        'image/gif',
      ];

      if (!allowedTypes.includes(mimeType)) {
        showMessage(
          '지원하지 않는 파일',
          'JPG, PNG, WEBP, GIF 이미지만 선택할 수 있습니다.'
        );
        return;
      }

      const fileSize =
        Platform.OS === 'web' && asset.file
          ? asset.file.size
          : asset.fileSize;

      if (
        typeof fileSize === 'number' &&
        fileSize > MAX_IMAGE_SIZE
      ) {
        showMessage(
          '이미지 크기 초과',
          '10MB 이하의 이미지를 선택해 주세요.'
        );
        return;
      }

      setSelectedPhoto({
        uri: asset.uri,
        name: fileName,
        type: mimeType,
        file:
          Platform.OS === 'web'
            ? asset.file
            : undefined,
      });
    } catch (error) {
      console.error('인증 사진 선택 실패:', error);

      showMessage(
        '사진 선택 실패',
        '사진을 선택하지 못했습니다. 다시 시도해 주세요.'
      );
    } finally {
      setPickingPhoto(false);
    }
  };

  /**
   * 사진 업로드 후 인증 요청
   */
  const handleRequestVerification = async (
    itemId: number
  ) => {
    if (busy) {
      return;
    }

    if (!selectedPhoto) {
      showMessage(
        '사진을 선택해 주세요',
        '인증에 사용할 사진을 먼저 선택해 주세요.'
      );
      return;
    }

    try {
      setSubmitting(true);

      // 1. 챌린지 전용 이미지 업로드
      const imageUrl =
        await uploadChallengeImage(selectedPhoto);

      // 2. 업로드된 이미지 URL로 인증 요청
      await submitChallengePhoto(
        challengeId,
        itemId,
        imageUrl
      );

      setSelectedItemId(null);
      setSelectedPhoto(null);

      try {
        await onRefresh?.();
      } catch (refreshError) {
        console.error(
          '챌린지 상태 새로고침 실패:',
          refreshError
        );
      }

      showMessage(
        '인증 요청 완료',
        '사진 인증 요청이 접수되었습니다.\n관리자 확인 후 인증 결과가 반영됩니다.'
      );
    } catch (error) {
      console.error('챌린지 사진 인증 요청 실패:', error);

      showMessage(
        '인증 요청 실패',
        '사진 인증 요청을 완료하지 못했습니다.\n잠시 후 다시 시도해 주세요.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <View className="w-full">
      {/* 인증 진행 현황 */}
      <View className="mb-5 rounded-card border border-border bg-surface p-5">
        <View className="flex-row items-center gap-2">
          <View className="h-10 w-10 items-center justify-center rounded-xl bg-background-blue">
            <Camera
              size={21}
              color="#397FC2"
              strokeWidth={1.8}
            />
          </View>

          <View className="min-w-0 flex-1">
            <Text className="font-pretendard-semibold text-[17px] text-text">
              사진 인증 챌린지
            </Text>

            <Text className="mt-1 font-pretendard text-[12px] text-text-secondary">
              여행의 순간을 사진으로 기록해 보세요.
            </Text>
          </View>
        </View>

        <View className="mt-5 flex-row items-end justify-between">
          <Text className="font-pretendard-medium text-[13px] text-text-secondary">
            인증 진행률
          </Text>

          <Text className="font-pretendard-semibold text-[15px] text-primary-deep">
            {approvedCount} / {sortedItems.length}
          </Text>
        </View>

        <View className="mt-3 h-2 overflow-hidden rounded-full bg-chart-track">
          <View
            className="h-full rounded-full bg-primary"
            style={{
              width: `${progressPercent}%`,
            }}
          />
        </View>

        <View className="mt-2 flex-row items-center justify-between">
          <Text className="font-pretendard text-[12px] text-text-muted">
            {pendingCount > 0
              ? `${pendingCount}개 인증 확인 중`
              : '새로운 인증에 도전해 보세요.'}
          </Text>

          <Text className="font-pretendard-semibold text-[12px] text-primary-deep">
            {progressPercent}% 완료
          </Text>
        </View>
      </View>

      {/* 인증 항목 목록 */}
      {sortedItems.length === 0 ? (
        <View className="items-center justify-center rounded-card border border-border bg-background-blue px-5 py-12">
          <Camera
            size={30}
            color="#6A9DD2"
            strokeWidth={1.5}
          />

          <Text className="mt-3 font-pretendard-medium text-[14px] text-text-secondary">
            아직 등록된 챌린지 항목이 없습니다.
          </Text>
        </View>
      ) : (
        <View className="gap-3">
          {sortedItems.map((item, index) => {
            const isSelected =
              selectedItemId === item.itemId;

            const canVerify =
              item.status === 'NOT_SUBMITTED' ||
              item.status === 'REJECTED';

            return (
              <View
                key={item.itemId}
                className="rounded-card border border-border bg-surface p-4"
              >
                {/* 항목 정보 */}
                <View className="flex-row items-start gap-3">
                  <View className="h-9 w-9 items-center justify-center rounded-xl bg-background-blue">
                    <Text className="font-pretendard-semibold text-[13px] text-primary-deep">
                      {index + 1}
                    </Text>
                  </View>

                  <View className="min-w-0 flex-1">
                    <Text className="font-pretendard-semibold text-[15px] text-text">
                      {item.itemName}
                    </Text>

                    {!!item.description && (
                      <Text className="mt-1 font-pretendard text-[12px] leading-5 text-text-secondary">
                        {item.description}
                      </Text>
                    )}

                    {!!item.verificationGuide && (
                      <View className="mt-3 rounded-xl bg-background-blue px-3 py-2.5">
                        <Text className="font-pretendard-medium text-[12px] leading-5 text-primary-deep">
                          인증 안내
                        </Text>

                        <Text className="mt-1 font-pretendard text-[12px] leading-5 text-text-secondary">
                          {item.verificationGuide}
                        </Text>
                      </View>
                    )}
                  </View>

                  {/* 인증 상태 */}
                  <View className="items-center gap-1.5">
                    {getStatusIcon(item.status)}

                    <Text
                      className={`font-pretendard-medium text-[11px] ${getStatusClass(
                        item.status
                      )}`}
                    >
                      {STATUS_LABELS[item.status]}
                    </Text>
                  </View>
                </View>

                {/* 기존 인증 사진 */}
                {!!item.submittedImageUrl && (
                  <View className="mt-4 overflow-hidden rounded-xl bg-background-blue">
                    <Image
                      source={{
                        uri: item.submittedImageUrl,
                      }}
                      resizeMode="cover"
                      className="h-44 w-full"
                    />
                  </View>
                )}

                {/* 반려 사유 */}
                {item.status === 'REJECTED' &&
                  !!item.rejectionReason && (
                    <View className="mt-3 rounded-xl border border-error/20 bg-error/5 p-3">
                      <Text className="font-pretendard-semibold text-[12px] text-error">
                        인증 반려 안내
                      </Text>

                      <Text className="mt-1 font-pretendard text-[12px] leading-5 text-text-secondary">
                        {item.rejectionReason}
                      </Text>
                    </View>
                  )}

                {/* 인증 시작 버튼 */}
                {canVerify && !isSelected && (
                  <Pressable
                    disabled={busy}
                    onPress={() => openForm(item)}
                    className="mt-4 flex-row items-center justify-center gap-2 rounded-button bg-primary px-4 py-3"
                    style={{
                      opacity: busy ? 0.6 : 1,
                    }}
                  >
                    {item.status === 'REJECTED' ? (
                      <RotateCcw
                        size={16}
                        color="#FFFFFF"
                      />
                    ) : (
                      <Camera
                        size={16}
                        color="#FFFFFF"
                      />
                    )}

                    <Text className="font-pretendard-semibold text-[13px] text-white">
                      {item.status === 'REJECTED'
                        ? '사진 다시 인증하기'
                        : '사진 인증하기'}
                    </Text>
                  </Pressable>
                )}

                {/* 사진 선택 및 인증 요청 */}
                {isSelected && (
                  <View className="mt-4 gap-3 border-t border-border-light pt-4">
                    <View className="gap-1">
                      <Text className="font-pretendard-semibold text-[14px] text-text">
                        인증 사진
                      </Text>

                      <Text className="font-pretendard text-[12px] leading-5 text-text-secondary">
                        방문한 장소를 확인할 수 있는 사진을 선택해 주세요.
                      </Text>
                    </View>

                    {/* 사진 선택 전 */}
                    {!selectedPhoto ? (
                      <Pressable
                        disabled={busy}
                        onPress={() =>
                          void handlePickPhoto()
                        }
                        className="min-h-[170px] items-center justify-center rounded-card border border-dashed border-border-strong bg-background-soft px-4 py-6"
                      >
                        {pickingPhoto ? (
                          <>
                            <ActivityIndicator
                              size="small"
                              color="#6A9DD2"
                            />

                            <Text className="mt-3 font-pretendard-medium text-[13px] text-text-secondary">
                              사진을 불러오는 중이에요.
                            </Text>
                          </>
                        ) : (
                          <>
                            <View className="h-12 w-12 items-center justify-center rounded-full bg-background-blue">
                              <ImagePlus
                                size={24}
                                color="#397FC2"
                                strokeWidth={1.8}
                              />
                            </View>

                            <Text className="mt-3 font-pretendard-semibold text-[14px] text-text">
                              사진 선택하기
                            </Text>

                            <Text className="mt-1 text-center font-pretendard text-[11px] text-text-muted">
                              JPG, PNG, WEBP, GIF · 최대 10MB
                            </Text>
                          </>
                        )}
                      </Pressable>
                    ) : (
                      /* 사진 선택 후 미리보기 */
                      <View className="gap-3">
                        <View className="relative overflow-hidden rounded-card border border-border bg-background-soft">
                          <Image
                            source={{
                              uri: selectedPhoto.uri,
                            }}
                            resizeMode="contain"
                            className="h-[220px] w-full"
                          />

                          {!busy && (
                            <Pressable
                              onPress={() =>
                                setSelectedPhoto(null)
                              }
                              accessibilityRole="button"
                              accessibilityLabel="선택한 사진 제거"
                              className="absolute right-3 top-3 h-8 w-8 items-center justify-center rounded-full bg-white"
                            >
                              <X
                                size={17}
                                color="#60748A"
                              />
                            </Pressable>
                          )}
                        </View>

                        <Text
                          className="font-pretendard text-[12px] text-text-secondary"
                          numberOfLines={1}
                        >
                          {selectedPhoto.name}
                        </Text>

                        <Pressable
                          disabled={busy}
                          onPress={() =>
                            void handlePickPhoto()
                          }
                          className="flex-row items-center justify-center gap-2 rounded-button border border-border bg-white px-4 py-3"
                        >
                          <ImagePlus
                            size={16}
                            color="#397FC2"
                          />

                          <Text className="font-pretendard-medium text-[13px] text-primary-deep">
                            다른 사진 선택하기
                          </Text>
                        </Pressable>
                      </View>
                    )}

                    <Text className="font-pretendard text-[11px] leading-5 text-text-muted">
                      인증 요청 후 관리자가 사진을 확인합니다.
                      승인되면 해당 항목이 인증 완료로 변경됩니다.
                    </Text>

                    {/* 하단 버튼 */}
                    <View className="flex-row gap-2">
                      <Pressable
                        disabled={busy}
                        onPress={closeForm}
                        className="min-h-[46px] flex-1 items-center justify-center rounded-button border border-border bg-white"
                        style={{
                          opacity: busy ? 0.6 : 1,
                        }}
                      >
                        <Text className="font-pretendard-medium text-[13px] text-text-secondary">
                          취소
                        </Text>
                      </Pressable>

                      <Pressable
                        disabled={
                          busy || !selectedPhoto
                        }
                        onPress={() =>
                          void handleRequestVerification(
                            item.itemId
                          )
                        }
                        className={`min-h-[46px] flex-[1.5] flex-row items-center justify-center gap-2 rounded-button ${
                          selectedPhoto
                            ? 'bg-primary'
                            : 'bg-primary-light'
                        }`}
                        style={{
                          opacity: busy ? 0.7 : 1,
                        }}
                      >
                        {submitting ? (
                          <ActivityIndicator
                            size="small"
                            color="#FFFFFF"
                          />
                        ) : (
                          <CheckCircle2
                            size={17}
                            color="#FFFFFF"
                          />
                        )}

                        <Text className="font-pretendard-semibold text-[13px] text-white">
                          {submitting
                            ? '인증 요청 중...'
                            : '인증 요청하기'}
                        </Text>
                      </Pressable>
                    </View>
                  </View>
                )}
              </View>
            );
          })}
        </View>
      )}
    </View>
  );
}

export default PhotoChecklist;