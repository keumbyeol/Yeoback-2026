import React, {
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';

import {
  ActivityIndicator,
  Animated,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import {
  AppShell,
} from '@/components/common/AppShell';

import NotificationItem from '@/components/notification/NotificationItem';

import {
  Notification,
  getNotifications,
  readNotification,
} from '@/api/notification';

import {
  acceptFriendRequest,
  rejectFriendRequest,
} from '@/api/friends';

import {
  acceptPlannerInvitation,
  rejectPlannerInvitation,
} from '@/api/companion';


export default function NotificationPage() {

  // ===========================================================================
  // State
  // ===========================================================================

  const [
    notifications,
    setNotifications,
  ] = useState<Notification[]>([]);

  const [
    loading,
    setLoading,
  ] = useState(true);

  const [
    refreshing,
    setRefreshing,
  ] = useState(false);


  // ===========================================================================
  // Toast
  // ===========================================================================

  const [
    toastMessage,
    setToastMessage,
  ] = useState('');

  const toastOpacity =
    useRef(
      new Animated.Value(0),
    ).current;

  const toastTranslateY =
    useRef(
      new Animated.Value(-8),
    ).current;

  const toastTimerRef =
    useRef<
      ReturnType<typeof setTimeout> | null
    >(null);


  const showToast =
    useCallback(
      (
        message: string,
      ) => {

        if (
          toastTimerRef.current
        ) {

          clearTimeout(
            toastTimerRef.current,
          );
        }


        setToastMessage(
          message,
        );

        toastOpacity.setValue(
          0,
        );

        toastTranslateY.setValue(
          -8,
        );


        Animated.parallel([
          Animated.timing(
            toastOpacity,
            {
              toValue: 1,

              duration: 180,

              useNativeDriver: true,
            },
          ),

          Animated.timing(
            toastTranslateY,
            {
              toValue: 0,

              duration: 180,

              useNativeDriver: true,
            },
          ),
        ]).start();


        toastTimerRef.current =
          setTimeout(
            () => {

              Animated.parallel([
                Animated.timing(
                  toastOpacity,
                  {
                    toValue: 0,

                    duration: 180,

                    useNativeDriver: true,
                  },
                ),

                Animated.timing(
                  toastTranslateY,
                  {
                    toValue: -5,

                    duration: 180,

                    useNativeDriver: true,
                  },
                ),
              ]).start(
                () => {

                  setToastMessage(
                    '',
                  );
                },
              );

            },
            2500,
          );
      },
      [
        toastOpacity,
        toastTranslateY,
      ],
    );


  // ===========================================================================
  // Toast timer cleanup
  // ===========================================================================

  useEffect(
    () => {

      return () => {

        if (
          toastTimerRef.current
        ) {

          clearTimeout(
            toastTimerRef.current,
          );
        }
      };
    },
    [],
  );


  // ===========================================================================
  // 알림 목록 조회
  // ===========================================================================

  const loadNotifications =
    useCallback(
      async (
        isRefresh = false,
      ) => {

        if (
          isRefresh
        ) {

          setRefreshing(
            true,
          );

        } else {

          setLoading(
            true,
          );
        }


        try {

          const data =
            await getNotifications();


          setNotifications(
            data,
          );

        } catch (
          error: any
        ) {

          console.error(
            '알림 조회 실패:',
            error,
          );


          const message =
            error
              ?.response
              ?.data
              ?.message;


          showToast(
            message ??
              '알림을 불러오지 못했습니다.',
          );

        } finally {

          if (
            isRefresh
          ) {

            setRefreshing(
              false,
            );

          } else {

            setLoading(
              false,
            );
          }
        }
      },
      [
        showToast,
      ],
    );


  // ===========================================================================
  // 페이지 진입
  // ===========================================================================

  useEffect(
    () => {

      void loadNotifications();

    },
    [
      loadNotifications,
    ],
  );


  // ===========================================================================
  // 알림 읽음 처리
  // ===========================================================================

  const handleRead =
    async (
      notification: Notification,
    ) => {

      if (
        notification.read
      ) {

        return;
      }


      try {

        const updated =
          await readNotification(
            notification.notificationId,
          );


        setNotifications(
          previous =>
            previous.map(
              item =>

                item.notificationId ===
                notification.notificationId

                  ? updated

                  : item,
            ),
        );

      } catch (
        error: any
      ) {

        console.error(
          '알림 읽음 처리 실패:',
          error,
        );


        const message =
          error
            ?.response
            ?.data
            ?.message;


        showToast(
          message ??
            '알림 처리 중 오류가 발생했습니다.',
        );
      }
    };


  // ===========================================================================
  // 요청 수락
  //
  // 수락 성공 후 알림을 화면에서 삭제하지 않는다.
  //
  // 백엔드에서:
  // PENDING -> ACCEPTED
  //
  // 로 변경된 상태를 다시 조회한다.
  // ===========================================================================

  const handleAccept =
    async (
      notification: Notification,
    ) => {

      if (
        notification.referenceId ==
        null
      ) {

        showToast(
          '요청 정보를 찾을 수 없습니다.',
        );

        return;
      }


      try {

        // ---------------------------------------------------------------------
        // 친구 요청
        // ---------------------------------------------------------------------

        if (
          notification.type ===
          'FRIEND_REQUEST'
        ) {

          await acceptFriendRequest(
            notification.referenceId,
          );


          // ---------------------------------------------------------------
          // 알림 삭제 X
          //
          // 백엔드에서 actionStatus가 ACCEPTED로 변경되었으므로
          // 전체 알림을 다시 받아온다.
          // ---------------------------------------------------------------

          await loadNotifications();


          showToast(
            '친구 요청을 수락했습니다.',
          );

          return;
        }


        // ---------------------------------------------------------------------
        // 플래너 초대
        // ---------------------------------------------------------------------

        if (
          notification.type ===
          'PLANNER_INVITATION'
        ) {

          await acceptPlannerInvitation(
            notification.referenceId,
          );


          // ---------------------------------------------------------------
          // 알림 삭제 X
          //
          // PENDING -> ACCEPTED 상태를 다시 받아온다.
          // ---------------------------------------------------------------

          await loadNotifications();


          showToast(
            '플래너 초대를 수락했습니다.',
          );

          return;
        }


        showToast(
          '수락할 수 없는 알림입니다.',
        );

      } catch (
        error: any
      ) {

        console.error(
          '알림 요청 수락 실패:',
          error,
        );


        const message =
          error
            ?.response
            ?.data
            ?.message;


        showToast(
          message ??
            '요청을 수락하는 중 오류가 발생했습니다.',
        );
      }
    };


  // ===========================================================================
  // 요청 거절
  //
  // 거절 성공 후 알림을 화면에서 삭제하지 않는다.
  //
  // 백엔드에서:
  // PENDING -> REJECTED
  //
  // 로 변경된 상태를 다시 조회한다.
  // ===========================================================================

  const handleReject =
    async (
      notification: Notification,
    ) => {

      if (
        notification.referenceId ==
        null
      ) {

        showToast(
          '요청 정보를 찾을 수 없습니다.',
        );

        return;
      }


      try {

        // ---------------------------------------------------------------------
        // 친구 요청
        // ---------------------------------------------------------------------

        if (
          notification.type ===
          'FRIEND_REQUEST'
        ) {

          await rejectFriendRequest(
            notification.referenceId,
          );


          // ---------------------------------------------------------------
          // 알림 삭제 X
          //
          // PENDING -> REJECTED 상태를 다시 받아온다.
          // ---------------------------------------------------------------

          await loadNotifications();


          showToast(
            '친구 요청을 거절했습니다.',
          );

          return;
        }


        // ---------------------------------------------------------------------
        // 플래너 초대
        // ---------------------------------------------------------------------

        if (
          notification.type ===
          'PLANNER_INVITATION'
        ) {

          await rejectPlannerInvitation(
            notification.referenceId,
          );


          // ---------------------------------------------------------------
          // 알림 삭제 X
          //
          // PENDING -> REJECTED 상태를 다시 받아온다.
          // ---------------------------------------------------------------

          await loadNotifications();


          showToast(
            '플래너 초대를 거절했습니다.',
          );

          return;
        }


        showToast(
          '거절할 수 없는 알림입니다.',
        );

      } catch (
        error: any
      ) {

        console.error(
          '알림 요청 거절 실패:',
          error,
        );


        const message =
          error
            ?.response
            ?.data
            ?.message;


        showToast(
          message ??
            '요청을 거절하는 중 오류가 발생했습니다.',
        );
      }
    };


  // ===========================================================================
  // Render
  // ===========================================================================

  return (

    <AppShell
      activeRoute="notification"
      flexContent
    >

      <View
        style={
          styles.screen
        }
      >

        {/* ================================================================= */}
        {/* Toast */}
        {/* ================================================================= */}

        {toastMessage !== '' && (

          <Animated.View
            pointerEvents="none"
            style={[
              styles.toast,

              {
                opacity:
                  toastOpacity,

                transform: [
                  {
                    translateY:
                      toastTranslateY,
                  },
                ],
              },
            ]}
          >

            <View
              style={
                styles.toastCheck
              }
            >

              <Text
                style={
                  styles.toastCheckText
                }
              >
                ✓
              </Text>

            </View>


            <Text
              style={
                styles.toastText
              }
              numberOfLines={
                2
              }
            >
              {toastMessage}
            </Text>

          </Animated.View>

        )}


        {/* ================================================================= */}
        {/* Page Header */}
        {/* ================================================================= */}

        <View
          style={
            styles.pageHeader
          }
        >

          <View>

            <Text
              style={
                styles.pageTitle
              }
            >
              알림
            </Text>


            <Text
              style={
                styles.pageDescription
              }
            >
              친구 요청과 플래너 초대 소식을 확인해 보세요.
            </Text>

          </View>


          <Pressable
            disabled={
              refreshing
            }
            onPress={() =>

              void loadNotifications(
                true,
              )
            }
            style={({
              pressed,
            }) => [
              styles.refreshButton,

              pressed &&
                styles.refreshButtonPressed,

              refreshing &&
                styles.disabledRefreshButton,
            ]}
          >

            {refreshing ? (

              <ActivityIndicator
                size="small"
                color="#173C76"
              />

            ) : (

              <Text
                style={
                  styles.refreshText
                }
              >
                새로고침
              </Text>

            )}

          </Pressable>

        </View>


        <View
          style={
            styles.headerDivider
          }
        />


        {/* ================================================================= */}
        {/* Content */}
        {/* ================================================================= */}

        {loading ? (

          // -----------------------------------------------------------------
          // Loading
          // -----------------------------------------------------------------

          <View
            style={
              styles.centerContent
            }
          >

            <ActivityIndicator
              size="small"
              color="#7EA4DF"
            />


            <Text
              style={
                styles.loadingText
              }
            >
              알림을 불러오는 중입니다.
            </Text>

          </View>

        ) : notifications.length ===
          0 ? (

          // -----------------------------------------------------------------
          // Empty
          // -----------------------------------------------------------------

          <View
            style={
              styles.centerContent
            }
          >

            <View
              style={
                styles.emptyIcon
              }
            >

              <Text
                style={
                  styles.emptyIconText
                }
              >
                ✓
              </Text>

            </View>


            <Text
              style={
                styles.emptyTitle
              }
            >
              새로운 알림이 없습니다.
            </Text>


            <Text
              style={
                styles.emptyDescription
              }
            >
              친구 요청이나 플래너 초대가 오면
              {'\n'}
              이곳에서 확인할 수 있어요.
            </Text>

          </View>

        ) : (

          // -----------------------------------------------------------------
          // Notification List
          // -----------------------------------------------------------------

          <ScrollView
            style={
              styles.notificationList
            }
            contentContainerStyle={
              styles.notificationListContent
            }
            showsVerticalScrollIndicator={
              false
            }
          >

            <View
              style={
                styles.notificationBox
              }
            >

              {notifications.map(
                notification => (

                  <NotificationItem
                    key={
                      notification.notificationId
                    }
                    notification={
                      notification
                    }
                    onAccept={
                      handleAccept
                    }
                    onReject={
                      handleReject
                    }
                    onRead={
                      handleRead
                    }
                  />

                ),
              )}

            </View>

          </ScrollView>

        )}

      </View>

    </AppShell>
  );
}


// =============================================================================
// Styles
// =============================================================================

const styles =
  StyleSheet.create({

    // =========================================================================
    // Screen
    // =========================================================================

    screen: {
      flex: 1,

      minWidth: 0,

      minHeight: 0,

      position:
        'relative',

      backgroundColor:
        'transparent',
    },


    // =========================================================================
    // Page Header
    // =========================================================================

    pageHeader: {
      minHeight: 92,

      flexDirection:
        'row',

      alignItems:
        'center',

      justifyContent:
        'space-between',

      paddingHorizontal: 34,

      paddingTop: 10,
    },


    pageTitle: {
      fontSize: 22,

      fontWeight:
        '700',

      color:
        '#173C76',
    },


    pageDescription: {
      marginTop: 6,

      fontSize: 11,

      color:
        '#7D8FA8',
    },


    refreshButton: {
      minWidth: 72,

      height: 34,

      paddingHorizontal: 13,

      alignItems:
        'center',

      justifyContent:
        'center',

      borderWidth: 1,

      borderColor:
        '#B5C9EA',

      borderRadius: 7,

      backgroundColor:
        '#FFFFFF',
    },


    refreshButtonPressed: {
      backgroundColor:
        '#F1F5FB',
    },


    refreshText: {
      fontSize: 10,

      fontWeight:
        '600',

      color:
        '#536F99',
    },


    disabledRefreshButton: {
      opacity: 0.5,
    },


    headerDivider: {
      height: 1,

      marginHorizontal: 34,

      backgroundColor:
        '#D8E2F0',
    },


    // =========================================================================
    // Notification List
    // =========================================================================

    notificationList: {
      flex: 1,

      minHeight: 0,
    },


    notificationListContent: {
      width: '100%',

      maxWidth: 1000,

      alignSelf:
        'center',

      paddingHorizontal: 34,

      paddingTop: 22,

      paddingBottom: 44,
    },


    notificationBox: {
      width: '100%',

      overflow:
        'hidden',

      borderWidth: 1,

      borderColor:
        '#D6E1F0',

      borderRadius: 12,

      backgroundColor:
        '#FFFFFF',
    },


    // =========================================================================
    // Loading / Empty
    // =========================================================================

    centerContent: {
      flex: 1,

      minHeight: 0,

      alignItems:
        'center',

      justifyContent:
        'center',

      paddingHorizontal: 30,

      paddingBottom: 60,
    },


    loadingText: {
      marginTop: 12,

      fontSize: 11,

      color:
        '#8292A8',
    },


    emptyIcon: {
      width: 44,

      height: 44,

      borderRadius: 22,

      alignItems:
        'center',

      justifyContent:
        'center',

      borderWidth: 1,

      borderColor:
        '#C7D7ED',

      backgroundColor:
        '#EDF3FB',
    },


    emptyIconText: {
      fontSize: 16,

      fontWeight:
        '700',

      color:
        '#7EA4DF',
    },


    emptyTitle: {
      marginTop: 15,

      fontSize: 14,

      fontWeight:
        '700',

      color:
        '#314B6F',
    },


    emptyDescription: {
      marginTop: 7,

      fontSize: 10,

      lineHeight: 17,

      textAlign:
        'center',

      color:
        '#91A0B5',
    },


    // =========================================================================
    // Toast
    // =========================================================================

    toast: {
      position:
        'absolute',

      top: 18,

      alignSelf:
        'center',

      minWidth: 240,

      maxWidth: 400,

      zIndex: 100,

      elevation: 20,

      flexDirection:
        'row',

      alignItems:
        'center',

      justifyContent:
        'center',

      paddingHorizontal: 15,

      paddingVertical: 10,

      backgroundColor:
        '#F5F8FE',

      borderWidth: 1,

      borderColor:
        '#B5C9EA',

      borderRadius: 10,

      shadowColor:
        '#6E8FBD',

      shadowOffset: {
        width: 0,

        height: 3,
      },

      shadowOpacity: 0.13,

      shadowRadius: 7,
    },


    toastCheck: {
      width: 20,

      height: 20,

      marginRight: 8,

      borderRadius: 10,

      alignItems:
        'center',

      justifyContent:
        'center',

      backgroundColor:
        '#B5C9EA',
    },


    toastCheckText: {
      fontSize: 11,

      fontWeight:
        '700',

      color:
        '#FFFFFF',
    },


    toastText: {
      flexShrink: 1,

      fontSize: 11,

      fontWeight:
        '600',

      textAlign:
        'center',

      color:
        '#45648F',
    },

  });