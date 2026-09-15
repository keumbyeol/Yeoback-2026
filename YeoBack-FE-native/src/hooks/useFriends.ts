import {
  useCallback,
  useEffect,
  useState,
} from 'react';

import {
  deleteFriend,
  getFriends,
  sendFriendRequest,
  type Friend,
} from '@/api/friends';


export function useFriends() {

  const [
    friends,
    setFriends,
  ] =
    useState<Friend[]>(
      [],
    );

  const [
    loading,
    setLoading,
  ] =
    useState(
      true,
    );

  const [
    actionLoading,
    setActionLoading,
  ] =
    useState(
      false,
    );

  const [
    error,
    setError,
  ] =
    useState<string | null>(
      null,
    );


  /* =========================================================
   * 친구 목록 조회
   * ======================================================= */

  const loadFriends =
    useCallback(
      async () => {

        setLoading(
          true,
        );

        setError(
          null,
        );

        try {

          const data =
            await getFriends();

          setFriends(
            Array.isArray(
              data,
            )
              ? data
              : [],
          );

        } catch (
          loadError
        ) {

          console.error(
            '친구 목록 조회 실패:',
            loadError,
          );

          setError(
            '친구 목록을 불러오지 못했습니다.',
          );

          setFriends(
            [],
          );

        } finally {

          setLoading(
            false,
          );
        }
      },
      [],
    );


  /* =========================================================
   * 최초 친구 목록 조회
   * ======================================================= */

  useEffect(
    () => {

      void loadFriends();

    },
    [
      loadFriends,
    ],
  );


  /* =========================================================
   * 친구 요청 보내기
   * ======================================================= */

  const sendRequest =
    useCallback(
      async (
        receiverEmail: string,
      ) => {

        const email =
          receiverEmail.trim();

        if (
          !email
        ) {

          throw new Error(
            '이메일을 입력해 주세요.',
          );
        }

        setActionLoading(
          true,
        );

        setError(
          null,
        );

        try {

          await sendFriendRequest(
            email,
          );

          /*
           * 요청을 보낸다고 바로 친구가 되는 것은 아니므로
           * friends 배열에는 추가하지 않는다.
           */

        } catch (
          requestError
        ) {

          console.error(
            '친구 요청 실패:',
            requestError,
          );

          setError(
            '친구 요청을 보내지 못했습니다.',
          );

          throw requestError;

        } finally {

          setActionLoading(
            false,
          );
        }
      },
      [],
    );


  /* =========================================================
   * 친구 삭제
   * ======================================================= */

  const removeFriend =
    useCallback(
      async (
        friendId: number,
      ) => {

        setActionLoading(
          true,
        );

        setError(
          null,
        );

        try {

          await deleteFriend(
            friendId,
          );

          /*
           * 삭제 성공 후 화면에서도 즉시 제거
           */
          setFriends(
            previous =>
              previous.filter(
                friend =>
                  friend.friendId !==
                  friendId,
              ),
          );

        } catch (
          deleteError
        ) {

          console.error(
            '친구 삭제 실패:',
            deleteError,
          );

          setError(
            '친구를 삭제하지 못했습니다.',
          );

          throw deleteError;

        } finally {

          setActionLoading(
            false,
          );
        }
      },
      [],
    );


  return {
    friends,

    friendCount:
      friends.length,

    loading,
    actionLoading,
    error,

    loadFriends,
    sendRequest,
    removeFriend,
  };
}