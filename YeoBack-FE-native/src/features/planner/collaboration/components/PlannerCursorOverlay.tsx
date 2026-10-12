
import {
  useEffect,
  useRef,
  useState,
} from 'react';

import {
  Platform,
  Text,
  View,
} from 'react-native';

import {
  usePathname,
} from 'expo-router';

import Svg, {
  Path,
} from 'react-native-svg';

import {
  addPlannerCursorListener,
  sendPlannerCursor,
  type PlannerCursorEvent,
} from '@/services/websocket';

type Props = {
  plannerId: number;
};

type RemoteCursor = {
  clientId: string;
  userId: number;
  nickname: string;
  x: number;
  y: number;
  route: string | null;
  updatedAt: number;
};

// 약 초당 20회 전송
const CURSOR_SEND_INTERVAL = 50;

// 2.5초 동안 움직임이 없으면 화면에서 숨김
const CURSOR_TIMEOUT = 2500;

// userId를 기준으로 색상을 선택
const CURSOR_COLORS = [
  '#307CF6',
  '#8B5CF6',
  '#EC4899',
  '#F97316',
  '#10B981',
  '#06B6D4',
  '#EAB308',
];

function getCursorColor(userId: number) {
  return CURSOR_COLORS[
    Math.abs(userId) % CURSOR_COLORS.length
  ];
}

function CursorIcon({
  color,
}: {
  color: string;
}) {
  return (
    <Svg
      width={17}
      height={20}
      viewBox="0 0 24 28"
    >
      <Path
        d="
          M4.4 3.8
          C4.3 2.5 5.8 1.8 6.8 2.6
          L20.0 13.1
          C21.5 14.3 20.8 16.6 18.9 16.7
          L13.5 16.9
          L9.5 23.1
          C8.5 24.7 6.1 24.0 6.0 22.1
          L4.4 3.8
          Z
        "
        fill={color}
        stroke="#FFFFFF"
        strokeWidth={1.4}
        strokeLinejoin="round"
        strokeLinecap="round"
      />
    </Svg>
  );
}

export default function PlannerCursorOverlay({
  plannerId,
}: Props) {
  const pathname = usePathname();

  const [cursors, setCursors] = useState<
    Record<string, RemoteCursor>
  >({});

  const lastSentAtRef = useRef(0);

  // 상대방 Cursor 수신
  useEffect(() => {
    if (Platform.OS !== 'web') {
      return;
    }

    const unsubscribe = addPlannerCursorListener(
      plannerId,
      (event: PlannerCursorEvent) => {
        setCursors((previous) => {
          return {
            ...previous,
            [event.clientId]: {
              ...event,
              updatedAt: Date.now(),
            },
          };
        });
      },
    );

    return unsubscribe;
  }, [plannerId]);

  // 내 Cursor 전송
  useEffect(() => {
    if (Platform.OS !== 'web') {
      return;
    }

    const handlePointerMove = (
      event: PointerEvent,
    ) => {
      const now = Date.now();

      if (
        now - lastSentAtRef.current <
        CURSOR_SEND_INTERVAL
      ) {
        return;
      }

      lastSentAtRef.current = now;

      const width = window.innerWidth;
      const height = window.innerHeight;

      if (
        width <= 0 ||
        height <= 0
      ) {
        return;
      }

      const x = Math.max(
        0,
        Math.min(
          1,
          event.clientX / width,
        ),
      );

      const y = Math.max(
        0,
        Math.min(
          1,
          event.clientY / height,
        ),
      );

      sendPlannerCursor(
        plannerId,
        x,
        y,
        pathname,
      );
    };

    window.addEventListener(
      'pointermove',
      handlePointerMove,
    );

    return () => {
      window.removeEventListener(
        'pointermove',
        handlePointerMove,
      );
    };
  }, [plannerId, pathname]);

  // 오래된 Cursor 제거
  useEffect(() => {
    if (Platform.OS !== 'web') {
      return;
    }

    const timer = window.setInterval(
      () => {
        const now = Date.now();

        setCursors((previous) => {
          let changed = false;

          const next: Record<
            string,
            RemoteCursor
          > = {};

          Object.values(previous).forEach(
            (cursor) => {
              if (
                now - cursor.updatedAt <=
                CURSOR_TIMEOUT
              ) {
                next[cursor.clientId] = cursor;
              } else {
                changed = true;
              }
            },
          );

          return changed
            ? next
            : previous;
        });
      },
      500,
    );

    return () => {
      window.clearInterval(timer);
    };
  }, []);

  // Planner 변경 시 이전 Planner Cursor 제거
  useEffect(() => {
    setCursors({});
  }, [plannerId]);

  // Web 전용
  if (Platform.OS !== 'web') {
    return null;
  }

  // 현재 같은 화면에 있는 사용자 Cursor만 표시
  const visibleCursors = Object.values(
    cursors,
  ).filter((cursor) => {
    return cursor.route === pathname;
  });

  return (
    <View
      pointerEvents="none"
      className="absolute inset-0 z-[999999]"
    >
      {visibleCursors.map((cursor) => {
        const cursorColor = getCursorColor(
          cursor.userId,
        );

        return (
          <View
            key={cursor.clientId}
            className="absolute flex-row items-start"
            style={{
              left: `${cursor.x * 100}%` as `${number}%`,
              top: `${cursor.y * 100}%` as `${number}%`,
              transform: [
                { translateX: -2 },
                { translateY: -2 },
              ],
            }}
          >
            <View className="h-[20px] w-[17px]">
              <CursorIcon
                color={cursorColor}
              />
            </View>

            <View
              className="-ml-px mt-[13px] max-w-[120px] rounded-[7px] px-[7px] py-[3px]"
              style={{
                backgroundColor: cursorColor,
              }}
            >
              <Text
                numberOfLines={1}
                className="text-[10px] font-bold leading-[13px] text-white"
              >
                {cursor.nickname}
              </Text>
            </View>
          </View>
        );
      })}
    </View>
  );
}
