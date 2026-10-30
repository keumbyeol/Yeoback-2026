import React, {
  useCallback,
  useEffect,
  useState,
} from 'react';

import {
  ActivityIndicator,
  Alert,
  Platform,
  Pressable,
  Text,
  View,
} from 'react-native';

import { getPlanner } from '@/api/planner';

import {
  applyPlannerAiChanges,
  chatWithPlannerAi,
  notifyPlannerAiApplied,
  type PlannerAiHistory,
  type PlannerAiProposedChange,
  type PlannerExpectedDetail,
} from '@/api/plannerAiChat';

import {
  ChatWindow,
  type ChatMessage,
} from '@/common/components/chat/ChatWindow';

import { ModalCard } from '@/common/components/modal/ModalCard';

type Proposal = {
  changes: PlannerAiProposedChange[];
  expected: PlannerExpectedDetail[];
  status: 'pending' | 'applied' | 'cancelled';
};

type Session = {
  messages: ChatMessage[];
  proposals: Record<string, Proposal>;
};

const QUICK_QUESTIONS = [
  {
    id: 'optimize-route',
    label: '🧭 동선 최적화하기',
    message:
      '현재 여행 일정의 장소 위치와 방문 순서를 분석해서 날짜별 이동 동선을 최적화해 줘. ' +
      '기존 장소는 유지하되 가까운 장소를 같은 날짜에 묶고, 필요하면 날짜 간 이동도 허용해 줘. ' +
      '날짜별 일정량과 식당 분배를 고려하면서 직선거리 이동이 줄어들도록 최적화해 줘. ' +
      '방문 시간이 정해진 장소와 숙소는 기존 날짜를 유지해 줘.',
  },
  {
    id: 'summarize',
    label: '📅 전체 일정 정리하기',
    message: '현재 등록된 여행 일정을 날짜별 방문 순서대로 정리해 줘. 일정은 변경하지 마.',
  },
  {
    id: 'duration',
    label: '⏱️ 일정 소요시간 분석하기',
    message: '현재 여행 일정의 날짜별 체류시간을 분석하고 무리한 일정이 있는지 알려줘. 일정은 변경하지 마.',
  },
] as const;

const sessions = new Map<number, Session>();

let sequence = 0;

const makeId = () => `${Date.now()}-${++sequence}`;

function extractDetails(
  value: unknown,
): PlannerExpectedDetail[] {
  if (!value || typeof value !== 'object') {
    throw new Error('플래너 응답을 읽을 수 없습니다.');
  }

  const obj = value as Record<string, unknown>;

  const raw = Array.isArray(obj.details)
    ? obj.details
    : obj.data &&
        typeof obj.data === 'object' &&
        Array.isArray(
          (obj.data as Record<string, unknown>).details,
        )
      ? (
          obj.data as Record<string, unknown>
        ).details as unknown[]
      : null;

  if (!raw) {
    throw new Error(
      '플래너 응답에서 details 목록을 찾지 못했습니다.',
    );
  }

  return raw.map((entry) => {
    if (!entry || typeof entry !== 'object') {
      throw new Error('일정 데이터가 올바르지 않습니다.');
    }

    const item = entry as Record<string, unknown>;

    const detailId = Number(item.detailId);
    const dayNumber = Number(item.dayNumber);
    const travelOrder = Number(item.travelOrder);

    if (
      ![detailId, dayNumber, travelOrder].every(
        Number.isInteger,
      ) ||
      detailId <= 0 ||
      dayNumber <= 0 ||
      travelOrder <= 0
    ) {
      throw new Error(
        '일정 ID/일차/순서 데이터가 올바르지 않습니다.',
      );
    }

    return {
      detailId,
      dayNumber,
      travelOrder,
    };
  });
}

function showError(error: unknown) {
  const message =
    error instanceof Error
      ? error.message
      : '요청을 처리하지 못했습니다.';

  if (Platform.OS === 'web') {
    globalThis.alert?.(message);
    return;
  }

  Alert.alert('AI 챗봇', message);
}

function showSuccess(message: string) {
  if (Platform.OS === 'web') {
    globalThis.alert?.(message);
    return;
  }

  Alert.alert('일정 변경 완료', message);
}

type Props = {
  visible: boolean;
  onClose: () => void;
  plannerId: number | null;
};

export function PlannerAiChatModal({
  visible,
  onClose,
  plannerId,
}: Props) {
  const [input, setInput] = useState('');

  const [messages, setMessages] = useState<
    ChatMessage[]
  >([]);

  const [proposals, setProposals] = useState<
    Record<string, Proposal>
  >({});

  const [loading, setLoading] = useState(false);

  const [applyingId, setApplyingId] = useState<
    string | null
  >(null);

  useEffect(() => {
    if (!visible || !plannerId) return;

    const saved = sessions.get(plannerId);

    setMessages(saved?.messages ?? []);
    setProposals(saved?.proposals ?? {});
    setInput('');
  }, [plannerId, visible]);

  const persist = useCallback(
    (
      nextMessages: ChatMessage[],
      nextProposals: Record<string, Proposal>,
    ) => {
      if (plannerId) {
        sessions.set(plannerId, {
          messages: nextMessages,
          proposals: nextProposals,
        });
      }

      setMessages(nextMessages);
      setProposals(nextProposals);
    },
    [plannerId],
  );

  const send = async (quickMessage?: string) => {
    const text = (quickMessage ?? input).trim();

    if (
      !plannerId ||
      !text ||
      loading ||
      applyingId
    ) {
      return;
    }

    setLoading(true);
    setInput('');

    const history: PlannerAiHistory[] = messages
      .slice(-10)
      .map((item) => ({
        role:
          item.role === 'user'
            ? 'user'
            : 'assistant',
        content: item.text,
      }));

    const userMessage: ChatMessage = {
      id: makeId(),
      role: 'user',
      text,
    };

    const pendingMessages = [
      ...messages,
      userMessage,
    ];

    persist(pendingMessages, proposals);

    try {
      // AI 제안을 받기 전 전체 일정 상태를 저장합니다.
      const planner = await getPlanner(plannerId);

      const expected = extractDetails(planner);

      const result = await chatWithPlannerAi(
        plannerId,
        text,
        history,
      );

      const reply: ChatMessage = {
        id: makeId(),
        role: 'assistant',
        text:
          result.answer ||
          '답변을 받았습니다.',
      };

      const nextMessages = [
        ...pendingMessages,
        reply,
      ];

      const nextProposals = {
        ...proposals,
      };

      if (
        result.needsConfirmation &&
        result.proposedChanges?.length
      ) {
        nextProposals[reply.id] = {
          changes: result.proposedChanges,
          expected,
          status: 'pending',
        };
      }

      if (result.warnings?.length) {
        nextMessages.push({
          id: makeId(),
          role: 'assistant',
          text: `안내: ${result.warnings.join('\n')}`,
        });
      }

      persist(
        nextMessages,
        nextProposals,
      );
    } catch (error) {
      persist(
        [
          ...pendingMessages,
          {
            id: makeId(),
            role: 'assistant',
            text:
              '요청을 처리하지 못했습니다. 잠시 후 다시 시도해 주세요.',
          },
        ],
        proposals,
      );

      showError(error);
    } finally {
      setLoading(false);
    }
  };

  const changeStatus = (
    messageId: string,
    status: Proposal['status'],
  ) => {
    const proposal = proposals[messageId];

    if (!proposal) return;

    persist(messages, {
      ...proposals,
      [messageId]: {
        ...proposal,
        status,
      },
    });
  };

  const apply = async (messageId: string) => {
    const proposal = proposals[messageId];

    if (
      !plannerId ||
      !proposal ||
      proposal.status !== 'pending' ||
      applyingId ||
      loading
    ) {
      return;
    }

    setApplyingId(messageId);

    try {
      await applyPlannerAiChanges(
        plannerId,
        proposal.changes,
        proposal.expected,
      );

      changeStatus(messageId, 'applied');

      notifyPlannerAiApplied(plannerId);

      showSuccess(
        'AI가 제안한 일정 변경이 적용되었습니다.',
      );
    } catch (error) {
      showError(error);
    } finally {
      setApplyingId(null);
    }
  };

  if (!visible) return null;

  return (
    <ModalCard
      width={520}
      height={700}
      onRequestClose={onClose}
    >
      <View style={{ flex: 1 }}>
        <View
          style={{
            height: 62,
            paddingHorizontal: 18,
            borderBottomWidth: 1,
            borderBottomColor: '#E7EDF4',
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <View>
            <Text
              style={{
                fontSize: 18,
                fontWeight: '700',
                color: '#253449',
              }}
            >
              여백 AI 여행 도우미
            </Text>

            <Text
              style={{
                fontSize: 12,
                color: '#7B8DA2',
                marginTop: 3,
              }}
            >
              일정 변경은 승인 후에만 적용됩니다.
            </Text>
          </View>

          <Pressable
            onPress={onClose}
            accessibilityLabel="AI 챗봇 닫기"
            accessibilityRole="button"
            style={{ padding: 8 }}
          >
            <Text
              style={{
                fontSize: 22,
                color: '#64748B',
              }}
            >
              ×
            </Text>
          </Pressable>
        </View>

        {!plannerId ? (
          <View
            style={{
              flex: 1,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Text
              style={{
                color: '#64748B',
              }}
            >
              플래너를 먼저 선택해 주세요.
            </Text>
          </View>
        ) : (
          <View style={{ flex: 1, minHeight: 0 }}>
            {/* 추천 질문은 대화가 시작된 후에도 항상 표시합니다. */}
            {(
              <View
                style={{
                  paddingHorizontal: 18,
                  paddingTop: 16,
                  paddingBottom: 12,
                  borderBottomWidth: 1,
                  borderBottomColor: '#E7EDF4',
                }}
              >
                <Text
                  style={{
                    fontSize: 14,
                    fontWeight: '600',
                    color: '#253449',
                    marginBottom: 12,
                  }}
                >
                  무엇을 도와드릴까요?
                </Text>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                  {QUICK_QUESTIONS.map((question) => (
                    <Pressable
                      key={question.id}
                      accessibilityRole="button"
                      accessibilityLabel={question.label}
                      disabled={loading || !!applyingId}
                      onPress={() => { void send(question.message); }}
                      style={{
                        paddingVertical: 10,
                        paddingHorizontal: 12,
                        borderRadius: 10,
                        borderWidth: 1,
                        borderColor: '#D4E3F2',
                        backgroundColor: '#F4F8FC',
                        opacity: loading || !!applyingId ? 0.5 : 1,
                      }}
                    >
                      <Text style={{ color: '#365B7C', fontSize: 13, fontWeight: '600' }}>
                        {question.label}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              </View>
            )}
            <ChatWindow
            messages={messages}
            input={input}
            onChangeInput={setInput}
            onSend={() => { void send(); }}
            loading={loading}
            renderMessageExtra={(message) => {
              const proposal = proposals[message.id];

              if (!proposal) return null;

              return (
                <View
                  style={{
                    marginTop: 8,
                    width: '90%',
                    minWidth: 220,
                    backgroundColor: '#FFFFFF',
                    borderWidth: 1,
                    borderColor: '#D4E3F2',
                    borderRadius: 12,
                    padding: 12,
                  }}
                >
                  <Text
                    style={{
                      fontWeight: '700',
                      color: '#253449',
                      marginBottom: 8,
                    }}
                  >
                    일정 변경 제안
                  </Text>

                  {proposal.changes.map(
                    (change, index) => (
                      <Text
                        key={`${message.id}-${index}`}
                        style={{
                          fontSize: 13,
                          lineHeight: 20,
                          color: '#52657C',
                          marginBottom: 4,
                        }}
                      >
                        {index + 1}.{' '}
                        {change.reason ||
                          `${change.action} · ${change.dayNumber ?? '-'}일차 · ${change.travelOrder ?? '-'}번째`}
                      </Text>
                    ),
                  )}

                  {proposal.status === 'pending' ? (
                    <View
                      style={{
                        flexDirection: 'row',
                        justifyContent: 'flex-end',
                        gap: 8,
                        marginTop: 10,
                      }}
                    >
                      <Pressable
                        disabled={!!applyingId}
                        onPress={() =>
                          changeStatus(
                            message.id,
                            'cancelled',
                          )
                        }
                        style={{
                          padding: 10,
                        }}
                      >
                        <Text
                          style={{
                            color: '#64748B',
                          }}
                        >
                          취소
                        </Text>
                      </Pressable>

                      <Pressable
                        disabled={
                          !!applyingId || loading
                        }
                        onPress={() =>
                          apply(message.id)
                        }
                        style={{
                          borderRadius: 8,
                          backgroundColor: '#6A9DD2',
                          paddingHorizontal: 13,
                          paddingVertical: 10,
                          flexDirection: 'row',
                          alignItems: 'center',
                          gap: 6,
                        }}
                      >
                        {applyingId === message.id && (
                          <ActivityIndicator
                            size="small"
                            color="#FFFFFF"
                          />
                        )}

                        <Text
                          style={{
                            color: '#FFFFFF',
                            fontWeight: '600',
                          }}
                        >
                          적용하기
                        </Text>
                      </Pressable>
                    </View>
                  ) : (
                    <Text
                      style={{
                        marginTop: 8,
                        color:
                          proposal.status === 'applied'
                            ? '#397D65'
                            : '#8A94A3',
                      }}
                    >
                      {proposal.status === 'applied'
                        ? '적용 완료'
                        : '변경 취소됨'}
                    </Text>
                  )}
                </View>
              );
            }}
            />
          </View>
        )}
      </View>
    </ModalCard>
  );
}