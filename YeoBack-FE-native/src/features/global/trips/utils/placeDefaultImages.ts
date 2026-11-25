
import type { ImageSourcePropType } from 'react-native';

export type PlaceImageType = 'place' | 'restaurant';

const PLACE_IMAGES: ImageSourcePropType[] = [
  require('../../../../../assets/images/place/place_01.png'),
  require('../../../../../assets/images/place/place_02.png'),
  require('../../../../../assets/images/place/place_03.png'),
  require('../../../../../assets/images/place/place_04.png'),
  require('../../../../../assets/images/place/place_05.png'),
  require('../../../../../assets/images/place/place_06.png'),
];

const RESTAURANT_IMAGES: ImageSourcePropType[] = [
  require('../../../../../assets/images/restaurant/restaurant_asian.png'),
  require('../../../../../assets/images/restaurant/restaurant_bakery.png'),
  require('../../../../../assets/images/restaurant/restaurant_cafe.png'),
  require('../../../../../assets/images/restaurant/restaurant_chinese.png'),
  require('../../../../../assets/images/restaurant/restaurant_dessert.png'),
  require('../../../../../assets/images/restaurant/restaurant_japanese.png'),
  require('../../../../../assets/images/restaurant/restaurant_korean.png'),
  require('../../../../../assets/images/restaurant/restaurant_other.png'),
  require('../../../../../assets/images/restaurant/restaurant_western.png'),
];

function getStableIndex(key: string, length: number): number {
  let hash = 0;

  for (let i = 0; i < key.length; i++) {
    hash = (Math.imul(31, hash) + key.charCodeAt(i)) | 0;
  }

  return (hash >>> 0) % length;
}

export function getPlaceDefaultImage(
  type: PlaceImageType,
  title: string,
  location: string,
): ImageSourcePropType {
  const images =
    type === 'restaurant' ? RESTAURANT_IMAGES : PLACE_IMAGES;

  const key = `${type}:${title.trim()}:${location.trim()}`;

  return images[getStableIndex(key, images.length)];
}

export function getPlaceImageSource(
  imageUrl: string | null | undefined,
  type: PlaceImageType,
  title: string,
  location: string,
): ImageSourcePropType {
  const url = imageUrl?.trim();

  if (url) {
    return { uri: url };
  }

  return getPlaceDefaultImage(type, title, location);
}
