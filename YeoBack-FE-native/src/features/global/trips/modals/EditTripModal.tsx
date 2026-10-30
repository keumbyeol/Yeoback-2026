
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Modal,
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

import {
  getPlanner,
  updatePlanner,
  uploadPlannerImage,
  uploadPlannerImageFile,
  type Planner,
} from '@/api/planner';

import { DatePickerField } from '@/common/components/form/DatePickerField';
import { Colors } from '@/constants/theme';

type Props = {
  planner: Planner | null;
  onClose: () => void;
  onSaved: (planner: Planner) => void;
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

const COMPANIONS = [
  '혼자',
  '친구',
  '가족',
  '연인',
  '동료',
  '기타',
];

const BUDGET_OPTIONS: {
  label: string;
  value: number | null;
}[] = [
  { label: '상관없음', value: null },
  { label: '₩ 500,000', value: 500000 },
  { label: '₩ 1,000,000', value: 1000000 },
  { label: '₩ 1,500,000', value: 1500000 },
  { label: '₩ 2,000,000', value: 2000000 },
  { label: '₩ 3,000,000', value: 3000000 },
  { label: '₩ 5,000,000', value: 5000000 },
];

type SelectedImage = {
  uri: string;
  fileName: string;
  mimeType: string;
  file?: File;
};

function parseDate(value: string): Date | null {
  if (!value) return null;

  const parts = value.slice(0, 10).split('-').map(Number);

  if (parts.length !== 3 || parts.some(Number.isNaN)) {
    return null;
  }

  const [year, month, day] = parts;
  const date = new Date(year, month - 1, day);

  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return null;
  }

  return date;
}

function toIsoDate(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
}

function formatDate(date: Date) {
  return `${date.getFullYear()}.${String(
    date.getMonth() + 1,
  ).padStart(2, '0')}.${String(date.getDate()).padStart(2, '0')}`;
}

function formatBudget(value: number | null) {
  return value === null
    ? '상관없음'
    : `₩ ${value.toLocaleString('ko-KR')}`;
}

export default function EditTripModal({
  planner,
  onClose,
  onSaved,
}: Props) {
  const { width, height } = useWindowDimensions();

  const [title, setTitle] = useState('');
  const [startDate, setStartDate] = useState<Date | null>(null);
  const [endDate, setEndDate] = useState<Date | null>(null);

  const [coverImageUrl, setCoverImageUrl] =
    useState<string | null>(null);

  const [selectedImage, setSelectedImage] =
    useState<SelectedImage | null>(null);

  const [themes, setThemes] = useState<string[]>([]);
  const [customThemeInput, setCustomThemeInput] = useState('');
  const [companionType, setCompanionType] =
    useState<string | null>(null);

  const [budget, setBudget] = useState<number | null>(null);
  const [budgetOpen, setBudgetOpen] = useState(false);

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [imagePicking, setImagePicking] = useState(false);
  const [error, setError] = useState('');

  const busy = loading || saving || imagePicking;

  const modalWidth = Math.min(620, width - 32);
  const modalHeight = Math.min(760, height - 40);

  useEffect(() => {
    if (!planner) return;

    let cancelled = false;

    const applyPlanner = (data: Planner) => {
      setTitle(data.title);
      setStartDate(parseDate(data.startDate));
      setEndDate(parseDate(data.endDate));
      setCoverImageUrl(data.coverImageUrl ?? null);
      setThemes(Array.isArray(data.themes) ? data.themes : []);
      setCompanionType(data.companionType ?? null);
      setBudget(data.totalBudget ?? null);
    };

    applyPlanner(planner);
    setSelectedImage(null);
    setCustomThemeInput('');
    setBudgetOpen(false);
    setError('');
    setLoading(true);

    const load = async () => {
      try {
        const detail = await getPlanner(planner.plannerId);

        if (cancelled) return;

        applyPlanner(detail);
      } catch (requestError) {
        console.error('여행 상세 조회 실패:', requestError);

        if (!cancelled) {
          setError(
            '최신 정보를 불러오지 못했어요. 현재 목록의 정보가 표시됩니다.',
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    void load();

    return () => {
      cancelled = true;
    };
  }, [planner?.plannerId]);

  const handleClose = () => {
    if (busy) return;
    onClose();
  };

  const handlePickImage = async () => {
    if (busy) return;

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

      setSelectedImage({
        uri: asset.uri,
        fileName:
          asset.fileName ?? `trip-cover-${Date.now()}.jpg`,
        mimeType: asset.mimeType ?? 'image/jpeg',
        file: asset.file,
      });

      setError('');
    } catch (requestError) {
      console.error('이미지 선택 실패:', requestError);
      setError('이미지를 선택하지 못했어요.');
    } finally {
      setImagePicking(false);
    }
  };

  const removeCoverImage = () => {
    if (busy) return;

    setSelectedImage(null);
    setCoverImageUrl(null);
  };

  const toggleTheme = (theme: string) => {
    if (busy) return;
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
    if (busy) return;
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

  const save = async () => {
    if (!planner || busy) return;

    const nextTitle = title.trim();

    if (!nextTitle) {
      setError('여행 제목을 입력해 주세요.');
      return;
    }

    if (!startDate || !endDate) {
      setError('여행 기간을 선택해 주세요.');
      return;
    }

    if (endDate.getTime() < startDate.getTime()) {
      setError('종료일은 시작일보다 빠를 수 없어요.');
      return;
    }

    setSaving(true);
    setError('');

    try {
      let nextCoverImageUrl = coverImageUrl;

      if (selectedImage) {
        let uploaded: { imageUrl: string };

        if (Platform.OS === 'web') {
          let webFile = selectedImage.file;

          if (!webFile) {
            const response = await fetch(selectedImage.uri);
            const blob = await response.blob();

            webFile = new File(
              [blob],
              selectedImage.fileName,
              { type: selectedImage.mimeType },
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

        nextCoverImageUrl = uploaded.imageUrl;
      }

      const updated = await updatePlanner(planner.plannerId, {
        title: nextTitle,
        startDate: toIsoDate(startDate),
        endDate: toIsoDate(endDate),
        shared: planner.shared,
        totalBudget: budget,
        coverImageUrl: nextCoverImageUrl ?? '',
        themes,
        companionType,
      });

      onSaved({
        ...planner,
        ...updated,
        plannerId: planner.plannerId,
        title: nextTitle,
        startDate: toIsoDate(startDate),
        endDate: toIsoDate(endDate),
        totalBudget: budget,
        coverImageUrl: nextCoverImageUrl,
        themes,
        companionType,
      });
    } catch (requestError) {
      console.error('여행 정보 수정 실패:', requestError);
      setError('여행 정보를 저장하지 못했어요.');
    } finally {
      setSaving(false);
    }
  };

  const displayedImage =
    selectedImage?.uri ?? coverImageUrl;

  return (
    <Modal
      visible={planner !== null}
      transparent
      animationType="fade"
      onRequestClose={handleClose}
    >
      <View className="flex-1 items-center justify-center bg-[#0D24474D] p-4">
        <Pressable
          onPress={handleClose}
          className="absolute inset-0"
          accessibilityLabel="수정 창 닫기"
        />

        <View
          className="w-full overflow-hidden rounded-2xl border border-[#D6E0ED] bg-white"
          style={{
            width: modalWidth,
            height: modalHeight,
            maxHeight: '94%',
            boxShadow:
              '0px 8px 28px rgba(20, 45, 80, 0.12)',
            elevation: 10,
          }}
        >
          <View className="flex-row items-start justify-between border-b border-[#D6E0ED] px-5 pb-4 pt-5">
            <View className="min-w-0 flex-1">
              <Text className="font-pretendard-semibold text-[21px] text-[#173C76]">
                여행 정보 수정
              </Text>

              <Text className="mt-1 font-pretendard text-[12px] text-[#60748A]">
                여행의 기본 정보를 변경할 수 있어요
              </Text>
            </View>

            <Pressable
              onPress={handleClose}
              disabled={busy}
              className="h-8 w-8 items-center justify-center rounded-full"
              accessibilityLabel="닫기"
            >
              <Ionicons
                name="close"
                size={23}
                color={Colors.primary}
              />
            </Pressable>
          </View>

          {loading ? (
            <View className="min-h-0 flex-1 items-center justify-center gap-3">
              <ActivityIndicator color={Colors.primary} />

              <Text className="font-pretendard text-[13px] text-[#60748A]">
                여행 정보를 불러오는 중...
              </Text>
            </View>
          ) : (
            <ScrollView
              className="min-h-0 flex-1 px-5"
              contentContainerStyle={{
                paddingTop: 16,
                paddingBottom: 28,
              }}
              keyboardShouldPersistTaps="handled"
              nestedScrollEnabled
              showsVerticalScrollIndicator
            >
              {/* 대표 이미지 */}
              <View className="mb-6 gap-3">
                <Text className="font-pretendard-medium text-[14px] text-[#173C76]">
                  여행 대표 이미지
                </Text>

                {displayedImage ? (
                  <View className="overflow-hidden rounded-xl border border-[#D6E0ED]">
                    <Image
                      source={{ uri: displayedImage }}
                      resizeMode="cover"
                      className="h-[170px] w-full bg-[#F4F7FB]"
                    />

                    <View className="flex-row justify-end gap-2 px-3 py-2.5">
                      <Pressable
                        onPress={() => {
                          void handlePickImage();
                        }}
                        disabled={busy}
                        className="rounded-lg bg-[#E8F2FC] px-3 py-2"
                      >
                        <Text className="font-pretendard-medium text-[12px] text-[#397FC2]">
                          사진 변경
                        </Text>
                      </Pressable>

                      <Pressable
                        onPress={removeCoverImage}
                        disabled={busy}
                        className="rounded-lg bg-[#F1F3F6] px-3 py-2"
                      >
                        <Text className="font-pretendard-medium text-[12px] text-[#C0392B]">
                          사진 삭제
                        </Text>
                      </Pressable>
                    </View>
                  </View>
                ) : (
                  <Pressable
                    onPress={() => {
                      void handlePickImage();
                    }}
                    disabled={busy}
                    className="h-[125px] items-center justify-center gap-2 rounded-xl border-2 border-dashed border-[#B9CBE1] bg-[#F8FAFD]"
                  >
                    <Ionicons
                      name="cloud-upload-outline"
                      size={27}
                      color="#6A9DD2"
                    />

                    <Text className="font-pretendard-medium text-[13px] text-[#397FC2]">
                      클릭하여 대표 사진 선택
                    </Text>
                  </Pressable>
                )}
              </View>

              <View className="mb-5 h-px bg-[#DCE5F0]" />

              {/* 제목 */}
              <View className="mb-6 gap-3">
                <Text className="font-pretendard-medium text-[14px] text-[#173C76]">
                  여행 제목
                </Text>

                <TextInput
                  value={title}
                  onChangeText={(value) => {
                    setTitle(value);
                    setError('');
                  }}
                  editable={!busy}
                  maxLength={100}
                  placeholder="여행 제목을 입력해 주세요"
                  placeholderTextColor={Colors.primaryMuted}
                  className="h-11 rounded-lg border border-[#D6E0ED] bg-white px-3 font-pretendard text-[14px] text-[#173C76]"
                />
              </View>

              <View className="mb-5 h-px bg-[#DCE5F0]" />

              {/* 여행 기간 */}
              <View className="mb-6 gap-3">
                <Text className="font-pretendard-medium text-[14px] text-[#173C76]">
                  여행 기간
                </Text>

                <View className="flex-row items-center gap-3">
                  <View className="min-w-0 flex-1 rounded-lg border border-[#D6E0ED] px-3">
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
                      placeholder="시작일"
                      formatLabel={formatDate}
                      textStyle={{
                        fontSize: 13,
                        color: Colors.primary,
                      }}
                    />
                  </View>

                  <Text className="font-pretendard text-[#60748A]">
                    ~
                  </Text>

                  <View className="min-w-0 flex-1 rounded-lg border border-[#D6E0ED] px-3">
                    <DatePickerField
                      value={endDate}
                      onChange={(date) => {
                        setEndDate(date);
                        setError('');
                      }}
                      placeholder="종료일"
                      align="right"
                      formatLabel={formatDate}
                      textStyle={{
                        fontSize: 13,
                        color: Colors.primary,
                      }}
                    />
                  </View>
                </View>
              </View>

              <View className="mb-5 h-px bg-[#DCE5F0]" />

              {/* 여행 테마 */}
              <View className="mb-6 gap-3">
                <Text className="font-pretendard-medium text-[14px] text-[#173C76]">
                  여행 테마
                </Text>

                <Text className="font-pretendard text-[12px] text-[#60748A]">
                  여러 개 선택할 수 있어요
                </Text>

                <View className="flex-row flex-wrap gap-2">
                  {THEME_OPTIONS.map((theme) => {
                    const selected = themes.includes(theme);

                    return (
                      <Pressable
                        key={theme}
                        onPress={() => toggleTheme(theme)}
                        disabled={busy}
                        accessibilityRole="checkbox"
                        accessibilityState={{
                          checked: selected,
                        }}
                        className={`min-h-[36px] justify-center rounded-lg border px-3 ${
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
                      editable={!busy}
                      maxLength={MAX_THEME_LENGTH}
                      placeholder="예: 사진 촬영, 축제"
                      placeholderTextColor={Colors.primaryMuted}
                      className="h-10 min-w-0 flex-1 rounded-lg border border-[#D6E0ED] bg-white px-3 font-pretendard text-[13px] text-[#173C76]"
                    />
                    <Pressable
                      onPress={addCustomTheme}
                      disabled={busy}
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
                          disabled={busy}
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

              <View className="mb-5 h-px bg-[#DCE5F0]" />

              {/* 동행 유형 */}
              <View className="mb-6 gap-3">
                <Text className="font-pretendard-medium text-[14px] text-[#173C76]">
                  동행 유형
                </Text>

                <View className="flex-row flex-wrap gap-2">
                  {COMPANIONS.map((companion) => {
                    const selected =
                      companionType === companion;

                    return (
                      <Pressable
                        key={companion}
                        onPress={() => {
                          if (busy) return;

                          setCompanionType(
                            selected ? null : companion,
                          );
                        }}
                        disabled={busy}
                        accessibilityRole="radio"
                        accessibilityState={{
                          checked: selected,
                        }}
                        className={`min-h-[36px] justify-center rounded-lg border px-3 ${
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

              <View className="mb-5 h-px bg-[#DCE5F0]" />

              {/* 총 여행 예산 */}
              <View className="mb-6 gap-3">
                <Text className="font-pretendard-medium text-[14px] text-[#173C76]">
                  총 여행 예산
                </Text>

                <Pressable
                  onPress={() =>
                    setBudgetOpen((current) => !current)
                  }
                  disabled={busy}
                  className="h-11 flex-row items-center justify-between rounded-lg border border-[#D6E0ED] px-3"
                >
                  <Text className="font-pretendard text-[14px] text-[#173C76]">
                    {formatBudget(budget)}
                  </Text>

                  <Ionicons
                    name={
                      budgetOpen
                        ? 'chevron-up'
                        : 'chevron-down'
                    }
                    size={16}
                    color="#60748A"
                  />
                </Pressable>

                {budgetOpen && (
                  <View className="overflow-hidden rounded-lg border border-[#D6E0ED]">
                    {BUDGET_OPTIONS.map((option) => (
                      <Pressable
                        key={option.label}
                        onPress={() => {
                          setBudget(option.value);
                          setBudgetOpen(false);
                        }}
                        className={`min-h-[38px] justify-center px-3 ${
                          budget === option.value
                            ? 'bg-[#E8F2FC]'
                            : 'bg-white'
                        }`}
                      >
                        <Text className="font-pretendard text-[13px] text-[#173C76]">
                          {option.label}
                        </Text>
                      </Pressable>
                    ))}
                  </View>
                )}
              </View>
            </ScrollView>
          )}

          {!!error && (
            <Text className="px-5 py-2 text-center font-pretendard text-[12px] text-[#E53935]">
              {error}
            </Text>
          )}

          <View className="flex-row justify-end gap-3 border-t border-[#D6E0ED] px-5 py-4">
            <Pressable
              onPress={handleClose}
              disabled={busy}
              className="h-10 min-w-[84px] items-center justify-center rounded-lg border border-[#D6E0ED] px-4"
            >
              <Text className="font-pretendard-medium text-[14px] text-[#60748A]">
                취소
              </Text>
            </Pressable>

            <Pressable
              onPress={() => {
                void save();
              }}
              disabled={busy}
              className={`h-10 min-w-[90px] flex-row items-center justify-center gap-2 rounded-lg bg-[#173C76] px-4 ${
                busy ? 'opacity-55' : ''
              }`}
            >
              {saving && (
                <ActivityIndicator
                  size="small"
                  color={Colors.white}
                />
              )}

              <Text className="font-pretendard-semibold text-[14px] text-white">
                {saving ? '저장 중...' : '저장'}
              </Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}
