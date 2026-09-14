import {
  useEffect,
  useState,
} from 'react';

import {
  apiClient,
} from '@/api/client';

import type {
  PlaceType,
} from '@/api/search';


export type WishItem = {
  wishId: number;

  placeType:
    PlaceType;

  placeId:
    number;

  placeName:
    string;

  placeAddress:
    string;

  latitude:
    number;

  longitude:
    number;

  imageUrl:
    string | null;

  likeCount:
    number;
};


export async function getMyWishlist() {

  const {
    data,
  } =
    await apiClient.get<
      WishItem[]
    >(
      '/api/wishlist',
    );


  return data;
}


export async function addWish(
  placeType:
    PlaceType,

  placeId:
    number,
) {

  const {
    data,
  } =
    await apiClient.post<
      WishItem
    >(
      '/api/wishlist',

      {
        placeType,
        placeId,
      },
    );


  return data;
}


export async function removeWish(
  wishId:
    number,
) {

  await apiClient.delete(
    `/api/wishlist/${wishId}`,
  );
}


export const wishKey = (
  placeType:
    PlaceType,

  placeId:
    number,
) =>
  `${placeType}:${placeId}`;


/**
 * 검색 화면 카드에서 사용하는 찜 상태 훅
 */
export function useWishlist() {

  const [
    items,
    setItems,
  ] =
    useState<
      WishItem[]
    >(
      [],
    );


  useEffect(() => {

    let cancelled =
      false;


    (
      async () => {

        try {

          const data =
            await getMyWishlist();


          if (
            !cancelled
          ) {

            setItems(
              Array.isArray(
                data,
              )
                ? data
                : [],
            );
          }

        } catch (
          error
        ) {

          console.error(
            '찜 목록 조회 실패:',
            error,
          );


          if (
            !cancelled
          ) {

            setItems(
              [],
            );
          }
        }

      }
    )();


    return () => {

      cancelled =
        true;
    };

  }, []);


  const isLiked = (
    placeType:
      PlaceType,

    placeId:
      number,
  ) => {

    return items.some(
      (
        wish,
      ) =>
        wish.placeType ===
          placeType &&
        wish.placeId ===
          placeId,
    );
  };


  const toggle =
    async (
      placeType:
        PlaceType,

      placeId:
        number,
    ) => {

      const existing =
        items.find(
          (
            wish,
          ) =>
            wish.placeType ===
              placeType &&
            wish.placeId ===
              placeId,
        );


      // =========================================================================
      // 이미 찜 상태 -> 삭제
      // =========================================================================

      if (
        existing
      ) {

        setItems(
          (
            prev,
          ) =>
            prev.filter(
              (
                wish,
              ) =>
                wish.wishId !==
                existing.wishId,
            ),
        );


        try {

          await removeWish(
            existing.wishId,
          );

        } catch (
          error
        ) {

          console.error(
            '찜 삭제 실패:',
            error,
          );


          /*
           * 삭제 실패 시 복구
           */
          setItems(
            (
              prev,
            ) => {

              const alreadyExists =
                prev.some(
                  (
                    wish,
                  ) =>
                    wish.wishId ===
                    existing.wishId,
                );


              if (
                alreadyExists
              ) {

                return prev;
              }


              return [
                ...prev,
                existing,
              ];
            },
          );
        }


        return;
      }


      // =========================================================================
      // 찜 아님 -> 추가
      // =========================================================================

      try {

        const created =
          await addWish(
            placeType,
            placeId,
          );


        setItems(
          (
            prev,
          ) => {

            const alreadyExists =
              prev.some(
                (
                  wish,
                ) =>
                  wish.placeType ===
                    created.placeType &&
                  wish.placeId ===
                    created.placeId,
              );


            if (
              alreadyExists
            ) {

              return prev;
            }


            return [
              ...prev,
              created,
            ];
          },
        );

      } catch (
        error
      ) {

        console.error(
          '찜 추가 실패:',
          error,
        );
      }
    };


  return {
    items,
    isLiked,
    toggle,
  };
}