import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Modal,
  Image,
  Platform,
  Pressable,
  ScrollView,
  Switch,
  Text,
  TextInput,
  View,
  useWindowDimensions,
} from 'react-native';
import {
  ChevronRight,
  Compass,
  Edit3,
  ImageIcon,
  Map,
  MapPin,
  Plus,
  RefreshCw,
  Save,
  ShieldCheck,
  Trash2,
  X,
} from 'lucide-react-native';
import {
  addAdminChallengeRegion,
  createAdminChallenge,
  deleteAdminChallengeRegion,
  getAdminChallengeDetail,
  getAdminChallenges,
  getAdminMapTemplates,
  getAdminMapTemplateDetail,
  createAdminMapTemplate,
  addAdminMapRegion,
  updateAdminChallenge,
  updateAdminChallengeActive,
  updateAdminChallengeRegion,
  type AdminChallenge,
  type AdminChallengeRegion,
  type AdminChallengeRegionRequest,
  type AdminMapTemplate,
  type ChallengeType,
} from '@/api/admin';
const COLORS = {
  primary: '#79AFFF',
  secondary: '#C1CDDE',
  muted: '#91A2BB',
  success: '#57C6A2',
  warning: '#F0C36D',
  error: '#F18C97',
};
const TYPES = [
  { value: 'NATIONWIDE', label: '전국' },
  { value: 'SEOUL', label: '서울' },
];
type ChallengeForm = {
  title: string;
  description: string;
  challengeType: string;
  targetCount: string;
  badgeImageUrl: string;
  coverImageUrl: string;
  mapTemplateId: number | null;
};
type RegionForm = {
  regionCode: string;
  regionName: string;
  displayOrder: string;
};
const EMPTY_CHALLENGE: ChallengeForm = {
  title: '',
  description: '',
  challengeType: 'NATIONWIDE',
  targetCount: '1',
  badgeImageUrl: '',
  coverImageUrl: '',
  mapTemplateId: null,
};
const EMPTY_REGION: RegionForm = {
  regionCode: '',
  regionName: '',
  displayOrder: '',
};
function showMessage(title: string, message: string) {
  if (Platform.OS === 'web') {
    if (typeof window !== 'undefined') {
      window.alert(`${title}\n\n${message}`);
    }
  } else {
    Alert.alert(title, message);
  }
}
function confirmAction(
  title: string,
  message: string,
  onConfirm: () => void
) {
  if (Platform.OS === 'web') {
    if (
      typeof window !== 'undefined' &&
      window.confirm(`${title}\n\n${message}`)
    ) {
      onConfirm();
    }
    return;
  }
  Alert.alert(title, message, [
    { text: '취소', style: 'cancel' },
    {
      text: '확인',
      style: 'destructive',
      onPress: onConfirm,
    },
  ]);
}
function getErrorMessage(error: unknown, fallback: string) {
  if (typeof error === 'object' && error !== null) {
    const response = (
      error as {
        response?: {
          data?: {
            message?: string;
            detail?: string;
          };
        };
      }
    ).response;
    return (
      response?.data?.message ||
      response?.data?.detail ||
      fallback
    );
  }
  return fallback;
}
function getTypeLabel(type: string) {
  if (type === 'NATIONWIDE') return '전국';
  if (type === 'SEOUL') return '서울';
  return type;
}
function toChallengeForm(
  challenge: AdminChallenge
): ChallengeForm {
  return {
    title: challenge.title ?? '',
    description: challenge.description ?? '',
    challengeType: challenge.challengeType,
    targetCount: String(challenge.targetCount),
    badgeImageUrl: challenge.badgeImageUrl ?? '',
    coverImageUrl: challenge.coverImageUrl ?? '',
    mapTemplateId: challenge.mapTemplateId ?? null,
  };
}
function toRegionForm(
  region: AdminChallengeRegion
): RegionForm {
  return {
    regionCode: region.regionCode,
    regionName: region.regionName,
    displayOrder:
      region.displayOrder == null
        ? ''
        : String(region.displayOrder),
  };
}
function InputField({
  label,
  value,
  onChangeText,
  placeholder,
  multiline,
}: {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  placeholder?: string;
  multiline?: boolean;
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
        textAlignVertical={multiline ? 'top' : 'center'}
        className={`rounded-lg border border-admin-border bg-admin-background px-3 font-pretendard text-[13px] text-admin-text ${
          multiline ? 'min-h-[100px] py-3' : 'h-11'
        }`}
        style={{ color: '#F1F5FB' }}
      />
    </View>
  );
}
function StatusBadge({
  active,
}: {
  active: boolean;
}) {
  return (
    <View
      className={`self-start rounded-md border px-2.5 py-1 ${
        active
          ? 'border-admin-success bg-admin-elevated'
          : 'border-admin-borderStrong bg-admin-elevated'
      }`}
    >
      <Text
        className={`font-pretendard-medium text-[11px] ${
          active
            ? 'text-admin-success'
            : 'text-admin-muted'
        }`}
      >
        {active ? '활성' : '비활성'}
      </Text>
    </View>
  );
}
function ChallengeImage({
  uri,
  height = 150,
}: {
  uri: string | null;
  height?: number;
}) {
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    setFailed(false);
  }, [uri]);
  return (
    <View
      className="overflow-hidden rounded-lg border border-admin-border bg-admin-elevated"
      style={{ height }}
    >
      {uri && !failed ? (
        <Image
          source={{ uri }}
          resizeMode="cover"
          style={{ width: '100%', height }}
          onError={() => setFailed(true)}
        />
      ) : (
        <View className="flex-1 items-center justify-center">
          <ImageIcon
            size={30}
            color={COLORS.muted}
            strokeWidth={1.5}
          />
          <Text className="mt-2 font-pretendard text-[11px] text-admin-muted">
            등록된 이미지 없음
          </Text>
        </View>
      )}
    </View>
  );
}
type ImportedMapRegion = {
  regionCode: string;
  regionName: string;
  svgPath: string;
  fillColor: string | null;
  illustrationImageUrl: string | null;
  displayOrder: number;
};
function parseSvgMap(source: string): { viewBox: string; regions: ImportedMapRegion[] } {
  const svg = source.match(/<svg\b[^>]*>/i)?.[0];
  if (!svg) throw new Error('SVG 전체 코드를 입력해 주세요.');
  const attribute = (tag: string, name: string): string | null => {
    const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const match = tag.match(new RegExp('(?:\\s|^)' + escaped + '\\s*=\\s*"([^"]*)"', 'i'))
      ?? tag.match(new RegExp("(?:\\s|^)" + escaped + "\\s*=\\s*'([^']*)'", 'i'));
    return match?.[1] ?? null;
  };
  const viewBox = attribute(svg, 'viewBox');
  if (!viewBox || viewBox.trim().split(/[\s,]+/).length !== 4 ||
    !viewBox.trim().split(/[\s,]+/).every(v => Number.isFinite(Number(v)))) {
    throw new Error('SVG의 viewBox가 올바르지 않습니다.');
  }
  const paths = source.match(/<path\b[^>]*>/gi) ?? [];
  const regions = paths.map((tag, index) => {
    const regionCode = attribute(tag, 'data-region-code') ?? attribute(tag, 'id') ?? '';
    const regionName = attribute(tag, 'data-region-name') ?? attribute(tag, 'data-name') ?? '';
    const svgPath = attribute(tag, 'd') ?? '';
    if (!regionCode || !regionName || !svgPath) return null;
    return {
      regionCode: regionCode.trim(), regionName: regionName.trim(), svgPath: svgPath.trim(),
      fillColor: attribute(tag, 'fill'), illustrationImageUrl: attribute(tag, 'data-illustration-url'),
      displayOrder: index + 1,
    };
  }).filter((region): region is ImportedMapRegion => region !== null);
  if (regions.length === 0) throw new Error('지역 경로를 찾지 못했습니다.');
  if (new Set(regions.map(r => r.regionCode)).size !== regions.length) throw new Error('SVG에 중복된 지역 코드가 있습니다.');
  return { viewBox: viewBox.trim(), regions };
}
export default function AdminChallengesScreen() {
  const { width } = useWindowDimensions();
  const compact = width < 800;
  const wide = width >= 1200;
  const [challenges, setChallenges] = useState<
    AdminChallenge[]
  >([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<
    number | null
  >(null);
  const [detail, setDetail] = useState<
    AdminChallenge | null
  >(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [mode, setMode] = useState<
    'view' | 'create' | 'edit'
  >('view');
  const [form, setForm] =
    useState<ChallengeForm>(EMPTY_CHALLENGE);
  const [mapTemplates, setMapTemplates] = useState<AdminMapTemplate[]>([]);
  const [mapTemplatesLoading, setMapTemplatesLoading] = useState(false);
  const [mapTemplatesError, setMapTemplatesError] = useState<string | null>(null);
  const [templateModalVisible, setTemplateModalVisible] = useState(false);
  const [templateSaving, setTemplateSaving] = useState(false);
  const [templateSvg, setTemplateSvg] = useState('');
  const [templateImportError, setTemplateImportError] = useState<string | null>(null);
  const [templateImportCount, setTemplateImportCount] = useState(0);
  const [templateForm, setTemplateForm] = useState({
    name: '', description: '', backgroundImageUrl: '', viewBox: '0 0 800 1000',
  });
  const saveMapTemplate = async () => {
    if (templateSaving) return;
    if (!templateForm.name.trim()) {
      showMessage('입력 오류', '지도 템플릿 이름을 입력해 주세요.');
      return;
    }
    let parsed: ReturnType<typeof parseSvgMap>;
    try {
      parsed = parseSvgMap(templateSvg);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'SVG를 분석할 수 없습니다.';
      setTemplateImportError(message);
      showMessage('SVG 확인 필요', message);
      return;
    }
    try {
      setTemplateSaving(true);
      const { data } = await createAdminMapTemplate({
        name: templateForm.name.trim(),
        description: templateForm.description.trim() || null,
        backgroundImageUrl: templateForm.backgroundImageUrl.trim() || null,
        viewBox: parsed.viewBox,
      });
      let completed = 0;
      try {
        for (const region of parsed.regions) {
          await addAdminMapRegion(data.mapTemplateId, region);
          completed += 1;
        }
      } catch (err) {
        await loadMapTemplates();
        showMessage('일부 지역 등록 실패', `템플릿 #${data.mapTemplateId}은(는) 생성됐지만 ${completed}/${parsed.regions.length}개 지역만 저장됐습니다.\n${getErrorMessage(err, '지역 저장 오류')}`);
        return;
      }
      await loadMapTemplates();
      setForm((prev) => ({ ...prev, mapTemplateId: data.mapTemplateId }));
      setTemplateModalVisible(false);
      setTemplateSvg('');
      setTemplateImportCount(0);
      setTemplateImportError(null);
      setTemplateForm({ name: '', description: '', backgroundImageUrl: '', viewBox: '0 0 800 1000' });
      showMessage('등록 완료', `지도 템플릿과 지역 ${completed}개가 저장되고 선택됐습니다. 챌린지의 지역 코드도 동일하게 등록해 주세요.`);
    } catch (err) {
      showMessage('등록 실패', getErrorMessage(err, '지도 템플릿을 등록하지 못했습니다.'));
    } finally {
      setTemplateSaving(false);
    }
  };
  const [saving, setSaving] = useState(false);
  const [toggling, setToggling] = useState(false);
  const [regionMode, setRegionMode] = useState<
    'none' | 'create' | 'edit'
  >('none');
  const [editingRegionId, setEditingRegionId] = useState<
    number | null
  >(null);
  const [regionForm, setRegionForm] =
    useState<RegionForm>(EMPTY_REGION);
  const [regionSaving, setRegionSaving] = useState(false);
  const [regionImporting, setRegionImporting] = useState(false);
  const [regionImportProgress, setRegionImportProgress] = useState('');
  const importTemplateRegions = async () => {
    if (!detail || regionImporting || regionSaving) return;
    const templateId = detail.mapTemplateId;
    if (templateId == null) {
      showMessage('지도 템플릿 필요', '먼저 챌린지 정보 수정에서 지도 템플릿을 선택하고 저장해 주세요.');
      return;
    }
    try {
      setRegionImporting(true);
      setRegionImportProgress('지도 템플릿 조회 중...');
      const { data: template } = await getAdminMapTemplateDetail(templateId);
      if (!template.regions?.length) {
        showMessage('가져올 지역 없음', '선택한 지도 템플릿에 등록된 지역이 없습니다.');
        return;
      }
      const existing = new Set((detail.regions ?? []).map(region => region.regionCode));
      const missing = template.regions.filter(region => !existing.has(region.regionCode));
      if (!missing.length) {
        showMessage('이미 등록됨', `지도 템플릿의 지역 ${template.regions.length}개가 모두 챌린지에 등록되어 있습니다.`);
        return;
      }
      const approved = Platform.OS === 'web'
        ? typeof window !== 'undefined' && window.confirm(`지도 템플릿의 지역 ${missing.length}개를 챌린지에 추가할까요?\n기존 지역 ${existing.size}개는 유지합니다.`)
        : true;
      if (!approved) return;
      let completed = 0;
      try {
        for (const region of missing) {
          await addAdminChallengeRegion(detail.challengeId, {
            regionCode: region.regionCode,
            regionName: region.regionName,
            displayOrder: region.displayOrder ?? completed + existing.size + 1,
          });
          completed += 1;
          setRegionImportProgress(`${completed} / ${missing.length}개 지역 등록 중`);
        }
      } catch (error) {
        await loadDetail(detail.challengeId);
        await loadChallenges(true);
        showMessage('일부 지역 등록 실패', `${completed}/${missing.length}개가 추가됐습니다.\n다시 실행하면 이미 등록된 지역은 건너뜁니다.\n${getErrorMessage(error, '지역 저장 오류')}`);
        return;
      }
      await loadDetail(detail.challengeId);
      await loadChallenges(true);
      showMessage('지역 가져오기 완료', `${completed}개 지역을 챌린지에 등록했습니다. 목표 지역 수도 확인해 주세요.`);
    } catch (error) {
      showMessage('가져오기 실패', getErrorMessage(error, '지도 템플릿 지역을 불러오지 못했습니다.'));
    } finally {
      setRegionImporting(false);
      setRegionImportProgress('');
    }
  };
  const loadChallenges = useCallback(
    async (refresh = false) => {
      try {
        if (refresh) {
          setRefreshing(true);
        } else {
          setLoading(true);
        }
        setError(null);
        const { data } = await getAdminChallenges();
        setChallenges(data ?? []);
      } catch (err) {
        console.error('챌린지 목록 조회 실패:', err);
        setError(
          getErrorMessage(
            err,
            '챌린지 목록을 불러오지 못했습니다.'
          )
        );
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    []
  );
  const loadDetail = useCallback(async (id: number) => {
    try {
      setDetailLoading(true);
      const { data } = await getAdminChallengeDetail(id);
      console.log('지도 템플릿 API 실제 응답:', JSON.stringify(data, null, 2));
      setDetail(data);
    } catch (err) {
      showMessage(
        '조회 실패',
        getErrorMessage(
          err,
          '챌린지 상세 정보를 불러오지 못했습니다.'
        )
      );
    } finally {
      setDetailLoading(false);
    }
  }, []);
  useEffect(() => {
    void loadChallenges();
  }, [loadChallenges]);
  const loadMapTemplates = useCallback(async () => {
    try {
      setMapTemplatesLoading(true);
      setMapTemplatesError(null);
      const response = await getAdminMapTemplates();
      const payload: unknown = response.data;
      const nested = (value: unknown, key: string): unknown =>
        value !== null && typeof value === 'object'
          ? (value as Record<string, unknown>)[key]
          : undefined;
      const candidates: unknown[] = [
        payload,
        nested(payload, 'data'),
        nested(payload, 'content'),
        nested(payload, 'templates'),
        nested(nested(payload, 'data'), 'content'),
        nested(nested(payload, 'data'), 'templates'),
      ];
      const templates = candidates.find(Array.isArray);
      if (!Array.isArray(templates)) {
        setMapTemplates([]);
        throw new Error('지도 템플릿 API 응답이 배열 형식이 아닙니다.');
      }
      setMapTemplates(templates as AdminMapTemplate[]);
    } catch (err) {
      console.error('지도 템플릿 조회 실패:', err);
      setMapTemplates([]);
      setMapTemplatesError(err instanceof Error && err.message.startsWith('지도 템플릿 API')
        ? err.message
        : getErrorMessage(err, '지도 템플릿을 불러오지 못했습니다.'));
    } finally {
      setMapTemplatesLoading(false);
    }
  }, []);
  useEffect(() => {
    void loadMapTemplates();
  }, [loadMapTemplates]);
  const selectedMapTemplate = mapTemplates.find(
    (template) => template.mapTemplateId === form.mapTemplateId
  );
  const selectChallenge = (challenge: AdminChallenge) => {
    if (saving || regionSaving || toggling) return;
    setSelectedId(challenge.challengeId);
    setDetail(null);
    setMode('view');
    setRegionMode('none');
    void loadDetail(challenge.challengeId);
  };
  const startCreate = () => {
    setSelectedId(null);
    setDetail(null);
    setForm({ ...EMPTY_CHALLENGE });
    setMode('create');
    setRegionMode('none');
  };
  const startEdit = () => {
    if (!detail) return;
    setForm(toChallengeForm(detail));
    setMode('edit');
    setRegionMode('none');
  };
  const cancelForm = () => {
    setMode('view');
    setRegionMode('none');
  };
  const closeDetail = () => {
    if (saving || regionSaving || toggling) return;
    setSelectedId(null);
    setDetail(null);
    setMode('view');
    setRegionMode('none');
  };
  const changeForm = (
    key: keyof ChallengeForm,
    value: string
  ) => {
    setForm((prev) => ({
      ...prev,
      [key]: value,
    }));
  };
  const saveChallenge = async () => {
    if (saving) return;
    if (!form.title.trim()) {
      showMessage('입력 오류', '챌린지 제목을 입력해 주세요.');
      return;
    }
    if (!form.challengeType.trim()) {
      showMessage('입력 오류', '챌린지 유형을 선택해 주세요.');
      return;
    }
    const targetCount = Number(form.targetCount);
    if (
      !Number.isInteger(targetCount) ||
      targetCount < 1
    ) {
      showMessage(
        '입력 오류',
        '목표 지역 수는 1 이상의 정수여야 합니다.'
      );
      return;
    }
    try {
      setSaving(true);
      if (mode === 'create') {
        const { data } = await createAdminChallenge({
          title: form.title.trim(),
          description: form.description.trim() || null,
          challengeType: form.challengeType as ChallengeType,
          targetCount,
          badgeImageUrl:
            form.badgeImageUrl.trim() || null,
          coverImageUrl:
            form.coverImageUrl.trim() || null,
          mapTemplateId: form.mapTemplateId,
          regions: [],
        });
        setSelectedId(data.challengeId);
        setDetail(data);
      } else if (mode === 'edit' && detail) {
        const { data } = await updateAdminChallenge(
          detail.challengeId,
          {
            title: form.title.trim(),
            description: form.description.trim() || null,
            challengeType:
              form.challengeType as ChallengeType,
            targetCount,
            badgeImageUrl:
              form.badgeImageUrl.trim() || null,
            coverImageUrl:
              form.coverImageUrl.trim() || null,
            mapTemplateId: form.mapTemplateId,
          }
        );
        setDetail(data);
      }
      setMode('view');
      await loadChallenges(true);
      showMessage(
        '저장 완료',
        '챌린지 정보가 저장되었습니다.'
      );
    } catch (err) {
      console.error('챌린지 저장 실패:', err);
      showMessage(
        '저장 실패',
        getErrorMessage(
          err,
          '챌린지를 저장하지 못했습니다.'
        )
      );
    } finally {
      setSaving(false);
    }
  };
  const toggleActive = async (
    challenge: AdminChallenge,
    nextActive: boolean
  ) => {
    if (toggling) return;
    if (
      nextActive &&
      challenge.regionCount !== challenge.targetCount
    ) {
      showMessage(
        '활성화할 수 없습니다',
        `목표 지역 수는 ${challenge.targetCount}개인데 현재 등록된 지역은 ${challenge.regionCount}개입니다.\n지역을 먼저 등록해 주세요.`
      );
      return;
    }
    try {
      setToggling(true);
      const { data } = await updateAdminChallengeActive(
        challenge.challengeId,
        nextActive
      );
      setDetail(data);
      await loadChallenges(true);
    } catch (err) {
      showMessage(
        '상태 변경 실패',
        getErrorMessage(
          err,
          '챌린지 상태를 변경하지 못했습니다.'
        )
      );
    } finally {
      setToggling(false);
    }
  };
  const startAddRegion = () => {
    setRegionMode('create');
    setEditingRegionId(null);
    setRegionForm({ ...EMPTY_REGION });
  };
  const startEditRegion = (
    region: AdminChallengeRegion
  ) => {
    setRegionMode('edit');
    setEditingRegionId(region.regionId);
    setRegionForm(toRegionForm(region));
  };
  const changeRegionForm = (
    key: keyof RegionForm,
    value: string
  ) => {
    setRegionForm((prev) => ({
      ...prev,
      [key]: value,
    }));
  };
  const saveRegion = async () => {
    if (!detail || regionSaving) return;
    if (
      !regionForm.regionCode.trim() ||
      !regionForm.regionName.trim()
    ) {
      showMessage(
        '입력 오류',
        '지역 코드와 지역 이름을 입력해 주세요.'
      );
      return;
    }
    const orderText = regionForm.displayOrder.trim();
    const displayOrder =
      orderText === '' ? null : Number(orderText);
    if (
      displayOrder !== null &&
      (!Number.isInteger(displayOrder) ||
        displayOrder < 0)
    ) {
      showMessage(
        '입력 오류',
        '표시 순서는 0 이상의 정수여야 합니다.'
      );
      return;
    }
    const payload: AdminChallengeRegionRequest = {
      regionCode: regionForm.regionCode.trim(),
      regionName: regionForm.regionName.trim(),
      displayOrder,
    };
    try {
      setRegionSaving(true);
      if (regionMode === 'create') {
        const { data } = await addAdminChallengeRegion(
          detail.challengeId,
          payload
        );
        setDetail(data);
      } else if (
        regionMode === 'edit' &&
        editingRegionId !== null
      ) {
        const { data } = await updateAdminChallengeRegion(
          detail.challengeId,
          editingRegionId,
          payload
        );
        setDetail(data);
      }
      setRegionMode('none');
      setEditingRegionId(null);
      setRegionForm({ ...EMPTY_REGION });
      await loadChallenges(true);
    } catch (err) {
      showMessage(
        '지역 저장 실패',
        getErrorMessage(
          err,
          '지역 정보를 저장하지 못했습니다.'
        )
      );
    } finally {
      setRegionSaving(false);
    }
  };
  const removeRegion = (
    region: AdminChallengeRegion
  ) => {
    if (!detail) return;
    confirmAction(
      '지역 삭제',
      `"${region.regionName}" 지역을 삭제하시겠습니까?`,
      () => {
        void (async () => {
          try {
            setRegionSaving(true);
            await deleteAdminChallengeRegion(
              detail.challengeId,
              region.regionId
            );
            await loadDetail(detail.challengeId);
            await loadChallenges(true);
          } catch (err) {
            showMessage(
              '삭제 실패',
              getErrorMessage(
                err,
                '지역을 삭제하지 못했습니다.'
              )
            );
          } finally {
            setRegionSaving(false);
          }
        })();
      }
    );
  };
  const activeCount = challenges.filter(
    (item) => item.active
  ).length;
  const showPanel =
    mode !== 'view' || selectedId !== null;
  return (
    <ScrollView
      className="flex-1 bg-admin-background"
      contentContainerStyle={{
        paddingHorizontal: compact ? 20 : 32,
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
            compact
              ? 'mb-8 gap-4'
              : 'mb-8 flex-row items-center justify-between'
          }
        >
          <View>
            <View className="mb-2 flex-row items-center">
              <Compass
                size={15}
                color={COLORS.primary}
              />
              <Text className="ml-2 font-pretendard-medium text-[12px] text-admin-primary">
                CHALLENGE MANAGEMENT
              </Text>
            </View>
            <Text className="font-pretendard-semibold text-[26px] text-admin-text">
              챌린지 관리
            </Text>
            <Text className="mt-2 font-pretendard text-[13px] text-admin-muted">
              여행 스크래치 챌린지를 등록하고 지역을 관리합니다.
            </Text>
          </View>
          <View className="flex-row flex-wrap gap-3">
            <Pressable
              onPress={() => void loadChallenges(true)}
              disabled={refreshing}
              className="flex-row items-center justify-center rounded-lg border border-admin-border bg-admin-surface px-4 py-3"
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
            <Pressable
              onPress={startCreate}
              className="flex-row items-center justify-center rounded-lg bg-admin-primary px-5 py-3"
            >
              <Plus
                size={17}
                color="#0B1424"
              />
              <Text className="ml-2 font-pretendard-semibold text-[12px] text-admin-background">
                새 챌린지
              </Text>
            </Pressable>
          </View>
        </View>
        <View className="mb-6 flex-row flex-wrap gap-4">
          <View className="min-w-[180px] flex-1 rounded-xl border border-admin-border bg-admin-surface p-5">
            <Text className="font-pretendard-medium text-[13px] text-admin-secondary">
              전체 챌린지
            </Text>
            <Text className="mt-3 font-pretendard-semibold text-[30px] text-admin-text">
              {challenges.length}
            </Text>
            <Text className="mt-3 font-pretendard text-[12px] text-admin-muted">
              등록된 모든 챌린지
            </Text>
          </View>
          <View className="min-w-[180px] flex-1 rounded-xl border border-admin-border bg-admin-surface p-5">
            <Text className="font-pretendard-medium text-[13px] text-admin-secondary">
              활성 챌린지
            </Text>
            <Text className="mt-3 font-pretendard-semibold text-[30px] text-admin-success">
              {activeCount}
            </Text>
            <Text className="mt-3 font-pretendard text-[12px] text-admin-muted">
              사용자에게 공개 중
            </Text>
          </View>
          <View className="min-w-[180px] flex-1 rounded-xl border border-admin-border bg-admin-surface p-5">
            <Text className="font-pretendard-medium text-[13px] text-admin-secondary">
              비활성 챌린지
            </Text>
            <Text className="mt-3 font-pretendard-semibold text-[30px] text-admin-text">
              {challenges.length - activeCount}
            </Text>
            <Text className="mt-3 font-pretendard text-[12px] text-admin-muted">
              준비 중 또는 비공개
            </Text>
          </View>
        </View>
        <View
          className={wide ? 'flex-row items-start' : ''}
          style={{ gap: 20 }}
        >
          {(!compact || !showPanel) && (
            <View className="min-w-0 flex-1 overflow-hidden rounded-xl border border-admin-border bg-admin-surface">
              <View className="border-b border-admin-border px-5 py-5">
                <Text className="font-pretendard-semibold text-[16px] text-admin-text">
                  챌린지 목록
                </Text>
                <Text className="mt-1 font-pretendard text-[12px] text-admin-muted">
                  챌린지를 선택하면 상세 정보를 확인할 수 있습니다.
                </Text>
              </View>
              {loading ? (
                <View className="items-center py-20">
                  <ActivityIndicator color={COLORS.primary} />
                </View>
              ) : error ? (
                <View className="items-center px-5 py-16">
                  <Text className="text-admin-error">
                    {error}
                  </Text>
                  <Pressable
                    onPress={() => void loadChallenges()}
                    className="mt-4 rounded-lg border border-admin-border px-4 py-2"
                  >
                    <Text className="text-admin-text">
                      다시 시도
                    </Text>
                  </Pressable>
                </View>
              ) : challenges.length === 0 ? (
                <View className="items-center px-5 py-20">
                  <Compass
                    size={34}
                    color={COLORS.muted}
                  />
                  <Text className="mt-4 font-pretendard-semibold text-[14px] text-admin-text">
                    등록된 챌린지가 없습니다.
                  </Text>
                  <Text className="mt-2 font-pretendard text-[12px] text-admin-muted">
                    새 챌린지를 등록해 보세요.
                  </Text>
                </View>
              ) : (
                challenges.map((challenge) => {
                  const selected =
                    selectedId === challenge.challengeId;
                  return (
                    <Pressable
                      key={challenge.challengeId}
                      onPress={() =>
                        selectChallenge(challenge)
                      }
                      className={`flex-row items-center border-b border-admin-border px-5 py-4 ${
                        selected
                          ? 'bg-admin-primaryMuted'
                          : 'active:bg-admin-hover'
                      }`}
                    >
                      <View className="h-12 w-12 items-center justify-center overflow-hidden rounded-lg border border-admin-border bg-admin-elevated">
                        {challenge.coverImageUrl ? (
                          <Image
                            source={{
                              uri: challenge.coverImageUrl,
                            }}
                            style={{
                              width: 48,
                              height: 48,
                            }}
                          />
                        ) : (
                          <Map
                            size={23}
                            color={COLORS.muted}
                          />
                        )}
                      </View>
                      <View className="ml-4 min-w-0 flex-1">
                        <Text
                          className="font-pretendard-semibold text-[14px] text-admin-text"
                          numberOfLines={1}
                        >
                          {challenge.title}
                        </Text>
                        <Text className="mt-1 font-pretendard text-[12px] text-admin-muted">
                          {getTypeLabel(
                            challenge.challengeType
                          )}{' '}
                          · {challenge.regionCount} /{' '}
                          {challenge.targetCount}개 지역
                        </Text>
                      </View>
                      <View className="mr-3">
                        <StatusBadge
                          active={challenge.active}
                        />
                      </View>
                      <ChevronRight
                        size={18}
                        color={COLORS.muted}
                      />
                    </Pressable>
                  );
                })
              )}
            </View>
          )}
          {showPanel && (
            <View
              className="overflow-hidden rounded-xl border border-admin-border bg-admin-surface"
              style={{
                width: wide ? 440 : '100%',
              }}
            >
              <View className="flex-row items-center justify-between border-b border-admin-border px-5 py-5">
                <View>
                  <Text className="font-pretendard-semibold text-[16px] text-admin-text">
                    {mode === 'create'
                      ? '새 챌린지 등록'
                      : mode === 'edit'
                        ? '챌린지 수정'
                        : '챌린지 상세'}
                  </Text>
                  <Text className="mt-1 font-pretendard text-[12px] text-admin-muted">
                    {mode === 'create'
                      ? '기본 정보를 등록합니다.'
                      : '챌린지와 지역 정보를 관리합니다.'}
                  </Text>
                </View>
                <Pressable
                  onPress={closeDetail}
                  className="h-9 w-9 items-center justify-center rounded-lg active:bg-admin-hover"
                >
                  <X
                    size={19}
                    color={COLORS.secondary}
                  />
                </Pressable>
              </View>
              {detailLoading && mode === 'view' ? (
                <View className="items-center py-20">
                  <ActivityIndicator
                    color={COLORS.primary}
                  />
                </View>
              ) : mode === 'create' || mode === 'edit' ? (
                <View className="p-5">
                  <InputField
                    label="챌린지 제목"
                    value={form.title}
                    onChangeText={(value) =>
                      changeForm('title', value)
                    }
                    placeholder="예: 전국 여행 스크래치 지도"
                  />
                  <InputField
                    label="설명"
                    value={form.description}
                    onChangeText={(value) =>
                      changeForm('description', value)
                    }
                    placeholder="챌린지 설명"
                    multiline
                  />
                  <Text className="mb-2 font-pretendard-medium text-[12px] text-admin-secondary">
                    챌린지 유형
                  </Text>
                  <View className="mb-4 flex-row flex-wrap gap-2">
                    {TYPES.map((item) => (
                      <Pressable
                        key={item.value}
                        onPress={() =>
                          changeForm(
                            'challengeType',
                            item.value
                          )
                        }
                        className={`rounded-lg border px-4 py-3 ${
                          form.challengeType === item.value
                            ? 'border-admin-primary bg-admin-primaryMuted'
                            : 'border-admin-border bg-admin-elevated'
                        }`}
                      >
                        <Text
                          className={`font-pretendard-medium text-[12px] ${
                            form.challengeType === item.value
                              ? 'text-admin-primary'
                              : 'text-admin-secondary'
                          }`}
                        >
                          {item.label}
                        </Text>
                      </Pressable>
                    ))}
                  </View>
                  <InputField
                    label="목표 지역 수"
                    value={form.targetCount}
                    onChangeText={(value) =>
                      changeForm('targetCount', value)
                    }
                    placeholder="예: 32"
                  />
                  <InputField
                    label="커버 이미지 URL"
                    value={form.coverImageUrl}
                    onChangeText={(value) =>
                      changeForm('coverImageUrl', value)
                    }
                    placeholder="https://..."
                  />
                  <InputField
                    label="배지 이미지 URL"
                    value={form.badgeImageUrl}
                    onChangeText={(value) =>
                      changeForm('badgeImageUrl', value)
                    }
                    placeholder="https://..."
                  />
                  <View className="mt-3 rounded-lg border border-admin-border bg-admin-elevated p-4">
                    <View className="mb-3 flex-row items-center justify-between">
                      <View className="flex-row items-center">
                        <Map size={17} color={COLORS.primary} />
                        <Text className="ml-2 font-pretendard-semibold text-[13px] text-admin-text">
                          지도 템플릿 선택
                        </Text>
                      </View>
                      <View className="flex-row items-center gap-2">
                        <Pressable
                          onPress={() => setTemplateModalVisible(true)}
                          className="flex-row items-center rounded-lg border border-admin-primary px-3 py-2"
                        >
                          <Plus size={14} color={COLORS.primary} />
                          <Text className="ml-1 font-pretendard-medium text-[12px] text-admin-primary">새 템플릿</Text>
                        </Pressable>
                      <Pressable
                        onPress={() => void loadMapTemplates()}
                        disabled={mapTemplatesLoading}
                        className="rounded-lg border border-admin-border px-3 py-2"
                      >
                        <RefreshCw size={15} color={COLORS.secondary} />
                      </Pressable>
                      </View>
                    </View>
                    <Text className="mb-4 font-pretendard text-[12px] leading-5 text-admin-muted">
                      챌린지에서 사용할 스크래치 지도 템플릿을 선택합니다.
                    </Text>
                    {mapTemplatesLoading ? (
                      <View className="items-center py-5">
                        <ActivityIndicator color={COLORS.primary} />
                      </View>
                    ) : mapTemplatesError ? (
                      <Text className="font-pretendard text-[12px] text-admin-error">
                        {mapTemplatesError}
                      </Text>
                    ) : (
                      <View className="gap-2">
                        <Pressable
                          onPress={() => setForm((prev) => ({ ...prev, mapTemplateId: null }))}
                          className={`rounded-lg border p-3 ${
                            form.mapTemplateId === null
                              ? 'border-admin-primary bg-admin-primaryMuted'
                              : 'border-admin-border bg-admin-surface'
                          }`}
                        >
                          <Text className={`font-pretendard-medium text-[12px] ${
                            form.mapTemplateId === null ? 'text-admin-primary' : 'text-admin-secondary'
                          }`}>
                            지도 템플릿 없음
                          </Text>
                        </Pressable>
                        {mapTemplates.map((template) => {
                          const selected = form.mapTemplateId === template.mapTemplateId;
                          return (
                            <Pressable
                              key={template.mapTemplateId}
                              onPress={() => setForm((prev) => ({
                                ...prev,
                                mapTemplateId: template.mapTemplateId,
                              }))}
                              className={`rounded-lg border p-3 ${
                                selected
                                  ? 'border-admin-primary bg-admin-primaryMuted'
                                  : 'border-admin-border bg-admin-surface'
                              }`}
                            >
                              <View className="flex-row items-center justify-between">
                                <Text className={`flex-1 font-pretendard-medium text-[13px] ${
                                  selected ? 'text-admin-primary' : 'text-admin-text'
                                }`}>
                                  {template.name}
                                </Text>
                                {selected && <ShieldCheck size={17} color={COLORS.primary} />}
                              </View>
                              <Text className="mt-2 font-pretendard text-[11px] text-admin-muted">
                                지도 ID #{template.mapTemplateId} · 등록된 영역 {template.regionCount}개
                              </Text>
                              {template.description ? (
                                <Text className="mt-2 font-pretendard text-[11px] leading-5 text-admin-secondary">
                                  {template.description}
                                </Text>
                              ) : null}
                            </Pressable>
                          );
                        })}
                        {mapTemplates.length === 0 && (
                          <Text className="py-3 text-center font-pretendard text-[12px] text-admin-muted">
                            등록된 지도 템플릿이 없습니다.
                          </Text>
                        )}
                      </View>
                    )}
                    {selectedMapTemplate && (
                      <View className="mt-4 border-t border-admin-border pt-3">
                        <Text className="font-pretendard-medium text-[12px] text-admin-primary">
                          선택된 지도: {selectedMapTemplate.name}
                        </Text>
                        <Text className="mt-1 font-pretendard text-[11px] text-admin-muted">
                          등록된 지도 영역 {selectedMapTemplate.regionCount}개
                        </Text>
                      </View>
                    )}
                  </View>
                  <View className="mt-6 flex-row gap-3">
                    <Pressable
                      onPress={cancelForm}
                      disabled={saving}
                      className="h-11 flex-1 items-center justify-center rounded-lg border border-admin-border bg-admin-elevated"
                    >
                      <Text className="font-pretendard-medium text-[13px] text-admin-secondary">
                        취소
                      </Text>
                    </Pressable>
                    <Pressable
                      onPress={() => void saveChallenge()}
                      disabled={saving}
                      className="h-11 flex-1 flex-row items-center justify-center rounded-lg bg-admin-primary"
                    >
                      {saving ? (
                        <ActivityIndicator
                          color="#0B1424"
                          size="small"
                        />
                      ) : (
                        <Save
                          size={16}
                          color="#0B1424"
                        />
                      )}
                      <Text className="ml-2 font-pretendard-semibold text-[13px] text-admin-background">
                        {saving ? '저장 중' : '저장하기'}
                      </Text>
                    </Pressable>
                  </View>
                </View>
              ) : detail ? (
                <View className="p-5">
                  <ChallengeImage
                    uri={detail.coverImageUrl}
                    height={160}
                  />
                  <View className="mt-5 flex-row items-center justify-between">
                    <View className="rounded-md border border-admin-border bg-admin-elevated px-3 py-1.5">
                      <Text className="font-pretendard-medium text-[11px] text-admin-secondary">
                        {getTypeLabel(
                          detail.challengeType
                        )}
                      </Text>
                    </View>
                    <StatusBadge active={detail.active} />
                  </View>
                  <Text className="mt-4 font-pretendard-semibold text-[19px] text-admin-text">
                    {detail.title}
                  </Text>
                  <Text className="mt-2 font-pretendard text-[13px] leading-6 text-admin-secondary">
                    {detail.description ||
                      '등록된 설명이 없습니다.'}
                  </Text>
                  <Text className="mt-2 font-pretendard text-[11px] text-admin-muted">
                    챌린지 ID #{detail.challengeId}
                  </Text>
                  <View className="mt-4 rounded-lg border border-admin-border bg-admin-elevated p-4">
                    <View className="flex-row items-center">
                      <Map size={17} color={COLORS.primary} />
                      <Text className="ml-2 font-pretendard-semibold text-[13px] text-admin-text">
                        연결된 지도 템플릿
                      </Text>
                    </View>
                    {detail.mapTemplateId != null ? (
                      <>
                        <Text className="mt-3 font-pretendard-medium text-[13px] text-admin-text">
                          {mapTemplates.find((item) => item.mapTemplateId === detail.mapTemplateId)?.name
                            ?? `지도 #${detail.mapTemplateId}`}
                        </Text>
                        <Text className="mt-1 font-pretendard text-[11px] text-admin-muted">
                          지도 템플릿 ID #{detail.mapTemplateId}
                        </Text>
                      </>
                    ) : (
                      <Text className="mt-3 font-pretendard text-[12px] text-admin-muted">
                        연결된 지도 템플릿이 없습니다.
                      </Text>
                    )}
                  </View>
                  <View className="mt-5 rounded-lg border border-admin-border bg-admin-elevated p-4">
                    <View className="flex-row items-center justify-between">
                      <Text className="font-pretendard-medium text-[12px] text-admin-secondary">
                        등록된 지역
                      </Text>
                      <Text className="font-pretendard-semibold text-[15px] text-admin-text">
                        {detail.regionCount} /{' '}
                        {detail.targetCount}
                      </Text>
                    </View>
                    <View className="mt-3 h-2 overflow-hidden rounded-full bg-admin-border">
                      <View
                        className="h-full rounded-full bg-admin-primary"
                        style={{
                          width: `${
                            detail.targetCount > 0
                              ? Math.min(
                                  100,
                                  (detail.regionCount /
                                    detail.targetCount) *
                                    100
                                )
                              : 0
                          }%`,
                        }}
                      />
                    </View>
                    <Text className="mt-3 font-pretendard text-[11px] text-admin-muted">
                      활성화하려면 등록된 지역 수와 목표
                      지역 수가 일치해야 합니다.
                    </Text>
                  </View>
                  <View className="mt-5 flex-row items-center justify-between rounded-lg border border-admin-border px-4 py-4">
                    <View className="flex-1">
                      <Text className="font-pretendard-semibold text-[13px] text-admin-text">
                        챌린지 활성화
                      </Text>
                      <Text className="mt-1 font-pretendard text-[11px] text-admin-muted">
                        활성화하면 사용자에게 공개됩니다.
                      </Text>
                    </View>
                    <Switch
                      value={detail.active}
                      disabled={toggling}
                      onValueChange={(value) =>
                        void toggleActive(detail, value)
                      }
                      trackColor={{
                        false: '#405672',
                        true: '#79AFFF',
                      }}
                      thumbColor="#F1F5FB"
                    />
                  </View>
                  <Pressable
                    onPress={startEdit}
                    className="mt-4 h-11 flex-row items-center justify-center rounded-lg border border-admin-border bg-admin-elevated active:bg-admin-hover"
                  >
                    <Edit3
                      size={16}
                      color={COLORS.secondary}
                    />
                    <Text className="ml-2 font-pretendard-medium text-[13px] text-admin-secondary">
                      챌린지 정보 수정
                    </Text>
                  </Pressable>
                  <View className="mt-7 border-t border-admin-border pt-6">
                    <View className="mb-4 flex-row items-center justify-between">
                      <View>
                        <Text className="font-pretendard-semibold text-[15px] text-admin-text">
                          지역 관리
                        </Text>
                        <Text className="mt-1 font-pretendard text-[11px] text-admin-muted">
                          스크래치 대상 지역을 등록합니다.
                        </Text>
                      </View>
                      <Pressable
                        onPress={startAddRegion}
                        className="flex-row items-center rounded-lg border border-admin-border bg-admin-elevated px-3 py-2.5"
                      >
                        <Plus
                          size={15}
                          color={COLORS.primary}
                        />
                        <Text className="ml-1 font-pretendard-medium text-[12px] text-admin-primary">
                          지역 추가
                        </Text>
                      </Pressable>
                    </View>
                                          <Pressable
                        onPress={() => void importTemplateRegions()}
                        disabled={regionImporting || regionSaving || detail.mapTemplateId == null}
                        className="mb-4 flex-row items-center justify-center rounded-lg border border-admin-primary bg-admin-primaryMuted px-4 py-3"
                      >
                        {regionImporting ? <ActivityIndicator size="small" color={COLORS.primary} /> : <Map size={16} color={COLORS.primary} />}
                        <Text className="ml-2 font-pretendard-medium text-[12px] text-admin-primary">
                          {regionImporting ? regionImportProgress : '지도 템플릿에서 지역 가져오기'}
                        </Text>
                      </Pressable>
{regionMode !== 'none' && (
                      <View className="mb-4 rounded-lg border border-admin-border bg-admin-elevated p-4">
                        <Text className="mb-4 font-pretendard-semibold text-[13px] text-admin-text">
                          {regionMode === 'create'
                            ? '새 지역 등록'
                            : '지역 정보 수정'}
                        </Text>
                        <InputField
                          label="지역 코드"
                          value={regionForm.regionCode}
                          onChangeText={(value) =>
                            changeRegionForm(
                              'regionCode',
                              value
                            )
                          }
                          placeholder="예: SEOUL"
                        />
                        <InputField
                          label="지역 이름"
                          value={regionForm.regionName}
                          onChangeText={(value) =>
                            changeRegionForm(
                              'regionName',
                              value
                            )
                          }
                          placeholder="예: 서울"
                        />
                        <InputField
                          label="표시 순서"
                          value={regionForm.displayOrder}
                          onChangeText={(value) =>
                            changeRegionForm(
                              'displayOrder',
                              value
                            )
                          }
                          placeholder="예: 1"
                        />
                        <View className="flex-row gap-2">
                          <Pressable
                            onPress={() =>
                              setRegionMode('none')
                            }
                            disabled={regionSaving}
                            className="h-10 flex-1 items-center justify-center rounded-lg border border-admin-border bg-admin-surface"
                          >
                            <Text className="font-pretendard-medium text-[12px] text-admin-secondary">
                              취소
                            </Text>
                          </Pressable>
                          <Pressable
                            onPress={() =>
                              void saveRegion()
                            }
                            disabled={regionSaving}
                            className="h-10 flex-1 items-center justify-center rounded-lg bg-admin-primary"
                          >
                            <Text className="font-pretendard-semibold text-[12px] text-admin-background">
                              {regionSaving
                                ? '저장 중'
                                : '지역 저장'}
                            </Text>
                          </Pressable>
                        </View>
                      </View>
                    )}
                    {detail.regions.length === 0 ? (
                      <View className="items-center rounded-lg border border-admin-border bg-admin-elevated py-10">
                        <MapPin
                          size={26}
                          color={COLORS.muted}
                        />
                        <Text className="mt-3 font-pretendard text-[12px] text-admin-muted">
                          등록된 지역이 없습니다.
                        </Text>
                      </View>
                    ) : (
                      detail.regions.map((region) => (
                        <View
                          key={region.regionId}
                          className="mb-2 flex-row items-center rounded-lg border border-admin-border bg-admin-elevated px-3 py-3"
                        >
                          <View className="h-9 w-9 items-center justify-center rounded-lg bg-admin-primaryMuted">
                            <MapPin
                              size={17}
                              color={COLORS.primary}
                            />
                          </View>
                          <View className="ml-3 min-w-0 flex-1">
                            <Text className="font-pretendard-medium text-[13px] text-admin-text">
                              {region.regionName}
                            </Text>
                            <Text className="mt-1 font-pretendard text-[11px] text-admin-muted">
                              {region.regionCode}
                              {region.displayOrder != null
                                ? ` · 순서 ${region.displayOrder}`
                                : ''}
                            </Text>
                          </View>
                          <Pressable
                            onPress={() =>
                              startEditRegion(region)
                            }
                            className="h-9 w-9 items-center justify-center rounded-lg"
                          >
                            <Edit3
                              size={15}
                              color={COLORS.secondary}
                            />
                          </Pressable>
                          <Pressable
                            onPress={() =>
                              removeRegion(region)
                            }
                            disabled={regionSaving}
                            className="h-9 w-9 items-center justify-center rounded-lg"
                          >
                            <Trash2
                              size={16}
                              color={COLORS.error}
                            />
                          </Pressable>
                        </View>
                      ))
                    )}
                  </View>
                  <View className="mt-6 flex-row items-start rounded-lg border border-admin-border bg-admin-elevated p-4">
                    <ShieldCheck
                      size={17}
                      color={COLORS.primary}
                    />
                    <Text className="ml-3 flex-1 font-pretendard text-[12px] leading-5 text-admin-secondary">
                      사용자는 여행 일정 완료 후 해당 지역의
                      스크래치를 진행할 수 있습니다.
                      공개 상태는 사용자별로 저장됩니다.
                    </Text>
                  </View>
                </View>
              ) : null}
            </View>
          )}
        </View>
      </View>
        <Modal
          visible={templateModalVisible}
          transparent
          animationType="fade"
          onRequestClose={() => { if (!templateSaving) setTemplateModalVisible(false); }}
        >
          <View className="flex-1 items-center justify-center bg-black/70 px-4">
            <View className="w-full max-w-[520px] overflow-hidden rounded-xl border border-admin-border bg-admin-surface">
              <View className="flex-row items-center justify-between border-b border-admin-border px-5 py-4">
                <View>
                  <Text className="font-pretendard-semibold text-[17px] text-admin-text">새 지도 템플릿 등록</Text>
                  <Text className="mt-1 font-pretendard text-[12px] text-admin-muted">스크래치 지도 기본 정보를 입력합니다.</Text>
                </View>
                <Pressable disabled={templateSaving} onPress={() => setTemplateModalVisible(false)}>
                  <X size={20} color={COLORS.secondary} />
                </Pressable>
              </View>
              <ScrollView className="max-h-[520px]" contentContainerStyle={{ padding: 20 }} keyboardShouldPersistTaps="handled">
                <InputField label="템플릿 이름" value={templateForm.name}
                  onChangeText={(name) => setTemplateForm((prev) => ({ ...prev, name }))}
                  placeholder="예: 전국 여행 지도" />
                <InputField label="설명" value={templateForm.description}
                  onChangeText={(description) => setTemplateForm((prev) => ({ ...prev, description }))}
                  placeholder="예: 17개 시도 스크래치 지도" multiline />
                <InputField label="배경 이미지 URL (선택)" value={templateForm.backgroundImageUrl}
                  onChangeText={(backgroundImageUrl) => setTemplateForm((prev) => ({ ...prev, backgroundImageUrl }))}
                  placeholder="https://..." />
                <Text className="mb-2 font-pretendard-medium text-[12px] text-admin-secondary">지역별 SVG 지도 코드 (필수)</Text>
                <TextInput
                  value={templateSvg}
                  onChangeText={(value) => { setTemplateSvg(value); setTemplateImportCount(0); setTemplateImportError(null); }}
                  placeholder={'<svg viewBox="0 0 800 1000">\n  <path data-region-code="SEOUL" data-region-name="서울" d="M ... Z" />\n</svg>'}
                  placeholderTextColor={COLORS.muted}
                  multiline textAlignVertical="top"
                  className="mb-3 min-h-[160px] rounded-lg border border-admin-border bg-admin-background p-3 font-pretendard text-[12px] text-admin-text"
                  style={{ color: '#F1F5FB' }}
                />
                <Pressable onPress={() => {
                  try {
                    const parsed = parseSvgMap(templateSvg);
                    setTemplateImportCount(parsed.regions.length);
                    setTemplateImportError(null);
                    setTemplateForm(prev => ({ ...prev, viewBox: parsed.viewBox }));
                  } catch (err) {
                    setTemplateImportCount(0);
                    setTemplateImportError(err instanceof Error ? err.message : 'SVG 분석 실패');
                  }
                }} className="mb-3 items-center rounded-lg border border-admin-primary px-4 py-3">
                  <Text className="font-pretendard-medium text-[12px] text-admin-primary">SVG 지역 분석하기</Text>
                </Pressable>
                {templateImportError ? <Text className="mb-3 text-[12px] text-admin-error">{templateImportError}</Text> : null}
                {templateImportCount > 0 ? <Text className="mb-3 text-[12px] text-admin-success">지역 {templateImportCount}개 인식 완료 · viewBox: {templateForm.viewBox}</Text> : null}
                <Text className="font-pretendard text-[12px] leading-5 text-admin-muted">
                  SVG의 각 path에 data-region-code, data-region-name, d 속성이 필요합니다. 지역 코드는 챌린지 지역 코드와 같아야 합니다. viewBox는 SVG에서 자동 추출됩니다.
                </Text>
              </ScrollView>
              <View className="flex-row gap-3 border-t border-admin-border p-5">
                <Pressable disabled={templateSaving} onPress={() => setTemplateModalVisible(false)}
                  className="h-11 flex-1 items-center justify-center rounded-lg border border-admin-border bg-admin-elevated">
                  <Text className="font-pretendard-medium text-[13px] text-admin-secondary">취소</Text>
                </Pressable>
                <Pressable disabled={templateSaving} onPress={() => void saveMapTemplate()}
                  className="h-11 flex-1 flex-row items-center justify-center rounded-lg bg-admin-primary">
                  {templateSaving ? <ActivityIndicator color="#0B1424" /> : <Save size={16} color="#0B1424" />}
                  <Text className="ml-2 font-pretendard-semibold text-[13px] text-admin-background">
                    {templateSaving ? '등록 중' : '등록하기'}
                  </Text>
                </Pressable>
              </View>
            </View>
          </View>
        </Modal>
    </ScrollView>
  );
}
