import React, {
  useState,
} from 'react';

import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import {
  Notification,
} from '@/api/notification';


type NotificationItemProps = {
  notification: Notification;

  onAccept?: (
    notification: Notification,
  ) => void | Promise<void>;

  onReject?: (
    notification: Notification,
  ) => void | Promise<void>;

  onRead?: (
    notification: Notification,
  ) => void | Promise<void>;
};


export default function NotificationItem({
  notification,
  onAccept,
  onReject,
  onRead,
}: NotificationItemProps) {

  const [
    processing,
    setProcessing,
  ] =
    useState<
      'accept' |
      'reject' |
      null
    >(null);


  // ===========================================================================
  // 요청형 알림인지
  // ===========================================================================

  const isRequest =
    notification.type ===
      'FRIEND_REQUEST' ||
    notification.type ===
      'PLANNER_INVITATION';


  // ===========================================================================
  // 요청 상태
  //
  // NONE
  // PENDING
  // ACCEPTED
  // REJECTED
  // ===========================================================================

  const actionStatus =
    notification.actionStatus ??
    (
      isRequest
        ? 'PENDING'
        : 'NONE'
    );


  const isPending =
    isRequest &&
    actionStatus ===
      'PENDING';


  const isAccepted =
    isRequest &&
    actionStatus ===
      'ACCEPTED';


  const isRejected =
    isRequest &&
    actionStatus ===
      'REJECTED';


  // ===========================================================================
  // 수락
  // ===========================================================================

  const handleAccept =
    async () => {

      if (
        !onAccept ||
        processing ||
        !isPending
      ) {
        return;
      }


      try {

        setProcessing(
          'accept',
        );


        await onAccept(
          notification,
        );

      } finally {

        setProcessing(
          null,
        );
      }
    };


  // ===========================================================================
  // 거절
  // ===========================================================================

  const handleReject =
    async () => {

      if (
        !onReject ||
        processing ||
        !isPending
      ) {
        return;
      }


      try {

        setProcessing(
          'reject',
        );


        await onReject(
          notification,
        );

      } finally {

        setProcessing(
          null,
        );
      }
    };


  // ===========================================================================
  // 알림 클릭
  // ===========================================================================

  const handlePress =
    async () => {

      if (
        notification.read ||
        !onRead
      ) {
        return;
      }


      await onRead(
        notification,
      );
    };


  // ===========================================================================
  // 날짜 표시
  // ===========================================================================

  const formatDate =
    (
      createdAt: string,
    ) => {

      const date =
        new Date(
          createdAt,
        );


      const now =
        new Date();


      const diff =
        now.getTime() -
        date.getTime();


      const minute =
        Math.floor(
          diff / 60000,
        );


      const hour =
        Math.floor(
          diff / 3600000,
        );


      const day =
        Math.floor(
          diff / 86400000,
        );


      if (
        minute < 1
      ) {

        return '방금 전';
      }


      if (
        minute < 60
      ) {

        return `${minute}분 전`;
      }


      if (
        hour < 24
      ) {

        return `${hour}시간 전`;
      }


      if (
        day < 7
      ) {

        return `${day}일 전`;
      }


      return (
        `${date.getMonth() + 1}.` +
        `${date.getDate()}`
      );
    };


  // ===========================================================================
  // Render
  // ===========================================================================

  return (

    <Pressable
      onPress={
        handlePress
      }
      style={({
        pressed,
      }) => [

        styles.container,


        !notification.read &&
          styles.unreadContainer,


        pressed &&
          styles.pressedContainer,

      ]}
    >

      {/* ================================================================= */}
      {/* 읽음 / 안 읽음 점 */}
      {/* ================================================================= */}

      <View
        style={
          styles.dotArea
        }
      >

        <View
          style={[
            styles.readDot,

            !notification.read &&
              styles.unreadDot,
          ]}
        />

      </View>


      {/* ================================================================= */}
      {/* Content */}
      {/* ================================================================= */}

      <View
        style={
          styles.content
        }
      >

        {/* ----------------------------------------------------------------- */}
        {/* Message */}
        {/* ----------------------------------------------------------------- */}

        <View
          style={
            styles.messageRow
          }
        >

          <Text
            style={[
              styles.message,

              !notification.read &&
                styles.unreadMessage,
            ]}
          >
            {
              notification.message
            }
          </Text>


          <Text
            style={
              styles.time
            }
          >
            {
              formatDate(
                notification.createdAt,
              )
            }
          </Text>

        </View>


        {/* ================================================================= */}
        {/* PENDING */}
        {/* ================================================================= */}

        {isPending && (

          <View
            style={
              styles.actionRow
            }
          >

            {/* ------------------------------------------------------------- */}
            {/* 수락 */}
            {/* ------------------------------------------------------------- */}

            <Pressable
              disabled={
                processing !==
                null
              }
              onPress={event => {

                event.stopPropagation?.();


                void handleAccept();

              }}
              style={({
                pressed,
              }) => [

                styles.acceptButton,


                pressed &&
                  styles.acceptButtonPressed,


                processing !== null &&
                  styles.disabledButton,

              ]}
            >

              {processing ===
              'accept' ? (

                <ActivityIndicator
                  size="small"
                  color="#173C76"
                />

              ) : (

                <Text
                  style={
                    styles.acceptButtonText
                  }
                >
                  수락
                </Text>

              )}

            </Pressable>


            {/* ------------------------------------------------------------- */}
            {/* 거절 */}
            {/* ------------------------------------------------------------- */}

            <Pressable
              disabled={
                processing !==
                null
              }
              onPress={event => {

                event.stopPropagation?.();


                void handleReject();

              }}
              style={({
                pressed,
              }) => [

                styles.rejectButton,


                pressed &&
                  styles.rejectButtonPressed,


                processing !== null &&
                  styles.disabledButton,

              ]}
            >

              {processing ===
              'reject' ? (

                <ActivityIndicator
                  size="small"
                  color="#FFFFFF"
                />

              ) : (

                <Text
                  style={
                    styles.rejectButtonText
                  }
                >
                  거절
                </Text>

              )}

            </Pressable>

          </View>

        )}


        {/* ================================================================= */}
        {/* ACCEPTED */}
        {/* ================================================================= */}

        {isAccepted && (

          <View
            style={
              styles.completedRow
            }
          >

            <View
              style={
                styles.acceptedIcon
              }
            >

              <Text
                style={
                  styles.acceptedIconText
                }
              >
                ✓
              </Text>

            </View>


            <Text
              style={
                styles.acceptedText
              }
            >
              수락 완료했습니다.
            </Text>

          </View>

        )}


        {/* ================================================================= */}
        {/* REJECTED */}
        {/* ================================================================= */}

        {isRejected && (

          <View
            style={
              styles.completedRow
            }
          >

            <View
              style={
                styles.rejectedIcon
              }
            >

              <Text
                style={
                  styles.rejectedIconText
                }
              >
                ×
              </Text>

            </View>


            <Text
              style={
                styles.rejectedText
              }
            >
              거절 완료했습니다.
            </Text>

          </View>

        )}

      </View>

    </Pressable>

  );
}


// =============================================================================
// Styles
// =============================================================================

const styles =
  StyleSheet.create({

    // =========================================================================
    // 전체 카드
    // =========================================================================

    container: {
      width:
        '100%',

      flexDirection:
        'row',

      paddingHorizontal:
        18,

      paddingVertical:
        16,

      backgroundColor:
        '#FFFFFF',

      borderBottomWidth:
        1,

      borderBottomColor:
        '#E3EAF4',
    },


    unreadContainer: {
      backgroundColor:
        '#FBFCFF',
    },


    pressedContainer: {
      backgroundColor:
        '#F6F9FD',
    },


    // =========================================================================
    // 읽음 표시
    // =========================================================================

    dotArea: {
      width:
        18,

      paddingTop:
        6,

      alignItems:
        'flex-start',
    },


    readDot: {
      width:
        7,

      height:
        7,

      borderRadius:
        4,

      borderWidth:
        1,

      borderColor:
        '#AFC8EC',

      backgroundColor:
        '#FFFFFF',
    },


    unreadDot: {
      backgroundColor:
        '#7EA4DF',

      borderColor:
        '#7EA4DF',
    },


    // =========================================================================
    // 내용
    // =========================================================================

    content: {
      flex:
        1,

      minWidth:
        0,
    },


    messageRow: {
      flexDirection:
        'row',

      alignItems:
        'flex-start',

      justifyContent:
        'space-between',

      gap:
        14,
    },


    message: {
      flex:
        1,

      fontSize:
        12,

      lineHeight:
        19,

      fontWeight:
        '400',

      color:
        '#536985',
    },


    unreadMessage: {
      fontWeight:
        '600',

      color:
        '#263F63',
    },


    time: {
      flexShrink:
        0,

      marginTop:
        2,

      fontSize:
        9,

      color:
        '#9AA9BD',
    },


    // =========================================================================
    // 요청 버튼
    // =========================================================================

    actionRow: {
      flexDirection:
        'row',

      justifyContent:
        'flex-end',

      alignItems:
        'center',

      marginTop:
        12,

      gap:
        7,
    },


    // =========================================================================
    // 수락 버튼
    // =========================================================================

    acceptButton: {
      minWidth:
        54,

      height:
        28,

      paddingHorizontal:
        14,

      borderWidth:
        1,

      borderColor:
        '#173C76',

      borderRadius:
        6,

      backgroundColor:
        '#FFFFFF',

      alignItems:
        'center',

      justifyContent:
        'center',
    },


    acceptButtonPressed: {
      backgroundColor:
        '#F0F4FA',
    },


    acceptButtonText: {
      fontSize:
        10,

      fontWeight:
        '600',

      color:
        '#173C76',
    },


    // =========================================================================
    // 거절 버튼
    // =========================================================================

    rejectButton: {
      minWidth:
        54,

      height:
        28,

      paddingHorizontal:
        14,

      borderWidth:
        1,

      borderColor:
        '#173C76',

      borderRadius:
        6,

      backgroundColor:
        '#173C76',

      alignItems:
        'center',

      justifyContent:
        'center',
    },


    rejectButtonPressed: {
      backgroundColor:
        '#102F61',

      borderColor:
        '#102F61',
    },


    rejectButtonText: {
      fontSize:
        10,

      fontWeight:
        '600',

      color:
        '#FFFFFF',
    },


    disabledButton: {
      opacity:
        0.55,
    },


    // =========================================================================
    // 처리 완료 공통
    // =========================================================================

    completedRow: {
      flexDirection:
        'row',

      justifyContent:
        'flex-end',

      alignItems:
        'center',

      marginTop:
        12,
    },


    // =========================================================================
    // 수락 완료
    // =========================================================================

    acceptedIcon: {
      width:
        17,

      height:
        17,

      marginRight:
        6,

      borderRadius:
        9,

      alignItems:
        'center',

      justifyContent:
        'center',

      backgroundColor:
        '#EAF1FB',

      borderWidth:
        1,

      borderColor:
        '#AFC8EC',
    },


    acceptedIconText: {
      fontSize:
        9,

      fontWeight:
        '700',

      color:
        '#668DC8',
    },


    acceptedText: {
      fontSize:
        10,

      fontWeight:
        '600',

      color:
        '#6682AA',
    },


    // =========================================================================
    // 거절 완료
    // =========================================================================

    rejectedIcon: {
      width:
        17,

      height:
        17,

      marginRight:
        6,

      borderRadius:
        9,

      alignItems:
        'center',

      justifyContent:
        'center',

      backgroundColor:
        '#F4F6F9',

      borderWidth:
        1,

      borderColor:
        '#CCD5E1',
    },


    rejectedIconText: {
      marginTop:
        -1,

      fontSize:
        11,

      fontWeight:
        '600',

      color:
        '#8796AA',
    },


    rejectedText: {
      fontSize:
        10,

      fontWeight:
        '500',

      color:
        '#8796AA',
    },

  });