
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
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
import {
  Building2,
  ChevronLeft,
  ChevronRight,
  Coffee,
  ExternalLink,
  ImageIcon,
  MapPin,
  Pencil,
  RefreshCw,
  Search,
  Trash2,
  X,
} from 'lucide-react-native';

import {
  deleteAdminTravelContent,
  getAdminTravelContentDetail,
  getAdminTravelContents,
  reclassifyAdminRestaurants,
  type AdminRestaurantReclassifyResponse,
  updateAdminTravelContent,
  type AdminTravelContentDetail,
  type AdminTravelContentFilter,
  type AdminTravelContentItem,
  type AdminTravelContentType,
  type AdminTravelContentUpdateRequest,
} from '@/api/admin';

const COLORS = {
  primary: '#79AFFF',
  secondary: '#C1CDDE',
  muted: '#91A2BB',
  error: '#F18C97',
  success: '#57C6A2',
};

const PAGE_SIZE = 20;

const TYPE_FILTERS: {
  label: string;
  value: AdminTravelContentFilter;
}[] = [
  { label: '전체', value: 'all' },
  { label: '관광지', value: 'place' },
  { label: '음식점', value: 'restaurant' },
  { label: '숙소', value: 'accommodation' },
];

const EMPTY_FORM = {
  name: '',
  address: '',
  category: '',
  description: '',
  imageUrl: '',
  latitude: '',
  longitude: '',
  signatureMenu: '',
  checkIn: '',
  checkOut: '',
};

type EditForm = typeof EMPTY_FORM;

function getTypeLabel(type: AdminTravelContentType) {
  switch (type) {
    case 'place':
      return '관광지';
    case 'restaurant':
      return '음식점';
    case 'accommodation':
      return '숙소';
  }
}

function getErrorMessage(error: unknown, fallback: string) {
  if (typeof error === 'object' && error !== null) {
    const axiosError = error as {
      response?: {
        status?: number;
        data?: {
          message?: string;
          detail?: string;
        };
      };
      message?: string;
    };

    const status = axiosError.response?.status;

    if (status === 409) {
      return '이 장소는 여행 일정에서 사용 중이므로 삭제할 수 없습니다.';
    }

    return (
      axiosError.response?.data?.message ||
      axiosError.response?.data?.detail ||
      fallback
    );
  }

  return fallback;
}

function getErrorStatus(error: unknown) {
  if (typeof error === 'object' && error !== null) {
    return (
      error as { response?: { status?: number } }
    ).response?.status;
  }

  return undefined;
}

function toForm(detail: AdminTravelContentDetail): EditForm {
  return {
    name: detail.name ?? '',
    address: detail.address ?? '',
    category: detail.category ?? '',
    description: detail.description ?? '',
    imageUrl: detail.imageUrl ?? '',
    latitude:
      detail.latitude == null ? '' : String(detail.latitude),
    longitude:
      detail.longitude == null ? '' : String(detail.longitude),
    signatureMenu: detail.signatureMenu ?? '',
    checkIn: detail.checkIn ?? '',
    checkOut: detail.checkOut ?? '',
  };
}

function getChangedValues(
  original: AdminTravelContentDetail,
  form: EditForm
): AdminTravelContentUpdateRequest {
  const changes: AdminTravelContentUpdateRequest = {};

  const textFields = [
    'name',
    'address',
    'category',
    'description',
    'imageUrl',
    'signatureMenu',
    'checkIn',
    'checkOut',
  ] as const;

  for (const key of textFields) {
    if (form[key] !== (original[key] ?? '')) {
      changes[key] = form[key];
    }
  }

  if (
    form.latitude.trim() !==
    (original.latitude == null
      ? ''
      : String(original.latitude))
  ) {
    if (form.latitude.trim() !== '') {
      changes.latitude = Number(form.latitude);
    }
  }

  if (
    form.longitude.trim() !==
    (original.longitude == null
      ? ''
      : String(original.longitude))
  ) {
    if (form.longitude.trim() !== '') {
      changes.longitude = Number(form.longitude);
    }
  }

  return changes;
}

function TypeBadge({
  type,
}: {
  type: AdminTravelContentType;
}) {
  const style =
    type === 'place'
      ? 'border-admin-primary bg-admin-primaryMuted'
      : type === 'restaurant'
        ? 'border-admin-success bg-admin-elevated'
        : 'border-admin-borderStrong bg-admin-elevated';

  const textStyle =
    type === 'place'
      ? 'text-admin-primary'
      : type === 'restaurant'
        ? 'text-admin-success'
        : 'text-admin-secondary';

  return (
    <View
      className={`self-start rounded-md border px-2.5 py-1 ${style}`}
    >
      <Text
        className={`font-pretendard-medium text-[11px] ${textStyle}`}
      >
        {getTypeLabel(type)}
      </Text>
    </View>
  );
}

function PlaceThumbnail({
  imageUrl,
  size = 44,
}: {
  imageUrl: string | null;
  size?: number;
}) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [imageUrl]);

  return (
    <View
      className="items-center justify-center overflow-hidden rounded-lg border border-admin-border bg-admin-elevated"
      style={{ width: size, height: size }}
    >
      {imageUrl && !failed ? (
        <Image
          source={{ uri: imageUrl }}
          resizeMode="cover"
          style={{ width: size, height: size }}
          onError={() => setFailed(true)}
        />
      ) : (
        <ImageIcon
          size={size * 0.42}
          color={COLORS.muted}
          strokeWidth={1.5}
        />
      )}
    </View>
  );
}

function FormField({
  label,
  value,
  onChangeText,
  placeholder,
  multiline = false,
  editable = true,
}: {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  placeholder?: string;
  multiline?: boolean;
  editable?: boolean;
}) {
  return (
    <View className="mb-4">
      <Text className="mb-2 font-pretendard-medium text-[12px] text-admin-secondary">
        {label}
      </Text>

      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={COLORS.muted}
        multiline={multiline}
        editable={editable}
        textAlignVertical={multiline ? 'top' : 'center'}
        className={`rounded-lg border border-admin-border bg-admin-background px-3 font-pretendard text-[13px] text-admin-text ${
          multiline ? 'min-h-[110px] py-3' : 'h-11'
        }`}
        style={{ color: '#F1F5FB' }}
      />
    </View>
  );
}

function ReadonlyField({
  label,
  value,
}: {
  label: string;
  value: string | number | null | undefined;
}) {
  return (
    <View className="border-b border-admin-border py-3">
      <Text className="mb-1.5 font-pretendard text-[11px] text-admin-muted">
        {label}
      </Text>

      <Text
        className="font-pretendard-medium text-[13px] leading-5 text-admin-text"
        selectable
      >
        {value == null || value === '' ? '-' : String(value)}
      </Text>
    </View>
  );
}

function DetailPanel({
  detail,
  loading,
  error,
  editing,
  form,
  saving,
  deleting,
  compact,
  onClose,
  onRetry,
  onEdit,
  onCancelEdit,
  onChangeForm,
  onSave,
  onDelete,
}: {
  detail: AdminTravelContentDetail | null;
  loading: boolean;
  error: string | null;
  editing: boolean;
  form: EditForm;
  saving: boolean;
  deleting: boolean;
  compact: boolean;
  onClose: () => void;
  onRetry: () => void;
  onEdit: () => void;
  onCancelEdit: () => void;
  onChangeForm: (key: keyof EditForm, value: string) => void;
  onSave: () => void;
  onDelete: () => void;
}) {
  return (
    <View
      className="overflow-hidden rounded-xl border border-admin-border bg-admin-surface"
      style={{ width: compact ? '100%' : 370 }}
    >
      <View className="flex-row items-center justify-between border-b border-admin-border px-5 py-5">
        <View className="flex-1">
          <Text className="font-pretendard-semibold text-[16px] text-admin-text">
            {editing ? '장소 정보 수정' : '장소 상세 정보'}
          </Text>
          <Text className="mt-1 font-pretendard text-[12px] text-admin-muted">
            {editing
              ? '변경할 정보를 입력해 주세요.'
              : '등록된 장소 정보를 확인할 수 있습니다.'}
          </Text>
        </View>

        <Pressable
          onPress={onClose}
          disabled={saving || deleting}
          className="h-9 w-9 items-center justify-center rounded-lg active:bg-admin-hover"
        >
          <X size={19} color={COLORS.secondary} />
        </Pressable>
      </View>

      {loading ? (
        <View className="items-center py-20">
          <ActivityIndicator color={COLORS.primary} />
          <Text className="mt-4 font-pretendard text-[12px] text-admin-muted">
            장소 정보를 불러오는 중입니다.
          </Text>
        </View>
      ) : error ? (
        <View className="items-center px-5 py-14">
          <Text className="text-center font-pretendard text-[13px] text-admin-error">
            {error}
          </Text>

          <Pressable
            onPress={onRetry}
            className="mt-5 rounded-lg border border-admin-border bg-admin-elevated px-5 py-3"
          >
            <Text className="font-pretendard-medium text-[12px] text-admin-text">
              다시 시도
            </Text>
          </Pressable>
        </View>
      ) : detail ? (
        <View className="p-5">
          {!editing ? (
            <>
              <View className="mb-5 overflow-hidden rounded-lg border border-admin-border bg-admin-elevated">
                {detail.imageUrl ? (
                  <Image
                    source={{ uri: detail.imageUrl }}
                    resizeMode="cover"
                    style={{ width: '100%', height: 170 }}
                  />
                ) : (
                  <View className="h-[170px] items-center justify-center">
                    <ImageIcon
                      size={34}
                      color={COLORS.muted}
                      strokeWidth={1.5}
                    />
                  </View>
                )}
              </View>

              <TypeBadge type={detail.type} />

              <Text className="mt-3 font-pretendard-semibold text-[19px] text-admin-text">
                {detail.name}
              </Text>

              <Text className="mt-2 font-pretendard text-[12px] text-admin-muted">
                장소 ID #{detail.id}
              </Text>

              <View className="mt-5">
                <ReadonlyField
                  label="주소"
                  value={detail.address}
                />
                <ReadonlyField
                  label="카테고리"
                  value={detail.category}
                />
                <ReadonlyField
                  label="설명"
                  value={detail.description}
                />
                <ReadonlyField
                  label="이미지 URL"
                  value={detail.imageUrl}
                />
                <ReadonlyField
                  label="위도"
                  value={detail.latitude}
                />
                <ReadonlyField
                  label="경도"
                  value={detail.longitude}
                />
                <ReadonlyField
                  label="외부 장소 ID"
                  value={detail.externalPlaceId}
                />
                <ReadonlyField
                  label="콘텐츠 유형 ID"
                  value={detail.contentTypeId}
                />

                {detail.type === 'restaurant' && (
                  <ReadonlyField
                    label="대표 메뉴"
                    value={detail.signatureMenu}
                  />
                )}

                {detail.type === 'accommodation' && (
                  <>
                    <ReadonlyField
                      label="체크인"
                      value={detail.checkIn}
                    />
                    <ReadonlyField
                      label="체크아웃"
                      value={detail.checkOut}
                    />
                  </>
                )}
              </View>

              <View className="mt-6 flex-row gap-3">
                <Pressable
                  onPress={onEdit}
                  className="h-11 flex-1 flex-row items-center justify-center rounded-lg bg-admin-primary active:bg-admin-primaryHover"
                >
                  <Pencil
                    size={15}
                    color="#0B1424"
                    strokeWidth={1.8}
                  />
                  <Text className="ml-2 font-pretendard-semibold text-[13px] text-admin-background">
                    정보 수정
                  </Text>
                </Pressable>

                <Pressable
                  onPress={onDelete}
                  disabled={deleting}
                  className="h-11 flex-row items-center justify-center rounded-lg border border-admin-error px-4 active:bg-admin-elevated"
                >
                  {deleting ? (
                    <ActivityIndicator
                      size="small"
                      color={COLORS.error}
                    />
                  ) : (
                    <Trash2
                      size={16}
                      color={COLORS.error}
                      strokeWidth={1.8}
                    />
                  )}

                  <Text className="ml-2 font-pretendard-medium text-[13px] text-admin-error">
                    삭제
                  </Text>
                </Pressable>
              </View>
            </>
          ) : (
            <>
              <View className="mb-5 flex-row items-center gap-2">
                <TypeBadge type={detail.type} />
                <Text className="font-pretendard text-[12px] text-admin-muted">
                  ID #{detail.id}
                </Text>
              </View>

              <FormField
                label="장소 이름"
                value={form.name}
                onChangeText={(value) =>
                  onChangeForm('name', value)
                }
              />

              <FormField
                label="주소"
                value={form.address}
                onChangeText={(value) =>
                  onChangeForm('address', value)
                }
              />

              <FormField
                label="카테고리"
                value={form.category}
                onChangeText={(value) =>
                  onChangeForm('category', value)
                }
              />

              <FormField
                label="설명"
                value={form.description}
                onChangeText={(value) =>
                  onChangeForm('description', value)
                }
                multiline
              />

              <FormField
                label="이미지 URL"
                value={form.imageUrl}
                onChangeText={(value) =>
                  onChangeForm('imageUrl', value)
                }
              />

              <View className="flex-row gap-3">
                <View className="flex-1">
                  <FormField
                    label="위도"
                    value={form.latitude}
                    onChangeText={(value) =>
                      onChangeForm('latitude', value)
                    }
                    placeholder="예: 37.5665"
                  />
                </View>

                <View className="flex-1">
                  <FormField
                    label="경도"
                    value={form.longitude}
                    onChangeText={(value) =>
                      onChangeForm('longitude', value)
                    }
                    placeholder="예: 126.9780"
                  />
                </View>
              </View>

              {detail.type === 'restaurant' && (
                <FormField
                  label="대표 메뉴"
                  value={form.signatureMenu}
                  onChangeText={(value) =>
                    onChangeForm('signatureMenu', value)
                  }
                />
              )}

              {detail.type === 'accommodation' && (
                <>
                  <FormField
                    label="체크인"
                    value={form.checkIn}
                    onChangeText={(value) =>
                      onChangeForm('checkIn', value)
                    }
                  />

                  <FormField
                    label="체크아웃"
                    value={form.checkOut}
                    onChangeText={(value) =>
                      onChangeForm('checkOut', value)
                    }
                  />
                </>
              )}

              <View className="mt-3 flex-row gap-3">
                <Pressable
                  onPress={onCancelEdit}
                  disabled={saving}
                  className="h-11 flex-1 items-center justify-center rounded-lg border border-admin-border bg-admin-elevated"
                >
                  <Text className="font-pretendard-medium text-[13px] text-admin-secondary">
                    취소
                  </Text>
                </Pressable>

                <Pressable
                  onPress={onSave}
                  disabled={saving}
                  className="h-11 flex-1 flex-row items-center justify-center rounded-lg bg-admin-primary"
                  style={{ opacity: saving ? 0.6 : 1 }}
                >
                  {saving && (
                    <ActivityIndicator
                      size="small"
                      color="#0B1424"
                    />
                  )}

                  <Text className="ml-2 font-pretendard-semibold text-[13px] text-admin-background">
                    {saving ? '저장 중' : '변경사항 저장'}
                  </Text>
                </Pressable>
              </View>
            </>
          )}
        </View>
      ) : null}
    </View>
  );
}

export default function AdminPlacesScreen() {
  const { width } = useWindowDimensions();

  const isCompact = width < 700;
  const isWide = width >= 1150;

  const [type, setType] =
    useState<AdminTravelContentFilter>('all');

  const [keywordInput, setKeywordInput] = useState('');
  const [keyword, setKeyword] = useState('');
  const [page, setPage] = useState(0);

  const [places, setPlaces] = useState<
    AdminTravelContentItem[]
  >([]);
  const [totalElements, setTotalElements] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [listError, setListError] = useState<string | null>(
    null
  );

  const [selectedKey, setSelectedKey] = useState<
    string | null
  >(null);
  const [detail, setDetail] =
    useState<AdminTravelContentDetail | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState<
    string | null
  >(null);

  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState<EditForm>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [reclassifying, setReclassifying] = useState(false);
  const [reclassifyConfirmVisible, setReclassifyConfirmVisible] = useState(false);
  const [reclassifyResult, setReclassifyResult] =
    useState<AdminRestaurantReclassifyResponse | null>(null);

  const [deleteConfirmVisible, setDeleteConfirmVisible] =
    useState(false);
  const [deleteError, setDeleteError] = useState<
    string | null
  >(null);

  const requestIdRef = useRef(0);
  const detailRequestIdRef = useRef(0);

  const loadPlaces = useCallback(
    async (isRefresh = false) => {
      const requestId = ++requestIdRef.current;

      try {
        if (isRefresh) {
          setRefreshing(true);
        } else {
          setLoading(true);
        }

        setListError(null);

        const { data } = await getAdminTravelContents({
          type,
          keyword,
          page,
          size: PAGE_SIZE,
        });

        if (requestId !== requestIdRef.current) return;

        setPlaces(data.content ?? []);
        setTotalElements(data.totalElements ?? 0);
        setTotalPages(data.totalPages ?? 0);
      } catch (error) {
        if (requestId !== requestIdRef.current) return;

        console.error('관리자 장소 목록 조회 실패:', error);
        setListError(
          getErrorMessage(
            error,
            '장소 목록을 불러오지 못했습니다.'
          )
        );
      } finally {
        if (requestId === requestIdRef.current) {
          setLoading(false);
          setRefreshing(false);
        }
      }
    },
    [type, keyword, page]
  );

  const loadDetail = useCallback(
    async (itemType: AdminTravelContentType, id: number) => {
      const requestId = ++detailRequestIdRef.current;

      try {
        setDetailLoading(true);
        setDetailError(null);
        setDetail(null);

        const { data } = await getAdminTravelContentDetail(
          itemType,
          id
        );

        if (requestId !== detailRequestIdRef.current) return;

        setDetail(data);
        setForm(toForm(data));
      } catch (error) {
        if (requestId !== detailRequestIdRef.current) return;

        console.error('관리자 장소 상세 조회 실패:', error);
        setDetailError(
          getErrorMessage(
            error,
            '장소 상세 정보를 불러오지 못했습니다.'
          )
        );
      } finally {
        if (requestId === detailRequestIdRef.current) {
          setDetailLoading(false);
        }
      }
    },
    []
  );

  useEffect(() => {
    void loadPlaces();
  }, [loadPlaces]);

  const searchPlaces = () => {
    setPage(0);
    setKeyword(keywordInput.trim());
  };

  const changeType = (nextType: AdminTravelContentFilter) => {
    setType(nextType);
    setPage(0);
  };

  const selectPlace = (item: AdminTravelContentItem) => {
    if (saving || deleting) return;

    const key = `${item.type}-${item.id}`;

    setSelectedKey(key);
    setEditing(false);
    setDeleteError(null);

    void loadDetail(item.type, item.id);
  };

  const closeDetail = () => {
    if (saving || deleting) return;

    ++detailRequestIdRef.current;

    setSelectedKey(null);
    setDetail(null);
    setDetailError(null);
    setEditing(false);
  };

  const changeForm = (key: keyof EditForm, value: string) => {
    setForm((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  const startEdit = () => {
    if (!detail) return;

    setForm(toForm(detail));
    setEditing(true);
  };

  const cancelEdit = () => {
    if (!detail) return;

    setForm(toForm(detail));
    setEditing(false);
  };

  const saveChanges = async () => {
    if (!detail || saving) return;

    if (!form.name.trim()) {
      showMessage('입력 오류', '장소 이름을 입력해 주세요.');
      return;
    }

    if (
      form.latitude.trim() !== '' &&
      (!Number.isFinite(Number(form.latitude)) ||
        Number(form.latitude) < -90 ||
        Number(form.latitude) > 90)
    ) {
      showMessage(
        '입력 오류',
        '위도는 -90에서 90 사이의 숫자여야 합니다.'
      );
      return;
    }

    if (
      form.longitude.trim() !== '' &&
      (!Number.isFinite(Number(form.longitude)) ||
        Number(form.longitude) < -180 ||
        Number(form.longitude) > 180)
    ) {
      showMessage(
        '입력 오류',
        '경도는 -180에서 180 사이의 숫자여야 합니다.'
      );
      return;
    }

    const changes = getChangedValues(detail, form);

    if (Object.keys(changes).length === 0) {
      setEditing(false);
      return;
    }

    try {
      setSaving(true);

      const { data } = await updateAdminTravelContent(
        detail.type,
        detail.id,
        changes
      );

      setDetail(data);
      setForm(toForm(data));
      setEditing(false);

      await loadPlaces(true);

      showMessage(
        '수정 완료',
        '장소 정보가 정상적으로 수정되었습니다.'
      );
    } catch (error) {
      console.error('관리자 장소 수정 실패:', error);

      showMessage(
        '수정 실패',
        getErrorMessage(
          error,
          '장소 정보를 수정하지 못했습니다.'
        )
      );
    } finally {
      setSaving(false);
    }
  };

  const confirmReclassify = async () => {
    if (reclassifying) return;

    try {
      setReclassifying(true);
      const { data } = await reclassifyAdminRestaurants();
      setReclassifyConfirmVisible(false);
      setReclassifyResult(data);
      await loadPlaces(true);
      if (detail?.type === 'restaurant') {
        await loadDetail(detail.type, detail.id);
        setEditing(false);
      }
    } catch (error) {
      showMessage(
        '재분류 실패',
        getErrorMessage(error, '식당 카테고리를 재분류하지 못했습니다.')
      );
    } finally {
      setReclassifying(false);
    }
  };

  const requestDelete = () => {
    if (!detail || deleting) return;

    setDeleteError(null);
    setDeleteConfirmVisible(true);
  };

  const confirmDelete = async () => {
    if (!detail || deleting) return;

    try {
      setDeleting(true);
      setDeleteError(null);

      await deleteAdminTravelContent(detail.type, detail.id);

      setDeleteConfirmVisible(false);
      closeDetailAfterDelete();

      if (page > 0 && places.length === 1) {
        setPage((prev) => prev - 1);
      } else {
        await loadPlaces(true);
      }

      showMessage(
        '삭제 완료',
        '장소가 정상적으로 삭제되었습니다.'
      );
    } catch (error) {
      console.error('관리자 장소 삭제 실패:', error);

      const status = getErrorStatus(error);

      setDeleteError(
        status === 409
          ? '이 장소는 여행 일정에서 사용 중이므로 삭제할 수 없습니다.'
          : getErrorMessage(
              error,
              '장소를 삭제하지 못했습니다.'
            )
      );
    } finally {
      setDeleting(false);
    }
  };

  const closeDetailAfterDelete = () => {
    ++detailRequestIdRef.current;
    setSelectedKey(null);
    setDetail(null);
    setEditing(false);
    setDetailError(null);
  };

  const showMessage = (title: string, message: string) => {
    if (Platform.OS === 'web') {
      if (typeof window !== 'undefined') {
        window.alert(`${title}\n\n${message}`);
      }
    } else {
      Alert.alert(title, message);
    }
  };

  const startIndex =
    totalElements === 0 ? 0 : page * PAGE_SIZE + 1;

  const endIndex = Math.min(
    (page + 1) * PAGE_SIZE,
    totalElements
  );

  const canPrevious = page > 0;
  const canNext = page + 1 < totalPages;

  return (
    <ScrollView
      className="flex-1 bg-admin-background"
      contentContainerStyle={{
        paddingHorizontal: isCompact ? 20 : 32,
        paddingTop: 30,
        paddingBottom: 60,
      }}
      showsVerticalScrollIndicator={false}
    >
      <View
        className="w-full self-center"
        style={{ maxWidth: 1440 }}
      >
        <View
          className={
            isCompact
              ? 'mb-8 gap-4'
              : 'mb-8 flex-row items-center justify-between'
          }
        >
          <View>
            <View className="mb-2 flex-row items-center">
              <MapPin
                size={15}
                color={COLORS.primary}
                strokeWidth={1.8}
              />
              <Text className="ml-2 font-pretendard-medium text-[12px] text-admin-primary">
                PLACE MANAGEMENT
              </Text>
            </View>

            <Text className="font-pretendard-semibold text-[26px] text-admin-text">
              여행지 관리
            </Text>

            <Text className="mt-2 font-pretendard text-[13px] text-admin-muted">
              관광지, 음식점, 숙소 정보를 조회하고 관리합니다.
            </Text>
          </View>

          <View className="flex-row flex-wrap items-center gap-3">
            {type === 'restaurant' && (
              <Pressable
                onPress={() => setReclassifyConfirmVisible(true)}
                disabled={reclassifying || loading || saving || deleting}
                className="flex-row items-center justify-center rounded-lg bg-admin-primary px-4 py-3 active:bg-admin-primaryHover"
                style={{ opacity: reclassifying || loading ? 0.6 : 1 }}
              >
                <RefreshCw size={16} color="#0B1424" />
                <Text className="ml-2 font-pretendard-semibold text-[12px] text-admin-background">
                  식당 카테고리 재분류
                </Text>
              </Pressable>
            )}
          <Pressable
            onPress={() => void loadPlaces(true)}
            disabled={loading || refreshing}
            className="flex-row items-center justify-center self-start rounded-lg border border-admin-border bg-admin-surface px-4 py-3 active:bg-admin-hover"
            style={{
              opacity: loading || refreshing ? 0.6 : 1,
            }}
          >
            {refreshing ? (
              <ActivityIndicator
                size="small"
                color={COLORS.primary}
              />
            ) : (
              <RefreshCw
                size={16}
                color={COLORS.secondary}
              />
            )}

            <Text className="ml-2 font-pretendard-medium text-[12px] text-admin-secondary">
              새로고침
            </Text>
          </Pressable>
          </View>
        </View>

        <View className="mb-6 flex-row flex-wrap gap-4">
          <View className="min-w-[220px] flex-1 rounded-xl border border-admin-border bg-admin-surface p-5">
            <View className="flex-row items-center justify-between">
              <Text className="font-pretendard-medium text-[13px] text-admin-secondary">
                검색된 여행 콘텐츠
              </Text>
              <MapPin
                size={20}
                color={COLORS.primary}
              />
            </View>

            <Text className="mt-3 font-pretendard-semibold text-[30px] text-admin-text">
              {loading
                ? '—'
                : totalElements.toLocaleString('ko-KR')}
            </Text>

            <Text className="mt-3 font-pretendard text-[12px] text-admin-muted">
              현재 검색 및 유형 필터 기준
            </Text>
          </View>

          <View className="min-w-[220px] flex-1 rounded-xl border border-admin-border bg-admin-surface p-5">
            <View className="flex-row items-center justify-between">
              <Text className="font-pretendard-medium text-[13px] text-admin-secondary">
                현재 페이지
              </Text>
              <Building2
                size={20}
                color={COLORS.success}
              />
            </View>

            <Text className="mt-3 font-pretendard-semibold text-[30px] text-admin-text">
              {loading
                ? '—'
                : totalPages === 0
                  ? '0'
                  : String(page + 1)}
              <Text className="font-pretendard text-[14px] text-admin-muted">
                {' / '}
                {totalPages}
              </Text>
            </Text>

            <Text className="mt-3 font-pretendard text-[12px] text-admin-muted">
              페이지당 최대 {PAGE_SIZE}개 표시
            </Text>
          </View>
        </View>

        <View className="mb-5 rounded-xl border border-admin-border bg-admin-surface p-5">
          <Text className="mb-4 font-pretendard-semibold text-[15px] text-admin-text">
            여행지 검색
          </Text>

          <View
            className={
              isCompact
                ? 'gap-3'
                : 'flex-row items-center gap-3'
            }
          >
            <View className="min-w-0 flex-1 flex-row items-center rounded-lg border border-admin-border bg-admin-background px-4">
              <Search
                size={18}
                color={COLORS.muted}
              />

              <TextInput
                value={keywordInput}
                onChangeText={setKeywordInput}
                onSubmitEditing={searchPlaces}
                placeholder="장소 이름 또는 주소 검색"
                placeholderTextColor={COLORS.muted}
                returnKeyType="search"
                className="ml-3 h-12 min-w-0 flex-1 font-pretendard text-[13px] text-admin-text"
                style={{ color: '#F1F5FB' }}
              />

              {keywordInput.length > 0 && (
                <Pressable
                  onPress={() => setKeywordInput('')}
                  className="p-1"
                >
                  <X
                    size={16}
                    color={COLORS.muted}
                  />
                </Pressable>
              )}
            </View>

            <Pressable
              onPress={searchPlaces}
              className="h-12 items-center justify-center rounded-lg bg-admin-primary px-7 active:bg-admin-primaryHover"
            >
              <Text className="font-pretendard-semibold text-[13px] text-admin-background">
                검색
              </Text>
            </Pressable>
          </View>

          <View className="mt-5 flex-row flex-wrap gap-2">
            {TYPE_FILTERS.map((filter) => {
              const selected = type === filter.value;

              return (
                <Pressable
                  key={filter.value}
                  onPress={() => changeType(filter.value)}
                  className={`rounded-lg border px-4 py-2.5 ${
                    selected
                      ? 'border-admin-primary bg-admin-primaryMuted'
                      : 'border-admin-border bg-admin-elevated'
                  }`}
                >
                  <Text
                    className={`font-pretendard-medium text-[12px] ${
                      selected
                        ? 'text-admin-primary'
                        : 'text-admin-secondary'
                    }`}
                  >
                    {filter.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        {listError && (
          <View className="mb-5 rounded-lg border border-admin-error bg-admin-elevated p-4">
            <Text className="font-pretendard text-[13px] text-admin-error">
              {listError}
            </Text>

            <Pressable
              onPress={() => void loadPlaces()}
              className="mt-3 self-start rounded-lg border border-admin-border px-4 py-2"
            >
              <Text className="font-pretendard-medium text-[12px] text-admin-text">
                다시 시도
              </Text>
            </Pressable>
          </View>
        )}

        {isCompact && selectedKey !== null ? (
          <View>
            <Pressable
              onPress={closeDetail}
              className="mb-4 flex-row items-center self-start"
            >
              <ChevronLeft
                size={17}
                color={COLORS.secondary}
              />
              <Text className="ml-2 font-pretendard-medium text-[13px] text-admin-secondary">
                여행지 목록으로
              </Text>
            </Pressable>

            <DetailPanel
              detail={detail}
              loading={detailLoading}
              error={detailError}
              editing={editing}
              form={form}
              saving={saving}
              deleting={deleting}
              compact
              onClose={closeDetail}
              onRetry={() => {
                if (detail) {
                  void loadDetail(detail.type, detail.id);
                } else if (selectedKey) {
                  const separator = selectedKey.lastIndexOf('-');
                  const itemType = selectedKey.slice(
                    0,
                    separator
                  ) as AdminTravelContentType;
                  const id = Number(
                    selectedKey.slice(separator + 1)
                  );

                  void loadDetail(itemType, id);
                }
              }}
              onEdit={startEdit}
              onCancelEdit={cancelEdit}
              onChangeForm={changeForm}
              onSave={() => void saveChanges()}
              onDelete={requestDelete}
            />
          </View>
        ) : (
          <View
            className={isWide ? 'flex-row items-start' : ''}
            style={{ gap: 20 }}
          >
            <View className="min-w-0 flex-1 overflow-hidden rounded-xl border border-admin-border bg-admin-surface">
              <View className="flex-row items-center justify-between border-b border-admin-border px-5 py-5">
                <View>
                  <Text className="font-pretendard-semibold text-[16px] text-admin-text">
                    여행 콘텐츠 목록
                  </Text>

                  <Text className="mt-1 font-pretendard text-[12px] text-admin-muted">
                    총 {totalElements.toLocaleString('ko-KR')}개 중{' '}
                    {startIndex.toLocaleString('ko-KR')}–
                    {endIndex.toLocaleString('ko-KR')}개 표시
                  </Text>
                </View>

                <View className="rounded-md border border-admin-border bg-admin-elevated px-3 py-2">
                  <Text className="font-pretendard-medium text-[11px] text-admin-muted">
                    수정 · 삭제 가능
                  </Text>
                </View>
              </View>

              <ScrollView
                horizontal
                showsHorizontalScrollIndicator
                contentContainerStyle={{ flexGrow: 1 }}
              >
                <View
                  style={{
                    minWidth: isCompact ? 680 : 740,
                    flex: 1,
                  }}
                >
                  <View className="flex-row border-b border-admin-border bg-admin-elevated px-5 py-4">
                    <Text className="w-[80px] font-pretendard-medium text-[12px] text-admin-muted">
                      ID
                    </Text>

                    <Text className="w-[100px] font-pretendard-medium text-[12px] text-admin-muted">
                      유형
                    </Text>

                    <Text className="w-[230px] font-pretendard-medium text-[12px] text-admin-muted">
                      장소 이름
                    </Text>

                    <Text className="min-w-0 flex-1 font-pretendard-medium text-[12px] text-admin-muted">
                      주소
                    </Text>

                    <Text className="w-[100px] font-pretendard-medium text-[12px] text-admin-muted">
                      카테고리
                    </Text>

                    <View className="w-5" />
                  </View>

                  {loading ? (
                    <View className="items-center justify-center py-20">
                      <ActivityIndicator
                        color={COLORS.primary}
                      />
                      <Text className="mt-4 font-pretendard text-[12px] text-admin-muted">
                        여행지 목록을 불러오는 중입니다.
                      </Text>
                    </View>
                  ) : places.length === 0 ? (
                    <View className="items-center justify-center py-20">
                      <MapPin
                        size={30}
                        color={COLORS.muted}
                      />

                      <Text className="mt-4 font-pretendard-semibold text-[14px] text-admin-text">
                        조회된 여행지가 없습니다.
                      </Text>

                      <Text className="mt-2 font-pretendard text-[12px] text-admin-muted">
                        검색어나 필터 조건을 확인해 주세요.
                      </Text>
                    </View>
                  ) : (
                    places.map((item) => {
                      const key = `${item.type}-${item.id}`;
                      const selected = selectedKey === key;

                      return (
                        <Pressable
                          key={key}
                          onPress={() => selectPlace(item)}
                          className={`flex-row items-center border-b border-admin-border px-5 py-3.5 ${
                            selected
                              ? 'bg-admin-primaryMuted'
                              : 'bg-admin-surface active:bg-admin-hover'
                          }`}
                        >
                          <Text className="w-[80px] font-pretendard-medium text-[12px] text-admin-muted">
                            #{item.id}
                          </Text>

                          <View className="w-[100px]">
                            <TypeBadge type={item.type} />
                          </View>

                          <View className="w-[230px] flex-row items-center">
                            <PlaceThumbnail
                              imageUrl={item.imageUrl}
                              size={38}
                            />

                            <Text
                              className="ml-3 flex-1 pr-3 font-pretendard-medium text-[13px] text-admin-text"
                              numberOfLines={1}
                            >
                              {item.name}
                            </Text>
                          </View>

                          <Text
                            className="min-w-0 flex-1 pr-4 font-pretendard text-[12px] text-admin-secondary"
                            numberOfLines={1}
                          >
                            {item.address || '-'}
                          </Text>

                          <Text
                            className="w-[100px] pr-3 font-pretendard text-[12px] text-admin-secondary"
                            numberOfLines={1}
                          >
                            {item.category || '-'}
                          </Text>

                          <ChevronRight
                            size={17}
                            color={
                              selected
                                ? COLORS.primary
                                : COLORS.muted
                            }
                          />
                        </Pressable>
                      );
                    })
                  )}
                </View>
              </ScrollView>

              <View className="flex-row items-center justify-between border-t border-admin-border px-5 py-5">
                <Text className="font-pretendard text-[12px] text-admin-muted">
                  페이지 {totalPages === 0 ? 0 : page + 1} /{' '}
                  {totalPages}
                </Text>

                <View className="flex-row items-center gap-2">
                  <Pressable
                    onPress={() =>
                      setPage((prev) => Math.max(0, prev - 1))
                    }
                    disabled={!canPrevious || loading}
                    className="h-9 w-9 items-center justify-center rounded-lg border border-admin-border bg-admin-elevated"
                    style={{
                      opacity:
                        !canPrevious || loading ? 0.4 : 1,
                    }}
                  >
                    <ChevronLeft
                      size={17}
                      color={COLORS.secondary}
                    />
                  </Pressable>

                  <Text className="min-w-[55px] text-center font-pretendard-medium text-[12px] text-admin-secondary">
                    {totalPages === 0 ? 0 : page + 1} /{' '}
                    {totalPages}
                  </Text>

                  <Pressable
                    onPress={() =>
                      setPage((prev) => prev + 1)
                    }
                    disabled={!canNext || loading}
                    className="h-9 w-9 items-center justify-center rounded-lg border border-admin-border bg-admin-elevated"
                    style={{
                      opacity: !canNext || loading ? 0.4 : 1,
                    }}
                  >
                    <ChevronRight
                      size={17}
                      color={COLORS.secondary}
                    />
                  </Pressable>
                </View>
              </View>
            </View>

            {selectedKey !== null && (
              <View
                style={{
                  width: isWide ? 370 : '100%',
                }}
              >
                <DetailPanel
                  detail={detail}
                  loading={detailLoading}
                  error={detailError}
                  editing={editing}
                  form={form}
                  saving={saving}
                  deleting={deleting}
                  compact={!isWide}
                  onClose={closeDetail}
                  onRetry={() => {
                    const separator =
                      selectedKey.lastIndexOf('-');
                    const itemType = selectedKey.slice(
                      0,
                      separator
                    ) as AdminTravelContentType;
                    const id = Number(
                      selectedKey.slice(separator + 1)
                    );

                    void loadDetail(itemType, id);
                  }}
                  onEdit={startEdit}
                  onCancelEdit={cancelEdit}
                  onChangeForm={changeForm}
                  onSave={() => void saveChanges()}
                  onDelete={requestDelete}
                />
              </View>
            )}
          </View>
        )}
      </View>

      <Modal
        visible={reclassifyConfirmVisible}
        transparent
        animationType="fade"
        onRequestClose={() => {
          if (!reclassifying) setReclassifyConfirmVisible(false);
        }}
      >
        <View className="flex-1 items-center justify-center bg-black/70 px-5">
          <View
            className="w-full rounded-xl border border-admin-border bg-admin-surface p-6"
            style={{ maxWidth: 440 }}
          >
            <Text className="font-pretendard-semibold text-[19px] text-admin-text">
              식당 카테고리를 재분류하시겠습니까?
            </Text>
            <Text className="mt-3 font-pretendard text-[13px] leading-6 text-admin-secondary">
              DB에 저장된 모든 식당의 이름과 대표 메뉴를 분석하여 카테고리를 다시 저장합니다.
              {'\n'}기존에 직접 수정한 카테고리도 덮어쓸 수 있습니다.
            </Text>
            <View className="mt-6 flex-row gap-3">
              <Pressable
                onPress={() => setReclassifyConfirmVisible(false)}
                disabled={reclassifying}
                className="h-11 flex-1 items-center justify-center rounded-lg border border-admin-border bg-admin-elevated"
              >
                <Text className="font-pretendard-medium text-[13px] text-admin-secondary">취소</Text>
              </Pressable>
              <Pressable
                onPress={() => void confirmReclassify()}
                disabled={reclassifying}
                className="h-11 flex-1 flex-row items-center justify-center rounded-lg bg-admin-primary"
                style={{ opacity: reclassifying ? 0.6 : 1 }}
              >
                {reclassifying && <ActivityIndicator size="small" color="#0B1424" />}
                <Text className="ml-2 font-pretendard-semibold text-[13px] text-admin-background">
                  {reclassifying ? '재분류 중' : '재분류 실행'}
                </Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

      <Modal
        visible={reclassifyResult !== null}
        transparent
        animationType="fade"
        onRequestClose={() => setReclassifyResult(null)}
      >
        <View className="flex-1 items-center justify-center bg-black/70 px-5">
          <View
            className="w-full rounded-xl border border-admin-border bg-admin-surface p-6"
            style={{ maxWidth: 440, maxHeight: '80%' }}
          >
            <Text className="font-pretendard-semibold text-[19px] text-admin-text">
              카테고리 재분류 완료
            </Text>
            <Text className="mt-3 font-pretendard text-[13px] leading-6 text-admin-secondary">
              전체 {reclassifyResult?.totalCount ?? 0}개 / 변경 {reclassifyResult?.updatedCount ?? 0}개 / 유지 {reclassifyResult?.unchangedCount ?? 0}개
            </Text>
            <ScrollView className="mt-4" style={{ maxHeight: 320 }}>
              {Object.entries(reclassifyResult?.categoryCounts ?? {}).map(([category, count]) => (
                <View key={category} className="flex-row justify-between border-b border-admin-border py-3">
                  <Text className="font-pretendard text-[13px] text-admin-secondary">{category}</Text>
                  <Text className="font-pretendard-semibold text-[13px] text-admin-text">{count}개</Text>
                </View>
              ))}
            </ScrollView>
            <Pressable
              onPress={() => setReclassifyResult(null)}
              className="mt-5 h-11 items-center justify-center rounded-lg bg-admin-primary"
            >
              <Text className="font-pretendard-semibold text-[13px] text-admin-background">확인</Text>
            </Pressable>
          </View>
        </View>
      </Modal>

      <Modal
        visible={deleteConfirmVisible}
        transparent
        animationType="fade"
        onRequestClose={() => {
          if (!deleting) {
            setDeleteConfirmVisible(false);
          }
        }}
      >
        <View className="flex-1 items-center justify-center bg-black/70 px-5">
          <View
            className="w-full rounded-xl border border-admin-border bg-admin-surface p-6"
            style={{ maxWidth: 430 }}
          >
            <View className="mb-5 h-12 w-12 items-center justify-center rounded-xl border border-admin-error bg-admin-elevated">
              <Trash2
                size={23}
                color={COLORS.error}
              />
            </View>

            <Text className="font-pretendard-semibold text-[19px] text-admin-text">
              여행지를 삭제하시겠습니까?
            </Text>

            <Text className="mt-3 font-pretendard text-[13px] leading-6 text-admin-secondary">
              {detail?.name
                ? `"${detail.name}" 장소를 삭제합니다.`
                : '선택한 장소를 삭제합니다.'}
              {'\n'}
              삭제된 정보는 복구할 수 없습니다.
            </Text>

            <View className="mt-4 rounded-lg border border-admin-border bg-admin-elevated p-3">
              <Text className="font-pretendard text-[12px] leading-5 text-admin-muted">
                이미 여행 일정에서 사용 중인 장소는 삭제할 수 없습니다.
              </Text>
            </View>

            {deleteError && (
              <View className="mt-4 rounded-lg border border-admin-error bg-admin-elevated p-3">
                <Text className="font-pretendard text-[12px] leading-5 text-admin-error">
                  {deleteError}
                </Text>
              </View>
            )}

            <View className="mt-6 flex-row gap-3">
              <Pressable
                onPress={() => {
                  setDeleteConfirmVisible(false);
                  setDeleteError(null);
                }}
                disabled={deleting}
                className="h-11 flex-1 items-center justify-center rounded-lg border border-admin-border bg-admin-elevated"
              >
                <Text className="font-pretendard-medium text-[13px] text-admin-secondary">
                  취소
                </Text>
              </Pressable>

              <Pressable
                onPress={() => void confirmDelete()}
                disabled={deleting}
                className="h-11 flex-1 flex-row items-center justify-center rounded-lg bg-admin-error"
                style={{ opacity: deleting ? 0.6 : 1 }}
              >
                {deleting && (
                  <ActivityIndicator
                    size="small"
                    color="#0B1424"
                  />
                )}

                <Text className="ml-2 font-pretendard-semibold text-[13px] text-admin-background">
                  {deleting ? '삭제 중' : '삭제하기'}
                </Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}
