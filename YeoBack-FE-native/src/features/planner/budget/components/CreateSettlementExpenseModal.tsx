import { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';

import type {
  CreateExpenseRequest,
  ExpenseResponse,
  SettlementExpenseType,
} from '@/api/settlement';
import type { SettlementMemberOption } from './CreateSettlementGroupModal';

interface CreateSettlementExpenseModalProps {
  visible: boolean;
  onClose: () => void;
  members: SettlementMemberOption[];
  expense?: ExpenseResponse | null;
  hasGroupFund?: boolean;
  loading?: boolean;
  onSubmit: (payload: CreateExpenseRequest) => Promise<void> | void;
}

const CATEGORIES = ['숙소', '식비', '교통', '관광', '기타'];
const formatWon = (value: number) => `₩ ${value.toLocaleString('ko-KR')}`;
const parseAmount = (value: string) => Number(value.replace(/[^0-9]/g, ''));
const formatAmount = (value: string) => {
  const digits = value.replace(/[^0-9]/g, '');
  return digits ? Number(digits).toLocaleString('ko-KR') : '';
};
const today = () => {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
};
const validDate = (value: string) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split('-').map(Number);
  const parsed = new Date(year, month - 1, day);
  return parsed.getFullYear() === year && parsed.getMonth() === month - 1 && parsed.getDate() === day;
};

export function CreateSettlementExpenseModal({
  visible,
  onClose,
  members,
  expense,
  hasGroupFund = false,
  loading = false,
  onSubmit,
}: CreateSettlementExpenseModalProps) {
  const isEditing = !!expense;
  const [expenseType, setExpenseType] = useState<SettlementExpenseType>('PERSONAL_ADVANCE');
  const [title, setTitle] = useState('');
  const [amountInput, setAmountInput] = useState('');
  const [expenseDate, setExpenseDate] = useState(today());
  const [category, setCategory] = useState('기타');
  const [memo, setMemo] = useState('');
  const [payerMemberId, setPayerMemberId] = useState<number | null>(null);
  const [participantMemberIds, setParticipantMemberIds] = useState<number[]>([]);
  const [payerPickerOpen, setPayerPickerOpen] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // members 배열 참조가 매 렌더마다 바뀌어도 입력 중인 값이 초기화되지 않도록
  // 모달이 열릴 때와 편집 대상이 바뀔 때만 초기화합니다.
  const memberKey = members.map((member) => `${member.memberId}:${member.role}`).join('|');
  useEffect(() => {
    if (!visible) return;
    const owner = members.find((member) => member.role === 'OWNER');
    setExpenseType(expense?.expenseType ?? 'PERSONAL_ADVANCE');
    setTitle(expense?.title ?? '');
    setAmountInput(expense?.amount != null ? expense.amount.toLocaleString('ko-KR') : '');
    setExpenseDate(expense?.expenseDate ?? today());
    setCategory(expense?.category ?? '기타');
    setMemo(expense?.memo ?? '');
    setPayerMemberId(expense?.payerMemberId ?? owner?.memberId ?? members[0]?.memberId ?? null);
    setParticipantMemberIds(expense ? expense.shares.map((share) => share.memberId) : members.map((member) => member.memberId));
    setPayerPickerOpen(false);
    setError('');
    setSubmitting(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible, expense?.expenseId, memberKey]);

  const amount = useMemo(() => parseAmount(amountInput), [amountInput]);
  const isPersonal = expenseType === 'PERSONAL_ADVANCE';
  const isBusy = loading || submitting;
  const payer = members.find((member) => member.memberId === payerMemberId);
  const share = participantMemberIds.length ? Math.floor(amount / participantMemberIds.length) : 0;
  const remainder = participantMemberIds.length ? amount % participantMemberIds.length : 0;

  const toggleParticipant = (memberId: number) => {
    setParticipantMemberIds((previous) =>
      previous.includes(memberId)
        ? previous.filter((id) => id !== memberId)
        : [...previous, memberId],
    );
  };

  const handleSubmit = async () => {
    setError('');
    if (!title.trim()) return setError('지출명을 입력해 주세요.');
    if (!Number.isSafeInteger(amount) || amount <= 0) return setError('금액을 1원 이상 입력해 주세요.');
    if (!validDate(expenseDate)) return setError('날짜를 YYYY-MM-DD 형식으로 입력해 주세요.');
    if (expenseType === 'GROUP_FUND' && !hasGroupFund) return setError('공동경비를 먼저 생성해 주세요.');
    if (isPersonal && !payer) return setError('선결제자를 선택해 주세요.');
    if (isPersonal && participantMemberIds.length === 0) return setError('정산 참여자를 한 명 이상 선택해 주세요.');
    try {
      setSubmitting(true);
      await onSubmit({
        title: title.trim(),
        amount,
        expenseDate,
        category,
        memo: memo.trim(),
        expenseType,
        payerMemberId: isPersonal ? payer!.memberId : null,
        participantMemberIds: isPersonal ? participantMemberIds : [],
      });
      onClose();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : '지출 저장에 실패했습니다.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View className="flex-1 items-center justify-center bg-black/40 px-4 py-8">
        <View className="w-full max-w-[560px] overflow-hidden rounded-[22px] bg-white" style={{ maxHeight: '90%' }}>
          <View className="flex-row items-center justify-between border-b border-[#EDF0F5] px-6 py-5">
            <Text className="font-pretendard-semibold text-[22px] text-text">{isEditing ? '정산 지출 수정' : '정산 지출 등록'}</Text>
            <Pressable onPress={onClose} disabled={isBusy} accessibilityLabel="닫기" className="px-2 py-1">
              <Text className="text-[24px] text-text-muted">×</Text>
            </Pressable>
          </View>
          <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: 24, gap: 22 }}>
            <View className="gap-3">
              <Text className="font-pretendard-semibold text-[15px] text-text">지출 유형</Text>
              <View className="flex-row gap-3">
                <Pressable onPress={() => setExpenseType('PERSONAL_ADVANCE')} className={`flex-1 items-center rounded-xl border py-3.5 ${isPersonal ? 'border-[#6C93D6] bg-[#EDF3FC]' : 'border-[#DCE5F0] bg-white'}`}>
                  <Text className={`font-pretendard-semibold text-[14px] ${isPersonal ? 'text-[#547BB9]' : 'text-text-muted'}`}>개인 선결제</Text>
                </Pressable>
                <Pressable onPress={() => setExpenseType('GROUP_FUND')} disabled={!hasGroupFund} className={`flex-1 items-center rounded-xl border py-3.5 ${!isPersonal ? 'border-[#6C93D6] bg-[#EDF3FC]' : 'border-[#DCE5F0] bg-white'} ${!hasGroupFund ? 'opacity-40' : ''}`}>
                  <Text className={`font-pretendard-semibold text-[14px] ${!isPersonal ? 'text-[#547BB9]' : 'text-text-muted'}`}>공동경비 지출</Text>
                </Pressable>
              </View>
              <Text className="font-pretendard text-[12px] text-text-muted">{isPersonal ? '한 사람이 먼저 결제한 비용을 참여자들과 나누어 정산합니다.' : '모아 둔 공동경비에서 사용한 금액을 기록합니다.'}</Text>
            </View>

            <View className="gap-2">
              <Text className="font-pretendard-semibold text-[15px] text-text">지출명</Text>
              <TextInput value={title} onChangeText={setTitle} placeholder="예: 호텔 예약" placeholderTextColor="#A0A8B5" maxLength={100} className="rounded-xl border border-[#DCE5F0] px-4 py-3.5 font-pretendard text-[15px] text-text" />
            </View>
            <View className="gap-2">
              <Text className="font-pretendard-semibold text-[15px] text-text">지출 금액</Text>
              <View className="flex-row items-center rounded-xl border border-[#DCE5F0] px-4">
                <TextInput value={amountInput} onChangeText={(value) => setAmountInput(formatAmount(value))} placeholder="0" placeholderTextColor="#A0A8B5" keyboardType="number-pad" className="min-w-0 flex-1 py-3.5 font-pretendard text-[17px] text-text" />
                <Text className="font-pretendard-medium text-[15px] text-text-muted">원</Text>
              </View>
            </View>
            <View className="gap-2">
              <Text className="font-pretendard-semibold text-[15px] text-text">지출 날짜</Text>
              <TextInput value={expenseDate} onChangeText={setExpenseDate} placeholder="YYYY-MM-DD" placeholderTextColor="#A0A8B5" maxLength={10} className="rounded-xl border border-[#DCE5F0] px-4 py-3.5 font-pretendard text-[15px] text-text" />
            </View>
            <View className="gap-2">
              <Text className="font-pretendard-semibold text-[15px] text-text">카테고리</Text>
              <View className="flex-row flex-wrap gap-2">
                {CATEGORIES.map((item) => (
                  <Pressable key={item} onPress={() => setCategory(item)} className={`rounded-lg border px-4 py-2.5 ${category === item ? 'border-[#6C93D6] bg-[#EDF3FC]' : 'border-[#DCE5F0] bg-white'}`}>
                    <Text className={`font-pretendard-medium text-[13px] ${category === item ? 'text-[#547BB9]' : 'text-text-muted'}`}>{item}</Text>
                  </Pressable>
                ))}
              </View>
            </View>

            {isPersonal && (
              <>
                <View className="gap-2">
                  <Text className="font-pretendard-semibold text-[15px] text-text">선결제자</Text>
                  <Text className="font-pretendard text-[13px] text-text-muted">실제로 비용을 먼저 결제한 사람을 선택해 주세요.</Text>
                  <Pressable onPress={() => setPayerPickerOpen((previous) => !previous)} className="flex-row items-center justify-between rounded-xl border border-[#DCE5F0] px-4 py-3.5">
                    <Text className="font-pretendard text-[15px] text-text">{payer ? `${payer.nickname}${payer.role === 'OWNER' ? ' (여행장)' : ''}` : '선결제자 선택'}</Text>
                    <Text className="text-[14px] text-text-muted">{payerPickerOpen ? '▲' : '▼'}</Text>
                  </Pressable>
                  {payerPickerOpen && (
                    <View className="overflow-hidden rounded-xl border border-[#DCE5F0]">
                      {members.map((member) => (
                        <Pressable key={member.memberId} onPress={() => { setPayerMemberId(member.memberId); setPayerPickerOpen(false); }} className={`flex-row items-center justify-between px-4 py-3 ${payerMemberId === member.memberId ? 'bg-[#EDF3FC]' : 'bg-white'}`}>
                          <Text className="font-pretendard text-[14px] text-text">{member.nickname}{member.role === 'OWNER' ? ' (여행장)' : ''}</Text>
                          {payerMemberId === member.memberId && <Text className="text-[#6C93D6]">✓</Text>}
                        </Pressable>
                      ))}
                    </View>
                  )}
                </View>
                <View className="gap-3">
                  <View className="flex-row items-center justify-between">
                    <Text className="font-pretendard-semibold text-[15px] text-text">정산 참여자</Text>
                    <Pressable onPress={() => setParticipantMemberIds(participantMemberIds.length === members.length ? [] : members.map((member) => member.memberId))}>
                      <Text className="font-pretendard-medium text-[13px] text-[#547BB9]">{participantMemberIds.length === members.length ? '전체 해제' : '전체 선택'}</Text>
                    </Pressable>
                  </View>
                  {members.map((member) => {
                    const selected = participantMemberIds.includes(member.memberId);
                    return (
                      <Pressable key={member.memberId} onPress={() => toggleParticipant(member.memberId)} className={`flex-row items-center justify-between rounded-xl border px-4 py-3 ${selected ? 'border-[#B9CEEC] bg-[#F3F7FD]' : 'border-[#DCE5F0] bg-white'}`}>
                        <Text className="font-pretendard text-[14px] text-text">{member.nickname}{member.role === 'OWNER' ? ' (여행장)' : ''}</Text>
                        <View className={`h-5 w-5 items-center justify-center rounded-md border ${selected ? 'border-[#6C93D6] bg-[#6C93D6]' : 'border-[#C8D1DE] bg-white'}`}>
                          {selected && <Text className="text-[12px] text-white">✓</Text>}
                        </View>
                      </Pressable>
                    );
                  })}
                </View>
                {amount > 0 && participantMemberIds.length > 0 && (
                  <View className="gap-2 rounded-xl bg-[#F3F7FD] p-4">
                    <Text className="font-pretendard-semibold text-[14px] text-[#547BB9]">정산 미리보기</Text>
                    <View className="flex-row justify-between"><Text className="text-text-muted">정산 참여 인원</Text><Text>{participantMemberIds.length}명</Text></View>
                    <View className="flex-row justify-between"><Text className="text-text-muted">기본 1인당 부담금</Text><Text className="font-pretendard-semibold text-[#547BB9]">{formatWon(share)}</Text></View>
                    {remainder > 0 && <Text className="font-pretendard text-[12px] text-text-muted">나머지 {remainder}원은 일부 참여자에게 1원씩 추가 배분됩니다.</Text>}
                    <Text className="font-pretendard text-[12px] text-text-muted">선결제자 본인의 부담금은 송금 대상에서 제외됩니다.</Text>
                  </View>
                )}
              </>
            )}

            <View className="gap-2">
              <Text className="font-pretendard-semibold text-[15px] text-text">메모</Text>
              <TextInput value={memo} onChangeText={setMemo} placeholder="지출에 대한 메모를 입력해 주세요." placeholderTextColor="#A0A8B5" multiline maxLength={500} textAlignVertical="top" className="min-h-[90px] rounded-xl border border-[#DCE5F0] px-4 py-3.5 font-pretendard text-[14px] text-text" />
            </View>
            {!!error && <Text className="rounded-xl bg-[#FFF1F1] px-4 py-3 font-pretendard text-[13px] text-[#C25A5A]">{error}</Text>}
          </ScrollView>
          <View className="flex-row gap-3 border-t border-[#EDF0F5] px-6 py-5">
            <Pressable onPress={onClose} disabled={isBusy} className="flex-1 items-center rounded-xl border border-[#DCE5F0] py-3.5"><Text className="font-pretendard-medium text-[15px] text-text">취소</Text></Pressable>
            <Pressable onPress={() => void handleSubmit()} disabled={isBusy} className={`flex-1 items-center rounded-xl py-3.5 ${isBusy ? 'bg-[#AFC4E6]' : 'bg-[#6C93D6]'}`}>
              {isBusy ? <ActivityIndicator color="#FFFFFF" /> : <Text className="font-pretendard-semibold text-[15px] text-white">{isEditing ? '수정하기' : '등록하기'}</Text>}
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}
