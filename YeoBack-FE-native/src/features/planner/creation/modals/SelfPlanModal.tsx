
import { useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
  useWindowDimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';

import { DatePickerField } from '@/common/components/form/DatePickerField';

import {
  CalendarIcon,
  ChevronDownIcon,
} from '@/common/components/icon/SharedIcons';

import { WalletIcon } from '@/features/planner/tool/components/icons';
import { EditPlanIcon } from '@/features/planner/creation/components/modalIcons';

import { Colors } from '@/constants/theme';
import {
  createPlanner,
  uploadPlannerImage,
  uploadPlannerImageFile,
} from '@/api/planner';

import {
  setActivePlannerIdImmediate,
} from '@/features/planner/hooks/useActivePlanner';

type SelfPlanModalProps = {
  onClose: () => void;
  onCompleted: () => void;
};

const THEME_OPTIONS = [
  '자연',
  '맛집',
  '쇼핑',
  '역사/문화',
  '액티비티',
  '힐링',
  '야경',
  '카페',
] as const;

const MAX_THEMES = 10;
const MAX_THEME_LENGTH = 30;

const COMPANION_OPTIONS = [
  '혼자',
  '친구',
  '가족',
  '연인',
  '동료',
  '기타',
] as const;

type SelectedImage = {
  uri: string;
  fileName: string;
  mimeType: string;
  file?: File;
};

function toIsoDate(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
}

const shortFormat = (date: Date) =>
  `${String(date.getFullYear()).slice(2)}.${String(
    date.getMonth() + 1,
  ).padStart(2, '0')}.${String(date.getDate()).padStart(2, '0')}`;

const formatWon = (value: number) =>
  `₩ ${value.toLocaleString('ko-KR')}`;

const BUDGET_OPTIONS: {
  label: string;
  value: number | null;
}[] = [
  { label: '상관없음', value: null },
  { label: formatWon(500000), value: 500000 },
  { label: formatWon(1000000), value: 1000000 },
  { label: formatWon(1500000), value: 1500000 },
  { label: formatWon(2000000), value: 2000000 },
  { label: formatWon(3000000), value: 3000000 },
  { label: formatWon(5000000), value: 5000000 },
];

export default function SelfPlanModal({
  onClose,
  onCompleted,
}: SelfPlanModalProps) {
  const { width, height } = useWindowDimensions();

  const modalWidth = Math.min(
    440,
    Math.max(280, width - 32),
  );

  const modalHeight = Math.min(
    650,
    Math.max(320, height - 48),
  );

  const compact = modalWidth < 370;

  const [title, setTitle] = useState('');
  const [startDate, setStartDate] = useState<Date | null>(null);
  const [endDate, setEndDate] = useState<Date | null>(null);

  const [selectedImage, setSelectedImage] =
    useState<SelectedImage | null>(null);

  const [budget, setBudget] = useState<number | null>(null);
  const [budgetOpen, setBudgetOpen] = useState(false);

  const [themes, setThemes] = useState<string[]>([]);
  const [customThemeInput, setCustomThemeInput] = useState('');
  const [companionType, setCompanionType] =
    useState<string | null>(null);

  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [imagePicking, setImagePicking] = useState(false);

  const handleClose = () => {
    if (submitting || imagePicking) {
      return;
    }

    onClose();
  };

  const handlePickImage = async () => {
    if (submitting || imagePicking) {
      return;
    }

    try {
      setImagePicking(true);
      setError('');

      if (Platform.OS !== 'web') {
        const permission =
          await ImagePicker.requestMediaLibraryPermissionsAsync();

        if (!permission.granted) {
          setError('사진 접근 권한을 허용해 주세요.');
          return;
        }
      }

      const result =
        await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ['images'],
          allowsEditing: false,
          quality: 0.85,
        });

      if (result.canceled || !result.assets?.length) {
        return;
      }

      const asset = result.assets[0];

      const fileName =
        asset.fileName ??
        `planner-cover-${Date.now()}.jpg`;

      const mimeType =
        asset.mimeType ??
        'image/jpeg';

      setSelectedImage({
        uri: asset.uri,
        fileName,
        mimeType,
        file: asset.file,
      });

      setError('');
    } catch (requestError) {
      console.error('대표 이미지 선택 실패:', requestError);
      setError('이미지를 선택하지 못했어요.');
    } finally {
      setImagePicking(false);
    }
  };

  const handleRemoveImage = () => {
    if (submitting || imagePicking) {
      return;
    }

    setSelectedImage(null);
  };

  const toggleTheme = (theme: string) => {
    if (submitting) return;
    if (!themes.includes(theme) && themes.length >= MAX_THEMES) {
      setError(`여행 테마는 최대 ${MAX_THEMES}개까지 선택할 수 있어요.`);
      return;
    }
    setThemes((current) =>
      current.includes(theme)
        ? current.filter((item) => item !== theme)
        : [...current, theme],
    );
    setError('');
  };

  const addCustomTheme = () => {
    if (submitting) return;
    const theme = customThemeInput.trim();
    if (!theme) {
      setError('추가할 여행 테마를 입력해 주세요.');
      return;
    }
    if (theme.length > MAX_THEME_LENGTH) {
      setError(`테마는 ${MAX_THEME_LENGTH}자 이내로 입력해 주세요.`);
      return;
    }
    if (themes.includes(theme)) {
      setError('이미 선택한 테마입니다.');
      return;
    }
    if (themes.length >= MAX_THEMES) {
      setError(`여행 테마는 최대 ${MAX_THEMES}개까지 선택할 수 있어요.`);
      return;
    }
    setThemes((current) => [...current, theme]);
    setCustomThemeInput('');
    setError('');
  };

  const handleSubmit = async () => {
    if (submitting || imagePicking) {
      return;
    }

    if (!title.trim()) {
      setError('일정 제목을 입력해 주세요');
      return;
    }

    if (!startDate || !endDate) {
      setError('여행 기간을 선택해 주세요');
      return;
    }

    if (endDate.getTime() < startDate.getTime()) {
      setError('종료일은 시작일보다 빠를 수 없어요');
      return;
    }

    setError('');

    try {
      setSubmitting(true);

      let coverImageUrl: string | undefined;

      if (selectedImage) {
        let uploaded;

        if (Platform.OS === 'web') {
          let webFile = selectedImage.file;

          if (!webFile) {
            const response = await fetch(selectedImage.uri);
            const blob = await response.blob();

            webFile = new File(
              [blob],
              selectedImage.fileName,
              {
                type: selectedImage.mimeType,
              },
            );
          }

          uploaded = await uploadPlannerImageFile(webFile);
        } else {
          uploaded = await uploadPlannerImage({
            uri: selectedImage.uri,
            name: selectedImage.fileName,
            type: selectedImage.mimeType,
          });
        }

        coverImageUrl = uploaded.imageUrl;
      }

      const planner = await createPlanner({
        title: title.trim(),
        startDate: toIsoDate(startDate),
        endDate: toIsoDate(endDate),
        shared: false,
        totalBudget: budget ?? undefined,
        themes,
        companionType,
        coverImageUrl,
      });

      await setActivePlannerIdImmediate(planner.plannerId);

      onCompleted();
    } catch (requestError) {
      console.error('여행 일정 생성 실패:', requestError);

      setError(
        '일정을 만들지 못했어요. 이미지 업로드 또는 서버 연결을 확인해 주세요.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <View
      className="overflow-hidden rounded-2xl border border-[#DCE5F0] bg-white"
      style={{
        width: modalWidth,
        height: modalHeight,
        maxWidth: '100%',
        boxShadow:
          '0px 8px 28px rgba(20, 45, 80, 0.12)',
        elevation: 8,
      }}
    >
      <View className="min-h-0 flex-1 px-5 pb-5 pt-5">
        {/* 모달 제목 */}
        <View className="flex-row items-start gap-3">
          <View className="mt-0.5 h-6 w-6 items-center justify-center">
            <EditPlanIcon size={20} />
          </View>

          <View className="min-w-0 flex-1">
            <Text
              className="font-pretendard-semibold text-[18px]"
              style={{ color: Colors.primary }}
            >
              일정 직접 계획
            </Text>

            <Text
              className="mt-2 font-pretendard text-[12px]"
              style={{ color: Colors.primaryMuted }}
            >
              여행의 기본적인 정보를 입력해 주세요
            </Text>
          </View>

          <Pressable
            onPress={handleClose}
            disabled={submitting || imagePicking}
            accessibilityRole="button"
            accessibilityLabel="닫기"
            hitSlop={10}
            className="h-8 w-8 items-center justify-center rounded-full active:bg-[#EEF2F7]"
          >
            <Ionicons
              name="close"
              size={23}
              color={Colors.primary}
            />
          </Pressable>
        </View>

        {/* 입력 영역 */}
        <ScrollView
          className="mt-5 min-h-0 flex-1"
          contentContainerStyle={{
            paddingBottom: 24,
          }}
          keyboardShouldPersistTaps="handled"
          nestedScrollEnabled
          showsVerticalScrollIndicator
        >
          {/* 대표 이미지 */}
          <View className="gap-3 py-3">
            <View className="flex-row items-center gap-2">
              <Ionicons
                name="image-outline"
                size={17}
                color={Colors.primary}
              />

              <Text
                className="font-pretendard-medium text-[14px]"
                style={{ color: Colors.primary }}
              >
                여행 대표 이미지
              </Text>

              <Text className="font-pretendard text-[11px] text-[#8A9AAF]">
                선택 사항
              </Text>
            </View>

            {selectedImage ? (
              <View className="overflow-hidden rounded-xl border border-[#D6E0ED] bg-[#F4F7FB]">
                <Image
                  source={{ uri: selectedImage.uri }}
                  resizeMode="cover"
                  className="h-[150px] w-full"
                />

                <View className="flex-row items-center justify-between gap-2 px-3 py-2.5">
                  <View className="min-w-0 flex-1 flex-row items-center gap-1.5">
                    <Ionicons
                      name="checkmark-circle"
                      size={16}
                      color="#397FC2"
                    />

                    <Text
                      numberOfLines={1}
                      className="min-w-0 flex-1 font-pretendard text-[12px] text-[#60748A]"
                    >
                      {selectedImage.fileName}
                    </Text>
                  </View>

                  <Pressable
                    onPress={() => {
                      void handlePickImage();
                    }}
                    disabled={submitting || imagePicking}
                    className="rounded-md bg-[#E8F2FC] px-2.5 py-1.5"
                  >
                    <Text className="font-pretendard-medium text-[12px] text-[#397FC2]">
                      변경
                    </Text>
                  </Pressable>

                  <Pressable
                    onPress={handleRemoveImage}
                    disabled={submitting || imagePicking}
                    className="rounded-md bg-[#F1F3F6] px-2.5 py-1.5"
                  >
                    <Text className="font-pretendard-medium text-[12px] text-[#60748A]">
                      삭제
                    </Text>
                  </Pressable>
                </View>
              </View>
            ) : (
              <Pressable
                onPress={() => {
                  void handlePickImage();
                }}
                disabled={submitting || imagePicking}
                accessibilityRole="button"
                accessibilityLabel="여행 대표 이미지 선택"
                className="h-[125px] w-full items-center justify-center gap-2 rounded-xl border-2 border-dashed border-[#B9CBE1] bg-[#F8FAFD] active:bg-[#E8F2FC]"
              >
                {imagePicking ? (
                  <ActivityIndicator
                    size="small"
                    color={Colors.primary}
                  />
                ) : (
                  <Ionicons
                    name="cloud-upload-outline"
                    size={27}
                    color="#6A9DD2"
                  />
                )}

                <Text className="font-pretendard-medium text-[13px] text-[#397FC2]">
                  {imagePicking
                    ? '이미지 선택 중...'
                    : '클릭하여 대표 사진 선택'}
                </Text>

                <Text className="font-pretendard text-[11px] text-[#8A9AAF]">
                  선택한 사진이 여행 카드에 표시돼요
                </Text>
              </Pressable>
            )}
          </View>

          <View className="my-2 h-px w-full bg-[#DCE5F0]" />

          {/* 일정 제목 */}
          <View className="gap-3 py-3">
            <Text
              className="font-pretendard-medium text-[14px]"
              style={{ color: Colors.primary }}
            >
              일정 제목
            </Text>

            <TextInput
              value={title}
              onChangeText={(value) => {
                setTitle(value);
                setError('');
              }}
              placeholder="예: 부산 여행"
              placeholderTextColor={Colors.primaryMuted}
              editable={!submitting}
              maxLength={100}
              className="h-10 w-full rounded-lg border border-[#D6E0ED] bg-white px-3 font-pretendard text-[14px]"
              style={{ color: Colors.primary }}
            />
          </View>

          <View className="my-2 h-px w-full bg-[#DCE5F0]" />

          {/* 여행 기간 */}
          <View className="gap-3 py-3">
            <View className="flex-row items-center gap-2">
              <CalendarIcon size={16} />

              <Text
                className="font-pretendard-medium text-[14px]"
                style={{ color: Colors.primary }}
              >
                여행 기간
              </Text>
            </View>

            <View
              className={
                compact
                  ? 'flex-wrap items-center gap-3'
                  : 'flex-row items-center gap-3'
              }
            >
              <View className="min-w-[110px] flex-1">
                <DatePickerField
                  value={startDate}
                  onChange={(date) => {
                    setStartDate(date);

                    if (
                      endDate &&
                      endDate.getTime() < date.getTime()
                    ) {
                      setEndDate(null);
                    }

                    setError('');
                  }}
                  formatLabel={shortFormat}
                  textStyle={{
                    fontSize: 13,
                    color: Colors.primary,
                  }}
                  placeholder="시작일"
                  style={{
                    width: '100%',
                    minHeight: 38,
                  }}
                />
              </View>

              <Text
                className="font-pretendard text-[14px]"
                style={{ color: Colors.primary }}
              >
                ~
              </Text>

              <View className="min-w-[110px] flex-1">
                <DatePickerField
                  value={endDate}
                  onChange={(date) => {
                    setEndDate(date);
                    setError('');
                  }}
                  formatLabel={shortFormat}
                  textStyle={{
                    fontSize: 13,
                    color: Colors.primary,
                  }}
                  placeholder="종료일"
                  align="right"
                  style={{
                    width: '100%',
                    minHeight: 38,
                  }}
                />
              </View>
            </View>
          </View>

          <View className="my-2 h-px w-full bg-[#DCE5F0]" />

          {/* 여행 테마 */}
          <View className="gap-3 py-3">
            <View className="gap-1">
              <Text
                className="font-pretendard-medium text-[14px]"
                style={{ color: Colors.primary }}
              >
                여행 테마
              </Text>

              <Text className="font-pretendard text-[12px] text-[#60748A]">
                원하는 테마를 여러 개 선택할 수 있어요
              </Text>
            </View>

            <View className="flex-row flex-wrap gap-2">
              {THEME_OPTIONS.map((theme) => {
                const selected = themes.includes(theme);

                return (
                  <Pressable
                    key={theme}
                    onPress={() => toggleTheme(theme)}
                    disabled={submitting}
                    accessibilityRole="checkbox"
                    accessibilityState={{
                      checked: selected,
                    }}
                    className={`min-h-[36px] items-center justify-center rounded-lg border px-3 ${
                      selected
                        ? 'border-[#6A9DD2] bg-[#E8F2FC]'
                        : 'border-[#D6E0ED] bg-white'
                    }`}
                  >
                    <Text
                      className={
                        selected
                          ? 'font-pretendard-semibold text-[13px] text-[#397FC2]'
                          : 'font-pretendard text-[13px] text-[#60748A]'
                      }
                    >
                      {theme}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            {/* 사용자 직접 입력 */}
            <View className="mt-2 gap-2">
              <Text className="font-pretendard text-[12px] text-[#60748A]">
                원하는 테마를 직접 추가할 수도 있어요 ({themes.length}/{MAX_THEMES})
              </Text>
              <View className="flex-row items-center gap-2">
                <TextInput
                  value={customThemeInput}
                  onChangeText={(value) => {
                    setCustomThemeInput(value);
                    setError('');
                  }}
                  onSubmitEditing={addCustomTheme}
                  returnKeyType="done"
                  editable={!submitting}
                  maxLength={MAX_THEME_LENGTH}
                  placeholder="예: 사진 촬영, 축제"
                  placeholderTextColor={Colors.primaryMuted}
                  className="h-10 min-w-0 flex-1 rounded-lg border border-[#D6E0ED] bg-white px-3 font-pretendard text-[13px] text-[#173C76]"
                />
                <Pressable
                  onPress={addCustomTheme}
                  disabled={submitting}
                  className="h-10 items-center justify-center rounded-lg bg-[#173C76] px-4"
                >
                  <Text className="font-pretendard-medium text-[13px] text-white">추가</Text>
                </Pressable>
              </View>
            </View>

            {themes.length > 0 && (
              <View className="mt-2 gap-2">
                <Text className="font-pretendard text-[12px] text-[#60748A]">선택한 테마</Text>
                <View className="flex-row flex-wrap gap-2">
                  {themes.map((theme) => (
                    <Pressable
                      key={theme}
                      onPress={() => toggleTheme(theme)}
                      disabled={submitting}
                      accessibilityRole="button"
                      accessibilityLabel={`${theme} 테마 삭제`}
                      className="min-h-[32px] flex-row items-center gap-1 rounded-lg border border-[#6A9DD2] bg-[#E8F2FC] px-2.5"
                    >
                      <Text className="font-pretendard-medium text-[12px] text-[#397FC2]">{theme}</Text>
                      <Ionicons name="close" size={14} color="#397FC2" />
                    </Pressable>
                  ))}
                </View>
              </View>
            )}
          </View>

          <View className="my-2 h-px w-full bg-[#DCE5F0]" />

          {/* 동행 유형 */}
          <View className="gap-3 py-3">
            <View className="gap-1">
              <Text
                className="font-pretendard-medium text-[14px]"
                style={{ color: Colors.primary }}
              >
                동행 유형
              </Text>

              <Text className="font-pretendard text-[12px] text-[#60748A]">
                누구와 함께 떠나는 여행인가요?
              </Text>
            </View>

            <View className="flex-row flex-wrap gap-2">
              {COMPANION_OPTIONS.map((companion) => {
                const selected =
                  companionType === companion;

                return (
                  <Pressable
                    key={companion}
                    onPress={() => {
                      if (submitting) {
                        return;
                      }

                      setCompanionType(
                        selected ? null : companion,
                      );

                      setError('');
                    }}
                    disabled={submitting}
                    accessibilityRole="radio"
                    accessibilityState={{
                      checked: selected,
                    }}
                    className={`min-h-[36px] items-center justify-center rounded-lg border px-3 ${
                      selected
                        ? 'border-[#6A9DD2] bg-[#E8F2FC]'
                        : 'border-[#D6E0ED] bg-white'
                    }`}
                  >
                    <Text
                      className={
                        selected
                          ? 'font-pretendard-semibold text-[13px] text-[#397FC2]'
                          : 'font-pretendard text-[13px] text-[#60748A]'
                      }
                    >
                      {companion}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          <View className="my-2 h-px w-full bg-[#DCE5F0]" />

          {/* 총 여행 예산 */}
          <View className="gap-3 py-3">
            <View className="flex-row items-center gap-2">
              <WalletIcon size={16} />

              <Text
                className="font-pretendard-medium text-[14px]"
                style={{ color: Colors.primary }}
              >
                총 여행 예산
              </Text>
            </View>

            <View>
              <Pressable
                onPress={() =>
                  setBudgetOpen((current) => !current)
                }
                disabled={submitting}
                accessibilityRole="button"
                accessibilityLabel="총 여행 예산 선택"
                className="h-10 w-full flex-row items-center justify-between rounded-lg border border-[#D6E0ED] bg-white px-3"
              >
                <Text
                  className="font-pretendard text-[14px]"
                  style={{
                    color:
                      budget !== null
                        ? Colors.primary
                        : Colors.primaryMuted,
                  }}
                >
                  {budget !== null
                    ? formatWon(budget)
                    : '예산 선택'}
                </Text>

                <ChevronDownIcon size={12} />
              </Pressable>

              {budgetOpen && (
                <View className="mt-2 overflow-hidden rounded-lg border border-[#D6E0ED] bg-white py-1">
                  {BUDGET_OPTIONS.map((option) => {
                    const selected =
                      budget === option.value;

                    return (
                      <Pressable
                        key={option.label}
                        onPress={() => {
                          setBudget(option.value);
                          setBudgetOpen(false);
                        }}
                        className={`min-h-[36px] justify-center px-3 ${
                          selected
                            ? 'bg-[#EAF2FF]'
                            : 'bg-white'
                        }`}
                      >
                        <Text
                          className={
                            selected
                              ? 'font-pretendard-semibold text-[13px]'
                              : 'font-pretendard text-[13px]'
                          }
                          style={{
                            color: Colors.primary,
                          }}
                        >
                          {option.label}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              )}
            </View>
          </View>
        </ScrollView>

        {/* 오류 메시지 */}
        {Boolean(error) && (
          <Text className="mb-3 mt-1 text-center font-pretendard text-[12px] text-[#E53935]">
            {error}
          </Text>
        )}

        {/* 일정 생성 버튼 */}
        <Pressable
          onPress={() => {
            void handleSubmit();
          }}
          disabled={submitting || imagePicking}
          className={`mt-3 h-[42px] w-full flex-row items-center justify-center gap-2 rounded-lg bg-[#173C76] ${
            submitting || imagePicking
              ? 'opacity-60'
              : 'active:opacity-80'
          }`}
        >
          {submitting && (
            <ActivityIndicator
              size="small"
              color={Colors.white}
            />
          )}

          <Text className="font-pretendard-semibold text-[14px] text-white">
            {submitting
              ? '만드는 중...'
              : '일정 만들기'}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}
