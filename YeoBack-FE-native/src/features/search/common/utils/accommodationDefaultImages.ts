
import type { ImageSourcePropType } from 'react-native';

// 이 파일 위치 기준으로 assets/images/accommodation 접근
const ACCOMMODATION_IMAGES: ImageSourcePropType[] = [
  require('../../../../../assets/images/accommodation/accommodation_01.png'),
  require('../../../../../assets/images/accommodation/accommodation_02.png'),
  require('../../../../../assets/images/accommodation/accommodation_03.png'),
  require('../../../../../assets/images/accommodation/accommodation_04.png'),
  require('../../../../../assets/images/accommodation/accommodation_05.png'),
  require('../../../../../assets/images/accommodation/accommodation_06.png'),
];

// 숙소 이름과 주소를 이용해 일정한 이미지 번호 선택
function getStableIndex(
  key: string,
  length: number,
): number {
  let hash = 0;

  for (let i = 0; i < key.length; i++) {
    hash =
      (Math.imul(31, hash) + key.charCodeAt(i)) | 0;
  }

  return (hash >>> 0) % length;
}

export function getAccommodationDefaultImage(
  title: string,
  location: string,
): ImageSourcePropType {
  const key = `accommodation:${title.trim()}:${location.trim()}`;

  const index = getStableIndex(
    key,
    ACCOMMODATION_IMAGES.length,
  );

  return ACCOMMODATION_IMAGES[index];
}

export function getAccommodationImageSource(
  imageUrl: string | null | undefined,
  title: string,
  location: string,
): ImageSourcePropType {
  const url = imageUrl?.trim();

  if (url) {
    return { uri: url };
  }

  return getAccommodationDefaultImage(title, location);
}
