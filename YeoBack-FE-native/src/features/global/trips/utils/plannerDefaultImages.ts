
import type { ImageSourcePropType } from 'react-native';

// 플래너 기본 이미지 6종
const PLANNER_DEFAULT_IMAGES: ImageSourcePropType[] = [
  require('../../../../../assets/images/planner/planner_01.png'),
  require('../../../../../assets/images/planner/planner_02.png'),
  require('../../../../../assets/images/planner/planner_03.png'),
  require('../../../../../assets/images/planner/planner_04.png'),
  require('../../../../../assets/images/planner/planner_05.png'),
  require('../../../../../assets/images/planner/planner_06.png'),
];

const DEFAULT_PREFIX = 'default-planner-';

/**
 * 기본 이미지 6장 중 하나를 랜덤 선택하고,
 * DB에 저장할 식별자를 반환합니다.
 *
 * 예: default-planner-03
 */
export function createRandomPlannerImageId(): string {
  const randomIndex = Math.floor(
    Math.random() * PLANNER_DEFAULT_IMAGES.length,
  );

  return `${DEFAULT_PREFIX}${String(randomIndex + 1).padStart(2, '0')}`;
}

/**
 * DB에 저장된 이미지 값을 React Native Image의
 * source 형식으로 변환합니다.
 *
 * - default-planner-01 → 로컬 이미지
 * - http://... → 서버 이미지
 * - null 또는 빈 문자열 → undefined
 */
export function getPlannerImageSource(
  imageUrl?: string | null,
): ImageSourcePropType | undefined {
  const value = imageUrl?.trim();

  if (!value) {
    return undefined;
  }

  if (value.startsWith(DEFAULT_PREFIX)) {
    const imageNumber = Number(
      value.slice(DEFAULT_PREFIX.length),
    );

    if (
      Number.isInteger(imageNumber) &&
      imageNumber >= 1 &&
      imageNumber <= PLANNER_DEFAULT_IMAGES.length
    ) {
      return PLANNER_DEFAULT_IMAGES[imageNumber - 1];
    }

    return undefined;
  }

  return { uri: value };
}

/**
 * 플래너에 대표 이미지가 없는지 확인합니다.
 */
export function isPlannerImageEmpty(
  imageUrl?: string | null,
): boolean {
  return !imageUrl?.trim();
}

/**
 * DB 저장 전 또는 저장 실패 시 사용할 임시 이미지입니다.
 *
 * 플래너 ID를 기준으로 이미지를 고정하므로
 * 새로고침해도 같은 임시 이미지가 표시됩니다.
 */
export function getTemporaryPlannerImage(
  plannerId: number,
): ImageSourcePropType {
  const index =
    Math.abs(plannerId) % PLANNER_DEFAULT_IMAGES.length;

  return PLANNER_DEFAULT_IMAGES[index];
}
