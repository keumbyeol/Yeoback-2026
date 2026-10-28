import { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';

import type { PlannerMember } from '@/api/planner';

import type {
  CreateGroupRequest,
  GroupResponse,
} from '@/api/settlement';

// =============================================================================
// 타입
// =============================================================================

export type SettlementMemberOption = PlannerMember;

interface CreateSettlementGroupModalProps {
  visible: boolean;
  onClose: () => void;

  members: SettlementMemberOption[];

  group?: GroupResponse | null;

  loading?: boolean;

  onSubmit: (
    payload: CreateGroupRequest,
  ) => Promise<void> | void;
}

// =============================================================================
// 유틸
// =============================================================================

const formatWon = (value: number) =>
  `${value.toLocaleString('ko-KR')}원`;

const parseAmount = (value: string) => {
  const digits = value.replace(/[^0-9]/g, '');

  if (!digits) return 0;

  return Number(digits);
};

const formatAmountInput = (value: string) => {
  const digits = value.replace(/[^0-9]/g, '');

  if (!digits) return '';

  return Number(digits).toLocaleString('ko-KR');
};

const isOwner = (role?: string | null) =>
  role?.toUpperCase() === 'OWNER';

// =============================================================================
// 컴포넌트
// =============================================================================

export function CreateSettlementGroupModal({
  visible,
  onClose,
  members,
  group,
  loading = false,
  onSubmit,
}: CreateSettlementGroupModalProps) {
  const isEditing = !!group;

  // ---------------------------------------------------------------------------
  // 입력 상태
  // ---------------------------------------------------------------------------

  const [groupName, setGroupName] = useState('');
  const [targetAmount, setTargetAmount] = useState('');
  const [description, setDescription] = useState('');

  const [managerMemberId, setManagerMemberId] =
    useState<number | null>(null);

  const [managerPickerOpen, setManagerPickerOpen] =
    useState(false);

  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // ---------------------------------------------------------------------------
  // 멤버 정리
  // ---------------------------------------------------------------------------

  const normalizedMembers = useMemo(() => {
    const unique = new Map<number, SettlementMemberOption>();

    for (const member of members ?? []) {
      if (
        member == null ||
        !Number.isFinite(member.memberId)
      ) {
        continue;
      }

      unique.set(member.memberId, member);
    }

    return Array.from(unique.values()).sort((a, b) => {
      const aOwner = isOwner(a.role);
      const bOwner = isOwner(b.role);

      if (aOwner && !bOwner) return -1;
      if (!aOwner && bOwner) return 1;

      return a.nickname.localeCompare(
        b.nickname,
        'ko-KR',
      );
    });
  }, [members]);

  const memberIdsKey = normalizedMembers
    .map((member) => member.memberId)
    .join(',');

  const ownerMember = useMemo(
    () =>
      normalizedMembers.find((member) =>
        isOwner(member.role),
      ) ?? null,
    [normalizedMembers],
  );

  // ---------------------------------------------------------------------------
  // 모달 초기화
  //
  // 멤버 배열이 새로 생성되는 것만으로
  // 사용자가 입력한 내용을 초기화하지 않도록 처리
  // ---------------------------------------------------------------------------

  useEffect(() => {
    if (!visible) return;

    setGroupName(group?.groupName ?? '');

    setTargetAmount(
      group?.targetAmount != null
        ? group.targetAmount.toLocaleString('ko-KR')
        : '',
    );

    setDescription(group?.description ?? '');

    setManagerMemberId(
      group?.managerMemberId ?? null,
    );

    setManagerPickerOpen(false);
    setError('');
    setSubmitting(false);
  }, [visible, group?.groupId]);

  // ---------------------------------------------------------------------------
  // 멤버가 비동기로 로딩된 경우 관리자 기본 선택
  // ---------------------------------------------------------------------------

  useEffect(() => {
    if (!visible) return;

    setManagerMemberId((current) => {
      // 수정 모드에서는 기존 관리자를 우선 유지
      if (
        group?.managerMemberId != null &&
        normalizedMembers.some(
          (member) =>
            member.memberId === group.managerMemberId,
        ) &&
        current === null
      ) {
        return group.managerMemberId;
      }

      // 현재 선택한 관리자가 멤버 목록에 있으면 유지
      if (
        current != null &&
        normalizedMembers.some(
          (member) => member.memberId === current,
        )
      ) {
        return current;
      }

      // 멤버 목록이 아직 비어 있으면 대기
      if (normalizedMembers.length === 0) {
        return current;
      }

      // 여행장을 기본 관리자 설정
      return (
        ownerMember?.memberId ??
        normalizedMembers[0].memberId
      );
    });
  }, [
    visible,
    group?.managerMemberId,
    memberIdsKey,
    ownerMember?.memberId,
  ]);

  // ---------------------------------------------------------------------------
  // 계산
  // ---------------------------------------------------------------------------

  const amount = useMemo(
    () => parseAmount(targetAmount),
    [targetAmount],
  );

  const memberCount = normalizedMembers.length;

  const perPersonAmount = useMemo(() => {
    if (memberCount === 0) return 0;

    return Math.floor(amount / memberCount);
  }, [amount, memberCount]);

  const remainder = useMemo(() => {
    if (memberCount === 0) return 0;

    return amount % memberCount;
  }, [amount, memberCount]);

  const selectedManager = useMemo(
    () =>
      normalizedMembers.find(
        (member) =>
          member.memberId === managerMemberId,
      ) ?? null,
    [normalizedMembers, managerMemberId],
  );

  const isBusy = loading || submitting;

  // ---------------------------------------------------------------------------
  // 제출
  // ---------------------------------------------------------------------------

  const handleSubmit = async () => {
    if (isBusy) return;

    setError('');

    if (!groupName.trim()) {
      setError('공동경비 이름을 입력해 주세요.');
      return;
    }

    if (
      !Number.isSafeInteger(amount) ||
      amount <= 0
    ) {
      setError('목표 금액을 1원 이상 입력해 주세요.');
      return;
    }

    if (memberCount === 0) {
      setError(
        '플래너 멤버 정보를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.',
      );
      return;
    }

    if (!selectedManager) {
      setError('공동경비 관리자를 선택해 주세요.');
      return;
    }

    try {
      setSubmitting(true);

      await onSubmit({
        groupName: groupName.trim(),
        targetAmount: amount,
        managerMemberId: selectedManager.memberId,
        description: description.trim(),
      });

      onClose();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : '공동경비 저장에 실패했습니다.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  // ---------------------------------------------------------------------------
  // 렌더링
  // ---------------------------------------------------------------------------

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        behavior={
          Platform.OS === 'ios'
            ? 'padding'
            : undefined
        }
        className="flex-1 justify-center bg-black/45 px-4 py-6"
      >
        <View
          className="w-full max-w-[520px] self-center overflow-hidden rounded-[24px] bg-white"
          style={{
            maxHeight: '92%',
          }}
        >
          {/* ===============================================================
              헤더
          =============================================================== */}

          <View className="flex-row items-center justify-between border-b border-[#EEF1F5] px-6 py-5">
            <View className="flex-1">
              <Text className="font-pretendard-semibold text-[21px] text-[#202938]">
                {isEditing
                  ? '공동경비 수정'
                  : '공동경비 만들기'}
              </Text>

              <Text className="mt-1 font-pretendard text-[13px] text-[#8A94A6]">
                여행 멤버들과 함께 사용할 경비를 설정하세요.
              </Text>
            </View>

            <Pressable
              onPress={onClose}
              disabled={isBusy}
              accessibilityRole="button"
              accessibilityLabel="닫기"
              className="ml-3 h-9 w-9 items-center justify-center rounded-full bg-[#F4F6F9]"
            >
              <Text className="font-pretendard text-[23px] text-[#778397]">
                ×
              </Text>
            </Pressable>
          </View>

          {/* ===============================================================
              입력 영역
          =============================================================== */}

          <ScrollView
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{
              padding: 24,
              paddingBottom: 30,
            }}
          >
            {/* 공동경비 이름 */}

            <View className="mb-6">
              <Text className="mb-2 font-pretendard-semibold text-[14px] text-[#283346]">
                공동경비 이름
              </Text>

              <TextInput
                value={groupName}
                onChangeText={setGroupName}
                placeholder="예: 부산 여행 공동경비"
                placeholderTextColor="#A0A8B5"
                maxLength={50}
                editable={!isBusy}
                className="rounded-xl border border-[#DEE5EF] bg-white px-4 py-3.5 font-pretendard text-[15px] text-[#283346]"
              />
            </View>

            {/* 목표 금액 */}

            <View className="mb-5">
              <Text className="mb-2 font-pretendard-semibold text-[14px] text-[#283346]">
                목표 금액
              </Text>

              <View className="flex-row items-center rounded-xl border border-[#DEE5EF] px-4">
                <TextInput
                  value={targetAmount}
                  onChangeText={(value) =>
                    setTargetAmount(
                      formatAmountInput(value),
                    )
                  }
                  placeholder="0"
                  placeholderTextColor="#A0A8B5"
                  keyboardType="number-pad"
                  editable={!isBusy}
                  className="min-w-0 flex-1 py-3.5 font-pretendard text-[17px] text-[#283346]"
                />

                <Text className="font-pretendard-medium text-[15px] text-[#7D8999]">
                  원
                </Text>
              </View>
            </View>

            {/* =============================================================
                분담금 미리보기
            ============================================================= */}

            <View className="mb-7 rounded-2xl bg-[#F3F7FD] p-4">
              <View className="mb-3 flex-row items-center justify-between">
                <Text className="font-pretendard-semibold text-[14px] text-[#547BB9]">
                  예상 분담금
                </Text>

                <View className="rounded-full bg-white px-3 py-1">
                  <Text className="font-pretendard-medium text-[12px] text-[#547BB9]">
                    {memberCount}명 참여
                  </Text>
                </View>
              </View>

              {memberCount > 0 ? (
                <>
                  <View className="flex-row items-center justify-between">
                    <Text className="font-pretendard text-[13px] text-[#718096]">
                      1인당 기본 금액
                    </Text>

                    <Text className="font-pretendard-semibold text-[19px] text-[#365F9C]">
                      {formatWon(perPersonAmount)}
                    </Text>
                  </View>

                  {remainder > 0 && (
                    <Text className="mt-3 font-pretendard text-[12px] leading-5 text-[#7B8CA5]">
                      나머지 {formatWon(remainder)}은
                      일부 멤버에게 1원씩 추가 배분됩니다.
                    </Text>
                  )}
                </>
              ) : (
                <Text className="font-pretendard text-[13px] leading-5 text-[#7B8CA5]">
                  플래너 멤버 정보를 불러오면
                  예상 분담금이 표시됩니다.
                </Text>
              )}
            </View>

            {/* =============================================================
                관리자 선택
            ============================================================= */}

            <View className="mb-6">
              <Text className="mb-1 font-pretendard-semibold text-[14px] text-[#283346]">
                공동경비 관리자
              </Text>

              <Text className="mb-3 font-pretendard text-[12px] leading-5 text-[#8A94A6]">
                공동경비를 모으고 멤버별 입금을 확인할
                사람을 선택해 주세요.
              </Text>

              {/* 선택 버튼 */}

              <Pressable
                onPress={() => {
                  if (isBusy || memberCount === 0) {
                    return;
                  }

                  setManagerPickerOpen(
                    (prev) => !prev,
                  );
                }}
                disabled={
                  isBusy || memberCount === 0
                }
                accessibilityRole="button"
                className={[
                  'flex-row items-center justify-between rounded-xl border px-4 py-3.5',
                  managerPickerOpen
                    ? 'border-[#6C93D6] bg-[#F8FAFE]'
                    : 'border-[#DEE5EF] bg-white',
                ].join(' ')}
              >
                <View className="min-w-0 flex-1">
                  {selectedManager ? (
                    <View className="flex-row items-center">
                      <View className="mr-3 h-9 w-9 items-center justify-center rounded-full bg-[#E9F0FC]">
                        <Text className="font-pretendard-semibold text-[14px] text-[#547BB9]">
                          {selectedManager.nickname
                            .slice(0, 1)
                            .toUpperCase()}
                        </Text>
                      </View>

                      <View className="flex-1">
                        <Text className="font-pretendard-medium text-[14px] text-[#283346]">
                          {selectedManager.nickname}
                        </Text>

                        <Text className="mt-0.5 font-pretendard text-[11px] text-[#8A94A6]">
                          {isOwner(
                            selectedManager.role,
                          )
                            ? '여행장'
                            : '여행 멤버'}
                        </Text>
                      </View>
                    </View>
                  ) : (
                    <Text className="font-pretendard text-[14px] text-[#9BA5B4]">
                      {memberCount === 0
                        ? '플래너 멤버 정보가 없습니다'
                        : '관리자를 선택해 주세요'}
                    </Text>
                  )}
                </View>

                <Text className="ml-3 font-pretendard text-[13px] text-[#8793A5]">
                  {managerPickerOpen ? '▲' : '▼'}
                </Text>
              </Pressable>

              {/* 멤버 목록 */}

              {managerPickerOpen && (
                <View className="mt-2 overflow-hidden rounded-xl border border-[#DEE5EF] bg-white">
                  {normalizedMembers.map(
                    (member, index) => {
                      const selected =
                        member.memberId ===
                        managerMemberId;

                      return (
                        <Pressable
                          key={member.memberId}
                          onPress={() => {
                            setManagerMemberId(
                              member.memberId,
                            );

                            setManagerPickerOpen(
                              false,
                            );
                          }}
                          disabled={isBusy}
                          accessibilityRole="button"
                          className={[
                            'flex-row items-center px-4 py-3',
                            selected
                              ? 'bg-[#F0F5FD]'
                              : 'bg-white',
                            index > 0
                              ? 'border-t border-[#F0F2F5]'
                              : '',
                          ].join(' ')}
                        >
                          <View
                            className={[
                              'mr-3 h-9 w-9 items-center justify-center rounded-full',
                              selected
                                ? 'bg-[#DCE9FC]'
                                : 'bg-[#F1F3F7]',
                            ].join(' ')}
                          >
                            <Text
                              className={[
                                'font-pretendard-semibold text-[14px]',
                                selected
                                  ? 'text-[#547BB9]'
                                  : 'text-[#778397]',
                              ].join(' ')}
                            >
                              {member.nickname
                                .slice(0, 1)
                                .toUpperCase()}
                            </Text>
                          </View>

                          <View className="min-w-0 flex-1">
                            <Text className="font-pretendard-medium text-[14px] text-[#283346]">
                              {member.nickname}
                            </Text>

                            <Text className="mt-0.5 font-pretendard text-[11px] text-[#8A94A6]">
                              {isOwner(member.role)
                                ? '여행장'
                                : '여행 멤버'}
                            </Text>
                          </View>

                          {selected && (
                            <View className="h-6 w-6 items-center justify-center rounded-full bg-[#6C93D6]">
                              <Text className="font-pretendard-semibold text-[13px] text-white">
                                ✓
                              </Text>
                            </View>
                          )}
                        </Pressable>
                      );
                    },
                  )}
                </View>
              )}

              {memberCount > 0 && (
                <Text className="mt-2 font-pretendard text-[11px] text-[#9BA5B4]">
                  현재 플래너에 참여 중인
                  {` ${memberCount}명`} 중에서
                  선택할 수 있습니다.
                </Text>
              )}
            </View>

            {/* =============================================================
                설명
            ============================================================= */}

            <View className="mb-2">
              <Text className="mb-2 font-pretendard-semibold text-[14px] text-[#283346]">
                설명
                <Text className="font-pretendard text-[12px] text-[#9BA5B4]">
                  {'  '}(선택)
                </Text>
              </Text>

              <TextInput
                value={description}
                onChangeText={setDescription}
                placeholder="공동경비에 대한 설명을 입력해 주세요."
                placeholderTextColor="#A0A8B5"
                multiline
                maxLength={300}
                editable={!isBusy}
                textAlignVertical="top"
                className="min-h-[90px] rounded-xl border border-[#DEE5EF] px-4 py-3.5 font-pretendard text-[14px] text-[#283346]"
              />
            </View>

            {/* 오류 메시지 */}

            {!!error && (
              <View className="mt-4 rounded-xl bg-[#FFF1F1] px-4 py-3">
                <Text className="font-pretendard text-[13px] leading-5 text-[#C25A5A]">
                  {error}
                </Text>
              </View>
            )}
          </ScrollView>

          {/* ===============================================================
              하단 버튼
          =============================================================== */}

          <View className="flex-row gap-3 border-t border-[#EEF1F5] bg-white px-6 py-4">
            <Pressable
              onPress={onClose}
              disabled={isBusy}
              accessibilityRole="button"
              className="flex-1 items-center justify-center rounded-xl border border-[#DEE5EF] py-3.5"
            >
              <Text className="font-pretendard-medium text-[15px] text-[#64748B]">
                취소
              </Text>
            </Pressable>

            <Pressable
              onPress={() => void handleSubmit()}
              disabled={
                isBusy || memberCount === 0
              }
              accessibilityRole="button"
              className={[
                'flex-1 items-center justify-center rounded-xl py-3.5',
                isBusy || memberCount === 0
                  ? 'bg-[#B9CAE3]'
                  : 'bg-[#6C93D6]',
              ].join(' ')}
            >
              {isBusy ? (
                <ActivityIndicator
                  color="#FFFFFF"
                />
              ) : (
                <Text className="font-pretendard-semibold text-[15px] text-white">
                  {isEditing
                    ? '수정하기'
                    : '공동경비 만들기'}
                </Text>
              )}
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}