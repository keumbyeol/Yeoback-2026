import { useEffect, useState } from 'react';

import { apiClient } from '@/lib/api/client';
import type { PlaceType } from '@/lib/api/search';

export type WishItem = {
  wishId: number;
  placeType: PlaceType;
  placeId: number;
  placeName: string;
  placeAddress: string;
  latitude: number;
  longitude: number;
};

export async function getMyWishlist() {
  const { data } = await apiClient.get<WishItem[]>('/api/wishlist');
  return data;
}

export async function addWish(placeType: PlaceType, placeId: number) {
  const { data } = await apiClient.post<WishItem>('/api/wishlist', { placeType, placeId });
  return data;
}

export async function removeWish(wishId: number) {
  await apiClient.delete(`/api/wishlist/${wishId}`);
}

export const wishKey = (placeType: PlaceType, placeId: number) => `${placeType}:${placeId}`;

/** 검색 화면 카드의 하트 버튼용 — 내 찜 목록을 한 번 불러온 뒤, placeType+placeId로 찜 여부를
 * 확인하고 토글할 수 있게 해준다. */
export function useWishlist() {
  const [items, setItems] = useState<WishItem[]>([]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const data = await getMyWishlist();
        if (!cancelled) setItems(Array.isArray(data) ? data : []);
      } catch (e) {
        if (!cancelled) setItems([]);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const isLiked = (placeType: PlaceType, placeId: number) =>
    items.some((w) => w.placeType === placeType && w.placeId === placeId);

  const toggle = async (placeType: PlaceType, placeId: number) => {
    const existing = items.find((w) => w.placeType === placeType && w.placeId === placeId);
    if (existing) {
      setItems((prev) => prev.filter((w) => w.wishId !== existing.wishId));
      try {
        await removeWish(existing.wishId);
      } catch (e) {
        // 조용히 실패
      }
    } else {
      try {
        const created = await addWish(placeType, placeId);
        setItems((prev) => [...prev, created]);
      } catch (e) {
        // 조용히 실패
      }
    }
  };

  return { isLiked, toggle };
}
