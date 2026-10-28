import { useCallback, useEffect, useState } from 'react';

import {
  ActivityIndicator,
  Alert,
  Modal,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';

import {
  createUserAccount,
  deleteUserAccount,
  getUserAccounts,
  setPrimaryUserAccount,
  updateUserAccount,
  type AccountInput,
  type UserAccount,
} from '@/api/userAccounts';

type Props = {
  visible: boolean;
  onClose: () => void;
};

const EMPTY: AccountInput = {
  bankName: '',
  accountNumber: '',
  accountHolder: '',
};

export default function AccountManagementModal({
  visible,
  onClose,
}: Props) {
  const [accounts, setAccounts] = useState<UserAccount[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const [editingId, setEditingId] = useState<number | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState<AccountInput>(EMPTY);

  const [error, setError] = useState('');

  // ============================================================
  // 계좌 목록 조회
  // ============================================================

  const reload = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const data = await getUserAccounts();
      setAccounts(data);
    } catch (err) {
      console.error('계좌 목록 조회 실패:', err);

      setError(
        '계좌 목록을 불러오지 못했어요. 잠시 후 다시 시도해 주세요.',
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (visible) {
      void reload();
    } else {
      setFormOpen(false);
      setEditingId(null);
      setForm(EMPTY);
      setError('');
    }
  }, [visible, reload]);

  // ============================================================
  // 계좌 추가
  // ============================================================

  const beginAdd = () => {
    setEditingId(null);
    setForm(EMPTY);
    setFormOpen(true);
    setError('');
  };

  // ============================================================
  // 계좌 수정
  // ============================================================

  const beginEdit = (account: UserAccount) => {
    setEditingId(account.accountId);

    // 계좌번호는 마스킹되어 반환되므로 다시 입력받음
    setForm({
      bankName: account.bankName,
      accountNumber: '',
      accountHolder: account.accountHolder,
    });

    setFormOpen(true);

    setError('계좌번호는 보안상 다시 입력해 주세요.');
  };

  // ============================================================
  // 계좌 저장
  // ============================================================

  const save = async () => {
    const bankName = form.bankName.trim();
    const accountHolder = form.accountHolder.trim();

    // 계좌번호 하이픈 제거
    const accountNumber = form.accountNumber
      .replace(/-/g, '')
      .trim();

    if (
      !bankName ||
      !accountHolder ||
      !/^\d{8,20}$/.test(accountNumber)
    ) {
      setError(
        '은행명·예금주와 숫자 8~20자리 계좌번호를 확인해 주세요.',
      );
      return;
    }

    setSaving(true);
    setError('');

    const request: AccountInput = {
      bankName,
      accountNumber,
      accountHolder,
    };

    try {
      if (editingId === null) {
        await createUserAccount(request);
      } else {
        await updateUserAccount(editingId, request);
      }

      setFormOpen(false);
      setEditingId(null);
      setForm(EMPTY);

      await reload();
    } catch (err) {
      console.error('계좌 저장 실패:', err);

      setError(
        '계좌 저장에 실패했어요. 입력 정보와 로그인 상태를 확인해 주세요.',
      );
    } finally {
      setSaving(false);
    }
  };

  // ============================================================
  // 대표 계좌 변경
  // ============================================================

  const makePrimary = async (id: number) => {
    setSaving(true);
    setError('');

    try {
      await setPrimaryUserAccount(id);
      await reload();
    } catch (err) {
      console.error('대표 계좌 변경 실패:', err);

      setError('대표 계좌 변경에 실패했어요.');
    } finally {
      setSaving(false);
    }
  };

  // ============================================================
  // 계좌 삭제
  // ============================================================

  const remove = (id: number) => {
    Alert.alert(
      '계좌 삭제',
      '이 계좌를 삭제할까요?',
      [
        {
          text: '취소',
          style: 'cancel',
        },
        {
          text: '삭제',
          style: 'destructive',
          onPress: () => {
            void (async () => {
              setSaving(true);
              setError('');

              try {
                await deleteUserAccount(id);
                await reload();
              } catch (err) {
                console.error('계좌 삭제 실패:', err);

                setError('계좌 삭제에 실패했어요.');
              } finally {
                setSaving(false);
              }
            })();
          },
        },
      ],
    );
  };

  // ============================================================
  // UI
  // ============================================================

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={() => {
        if (!saving) onClose();
      }}
    >
      <View className="flex-1 items-center justify-center bg-black/40 px-4 py-8">
        <View
          className="w-full max-w-[500px] overflow-hidden rounded-2xl bg-[#FCFDFE]"
          style={{ maxHeight: '90%' }}
        >
          {/* 헤더 */}
          <View className="flex-row items-center justify-between border-b border-[#E5EBF3] px-6 py-5">
            <Text className="font-pretendard-semibold text-[20px] text-[#173C76]">
              내 계좌 관리
            </Text>

            <Pressable
              onPress={onClose}
              disabled={saving}
              accessibilityLabel="닫기"
              className="px-2 py-1"
            >
              <Text className="text-[25px] text-[#7185A1]">
                ×
              </Text>
            </Pressable>
          </View>

          <ScrollView
            contentContainerStyle={{
              padding: 22,
              gap: 14,
            }}
            keyboardShouldPersistTaps="handled"
          >
            <Text className="font-pretendard text-[13px] text-[#7185A1]">
              정산받을 계좌를 등록해 주세요. 첫 계좌는 자동으로 대표 계좌가 돼요.
            </Text>

            {/* 오류 안내 */}
            {!!error && (
              <Text className="font-pretendard text-[13px] text-[#C04B4B]">
                {error}
              </Text>
            )}

            {/* 계좌 목록 */}
            {loading ? (
              <ActivityIndicator color="#173C76" />
            ) : accounts.length === 0 ? (
              <View className="rounded-xl border border-dashed border-[#CBD7E7] p-5">
                <Text className="text-center font-pretendard text-[#7185A1]">
                  아직 등록된 계좌가 없어요.
                </Text>
              </View>
            ) : (
              accounts.map((account) => (
                <View
                  key={account.accountId}
                  className="gap-2 rounded-xl border border-[#DCE5F0] bg-white p-4"
                >
                  <View className="flex-row items-center justify-between">
                    <Text className="font-pretendard-semibold text-[15px] text-[#173C76]">
                      {account.bankName}
                    </Text>

                    {account.primaryAccount && (
                      <Text className="rounded-full bg-[#EAF1F9] px-2 py-1 font-pretendard-medium text-[11px] text-[#173C76]">
                        대표 계좌
                      </Text>
                    )}
                  </View>

                  <Text className="font-pretendard text-[14px] text-[#253449]">
                    {account.accountNumber}
                  </Text>

                  <Text className="font-pretendard text-[12px] text-[#7185A1]">
                    예금주 {account.accountHolder}
                  </Text>

                  <View className="mt-1 flex-row flex-wrap justify-end gap-3">
                    {!account.primaryAccount && (
                      <Pressable
                        disabled={saving}
                        onPress={() =>
                          void makePrimary(account.accountId)
                        }
                      >
                        <Text className="font-pretendard-medium text-[13px] text-[#173C76]">
                          대표 설정
                        </Text>
                      </Pressable>
                    )}

                    <Pressable
                      disabled={saving}
                      onPress={() => beginEdit(account)}
                    >
                      <Text className="font-pretendard-medium text-[13px] text-[#173C76]">
                        수정
                      </Text>
                    </Pressable>

                    <Pressable
                      disabled={saving}
                      onPress={() => remove(account.accountId)}
                    >
                      <Text className="font-pretendard-medium text-[13px] text-[#C04B4B]">
                        삭제
                      </Text>
                    </Pressable>
                  </View>
                </View>
              ))
            )}

            {/* 계좌 추가 / 수정 폼 */}
            {formOpen ? (
              <View className="gap-3 rounded-xl bg-[#F2F6FB] p-4">
                <Text className="font-pretendard-semibold text-[15px] text-[#173C76]">
                  {editingId === null
                    ? '계좌 추가'
                    : '계좌 수정'}
                </Text>

                {/* 은행명 */}
                <TextInput
                  value={form.bankName}
                  onChangeText={(value) =>
                    setForm((prev) => ({
                      ...prev,
                      bankName: value,
                    }))
                  }
                  placeholder="은행명 (예: KB국민은행)"
                  placeholderTextColor="#91A0B5"
                  autoCapitalize="none"
                  className="rounded-lg border border-[#DCE5F0] bg-white px-3 py-3 font-pretendard text-[14px] text-[#253449]"
                />

                {/* 계좌번호 */}
                <TextInput
                  value={form.accountNumber}
                  onChangeText={(value) =>
                    setForm((prev) => ({
                      ...prev,
                      accountNumber: value,
                    }))
                  }
                  placeholder="계좌번호 (숫자 또는 하이픈)"
                  placeholderTextColor="#91A0B5"
                  keyboardType="number-pad"
                  autoCapitalize="none"
                  className="rounded-lg border border-[#DCE5F0] bg-white px-3 py-3 font-pretendard text-[14px] text-[#253449]"
                />

                {/* 예금주 */}
                <TextInput
                  value={form.accountHolder}
                  onChangeText={(value) =>
                    setForm((prev) => ({
                      ...prev,
                      accountHolder: value,
                    }))
                  }
                  placeholder="예금주"
                  placeholderTextColor="#91A0B5"
                  autoCapitalize="none"
                  className="rounded-lg border border-[#DCE5F0] bg-white px-3 py-3 font-pretendard text-[14px] text-[#253449]"
                />

                {/* 버튼 */}
                <View className="flex-row justify-end gap-2">
                  <Pressable
                    disabled={saving}
                    onPress={() => {
                      setFormOpen(false);
                      setError('');
                    }}
                    className="rounded-lg border border-[#CBD7E7] px-4 py-2"
                  >
                    <Text className="font-pretendard text-[#173C76]">
                      취소
                    </Text>
                  </Pressable>

                  <Pressable
                    disabled={saving}
                    onPress={() => void save()}
                    className="rounded-lg bg-[#173C76] px-4 py-2"
                  >
                    <Text className="font-pretendard-medium text-white">
                      {saving ? '저장 중...' : '저장'}
                    </Text>
                  </Pressable>
                </View>
              </View>
            ) : (
              <Pressable
                onPress={beginAdd}
                disabled={saving}
                className="items-center rounded-xl border border-[#B9CBE1] py-3"
              >
                <Text className="font-pretendard-semibold text-[14px] text-[#173C76]">
                  + 계좌 추가
                </Text>
              </Pressable>
            )}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}