import {
  useEffect,
  useRef,
  useState,
} from 'react';

import {
  Platform,
  StyleSheet,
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


// =============================================================================
// Cursor 설정
// =============================================================================

// 약 초당 20회 전송
const CURSOR_SEND_INTERVAL =
  50;


// 2.5초 동안 움직임이 없으면 화면에서 숨김
const CURSOR_TIMEOUT =
  2500;


// 사용자별 Cursor 색상
//
// userId를 기준으로 색을 선택해서
// 같은 사용자는 항상 같은 색상을 사용한다.

const CURSOR_COLORS = [
  '#307CF6', // 파랑
  '#8B5CF6', // 보라
  '#EC4899', // 핑크
  '#F97316', // 주황
  '#10B981', // 초록
  '#06B6D4', // 하늘
  '#EAB308', // 노랑
];


function getCursorColor(
  userId: number,
) {

  return CURSOR_COLORS[
    Math.abs(
      userId,
    ) %
      CURSOR_COLORS.length
  ];
}


// =============================================================================
// Cursor SVG
// =============================================================================
//
// 작은 마우스 포인터 모양.
// 모서리를 둥글게 처리한다.
// =============================================================================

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


// =============================================================================
// Component
// =============================================================================

export default function PlannerCursorOverlay({
  plannerId,
}: Props) {

  const pathname =
    usePathname();


  const [
    cursors,
    setCursors,
  ] =
    useState<
      Record<
        string,
        RemoteCursor
      >
    >({});


  const lastSentAtRef =
    useRef(
      0,
    );


  // ===========================================================================
  // 상대방 Cursor 수신
  // ===========================================================================

  useEffect(
    () => {

      if (
        Platform.OS !==
        'web'
      ) {

        return;
      }


      const unsubscribe =
        addPlannerCursorListener(
          plannerId,

          (
            event:
              PlannerCursorEvent,
          ) => {

            setCursors(
              (
                previous,
              ) => {

                return {
                  ...previous,

                  [event.clientId]: {
                    ...event,

                    updatedAt:
                      Date.now(),
                  },
                };
              },
            );
          },
        );


      return unsubscribe;

    },
    [
      plannerId,
    ],
  );


  // ===========================================================================
  // 내 Cursor 전송
  // ===========================================================================

  useEffect(
    () => {

      if (
        Platform.OS !==
        'web'
      ) {

        return;
      }


      const handlePointerMove =
        (
          event:
            PointerEvent,
        ) => {

          const now =
            Date.now();


          // ---------------------------------------------------------------
          // throttle
          // ---------------------------------------------------------------

          if (
            now -
              lastSentAtRef.current <
            CURSOR_SEND_INTERVAL
          ) {

            return;
          }


          lastSentAtRef.current =
            now;


          const width =
            window.innerWidth;


          const height =
            window.innerHeight;


          if (
            width <= 0 ||
            height <= 0
          ) {

            return;
          }


          // ---------------------------------------------------------------
          // 화면 크기가 달라도 같은 위치를 표현할 수 있도록
          // 0 ~ 1 상대 좌표로 변환
          // ---------------------------------------------------------------

          const x =
            Math.max(
              0,
              Math.min(
                1,
                event.clientX /
                  width,
              ),
            );


          const y =
            Math.max(
              0,
              Math.min(
                1,
                event.clientY /
                  height,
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

    },
    [
      plannerId,
      pathname,
    ],
  );


  // ===========================================================================
  // 오래된 Cursor 제거
  // ===========================================================================

  useEffect(
    () => {

      if (
        Platform.OS !==
        'web'
      ) {

        return;
      }


      const timer =
        window.setInterval(
          () => {

            const now =
              Date.now();


            setCursors(
              (
                previous,
              ) => {

                let changed =
                  false;


                const next:
                  Record<
                    string,
                    RemoteCursor
                  > =
                  {};


                Object.values(
                  previous,
                ).forEach(
                  (
                    cursor,
                  ) => {

                    if (
                      now -
                        cursor.updatedAt <=
                      CURSOR_TIMEOUT
                    ) {

                      next[
                        cursor.clientId
                      ] =
                        cursor;

                    } else {

                      changed =
                        true;
                    }
                  },
                );


                return changed
                  ? next
                  : previous;
              },
            );

          },
          500,
        );


      return () => {

        window.clearInterval(
          timer,
        );
      };

    },
    [],
  );


  // ===========================================================================
  // Planner 변경 시 이전 Planner Cursor 제거
  // ===========================================================================

  useEffect(
    () => {

      setCursors(
        {},
      );

    },
    [
      plannerId,
    ],
  );


  // ===========================================================================
  // Web 전용
  // ===========================================================================

  if (
    Platform.OS !==
    'web'
  ) {

    return null;
  }


  // ===========================================================================
  // 현재 같은 화면에 있는 사용자 Cursor만 표시
  // ===========================================================================

  const visibleCursors =
    Object.values(
      cursors,
    ).filter(
      (
        cursor,
      ) => {

        // Timeline -> Timeline
        // Note     -> Note
        // Data     -> Data

        return (
          cursor.route ===
          pathname
        );
      },
    );


  // ===========================================================================
  // Render
  // ===========================================================================

  return (
    <View
      pointerEvents="none"
      style={
        styles.overlay
      }
    >
      {visibleCursors.map(
        (
          cursor,
        ) => {

          const cursorColor =
            getCursorColor(
              cursor.userId,
            );


          return (
            <View
              key={
                cursor.clientId
              }
              style={[
                styles.cursor,

                {
                  left:
                    `${cursor.x * 100}%`,

                  top:
                    `${cursor.y * 100}%`,
                },
              ]}
            >

              {/* =========================================================
                  SVG 마우스 Cursor
                 ========================================================= */}

              <View
                style={
                  styles.pointerWrapper
                }
              >
                <CursorIcon
                  color={
                    cursorColor
                  }
                />
              </View>


              {/* =========================================================
                  사용자 Nickname
                 ========================================================= */}

              <View
                style={[
                  styles.nicknameBubble,

                  {
                    backgroundColor:
                      cursorColor,
                  },
                ]}
              >
                <Text
                  numberOfLines={
                    1
                  }
                  style={
                    styles.nickname
                  }
                >
                  {cursor.nickname}
                </Text>
              </View>

            </View>
          );
        },
      )}
    </View>
  );
}


// =============================================================================
// Styles
// =============================================================================

const styles =
  StyleSheet.create({

    // -------------------------------------------------------------------------
    // 전체 화면 Cursor Layer
    // -------------------------------------------------------------------------

    overlay: {
      position:
        'absolute',

      top:
        0,

      left:
        0,

      right:
        0,

      bottom:
        0,

      zIndex:
        999999,

      pointerEvents:
        'none',
    },


    // -------------------------------------------------------------------------
    // Cursor + Nickname
    // -------------------------------------------------------------------------

    cursor: {
      position:
        'absolute',

      flexDirection:
        'row',

      alignItems:
        'flex-start',

      transform: [
        {
          translateX:
            -2,
        },

        {
          translateY:
            -2,
        },
      ],
    },


    // -------------------------------------------------------------------------
    // SVG Cursor
    // -------------------------------------------------------------------------

    pointerWrapper: {
      width:
        17,

      height:
        20,
    },


    // -------------------------------------------------------------------------
    // Nickname Bubble
    // -------------------------------------------------------------------------

    nicknameBubble: {
      marginLeft:
        -1,

      marginTop:
        13,

      paddingHorizontal:
        7,

      paddingVertical:
        3,

      borderRadius:
        7,

      maxWidth:
        120,
    },


    nickname: {
      color:
        '#FFFFFF',

      fontSize:
        10,

      lineHeight:
        13,

      fontWeight:
        '700',
    },
  });