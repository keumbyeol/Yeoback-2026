import { useRouter } from 'expo-router';
import {
  Image,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';

import { AuthButton } from '@/components/common/AuthButton';
import { ScreenCanvas } from '@/components/common/ScreenCanvas';
import { Colors, FontFamily } from '@/constants/theme';

export default function StartScreen() {
  const router = useRouter();

  const { width: windowWidth } = useWindowDimensions();

  /**
   * 실제 브라우저 viewport 기준
   *
   * ScreenCanvas가 전체 캔버스를 scale하므로
   * 여기서는 레이아웃 구조만 결정한다.
   *
   * Desktop : 1100 이상
   * Compact : 600 ~ 1099
   * Small   : 600 미만
   */
  const isCompact = windowWidth < 1100;
  const isSmall = windowWidth < 600;

  return (
    <ScreenCanvas
      width={1655}
      height={
        isSmall
          ? 1350
          : isCompact
            ? 1180
            : 1050
      }
    >
      {/* =====================================================
       * 좌측 상단 앱 아이콘
       * =================================================== */}

      <Image
        source={require('../../assets/images/start/app-icon.png')}
        style={[
          styles.appIcon,
          isCompact && styles.appIconCompact,
          isSmall && styles.appIconSmall,
        ]}
        resizeMode="contain"
      />

      {/* =====================================================
       * 전체 메인 콘텐츠
       * =================================================== */}

      <View
        style={[
          styles.content,
          isCompact && styles.contentCompact,
          isSmall && styles.contentSmall,
        ]}
      >
        {/* ===================================================
         * Hero
         * ================================================= */}

        <View
          style={[
            styles.hero,
            isCompact && styles.heroCompact,
            isSmall && styles.heroSmall,
          ]}
        >
          {/* ===============================================
           * 왼쪽 소개 영역
           * ============================================= */}

          <View
            style={[
              styles.heroText,
              isCompact && styles.heroTextCompact,
              isSmall && styles.heroTextSmall,
            ]}
          >
            <View style={styles.miniBrandRow}>
              <Text
                style={[
                  styles.yeoback,
                  isSmall && styles.yeobackSmall,
                ]}
              >
                yeoback
              </Text>

              <View style={styles.brandLine} />
            </View>

            <Text
              style={[
                styles.wordmark,
                isCompact && styles.wordmarkCompact,
                isSmall && styles.wordmarkSmall,
              ]}
            >
              여백
            </Text>

            <Text
              style={[
                styles.tagline,
                isSmall && styles.taglineSmall,
              ]}
            >
              여행의 빈 공간을 채우는 기록
            </Text>

            {/* =============================================
             * 로그인 / 회원가입
             * =========================================== */}

            <View
              style={[
                styles.authRow,
                isSmall && styles.authRowSmall,
              ]}
            >
              <AuthButton
                label="로그인"
                variant="filled"
                style={
                  isSmall
                    ? {
                        ...styles.authButton,
                        ...styles.authButtonSmall,
                      }
                    : styles.authButton
                }
                onPress={() => router.push('/login')}
              />

              <AuthButton
                label="회원가입"
                variant="outline"
                style={
                  isSmall
                    ? {
                        ...styles.authButton,
                        ...styles.authButtonSmall,
                      }
                    : styles.authButton
                }
                onPress={() => router.push('/signup')}
              />
            </View>
          </View>

          {/* ===============================================
           * 오른쪽 대표 이미지
           * ============================================= */}

          <View
            style={[
              styles.photoArea,
              isCompact && styles.photoAreaCompact,
              isSmall && styles.photoAreaSmall,
            ]}
          >
            <Image
              source={require('../../assets/images/start/card-shadow-3.png')}
              style={[
                styles.shadow3,
                isSmall && styles.shadow3Small,
              ]}
              resizeMode="contain"
            />

            <Image
              source={require('../../assets/images/start/card-shadow-2.png')}
              style={[
                styles.shadow2,
                isSmall && styles.shadow2Small,
              ]}
              resizeMode="contain"
            />

            <Image
              source={require('../../assets/images/start/card-shadow-1.png')}
              style={[
                styles.shadow1,
                isSmall && styles.shadow1Small,
              ]}
              resizeMode="contain"
            />

            <Image
              source={require('../../assets/images/start/photo-card.png')}
              style={[
                styles.photo,
                isSmall && styles.photoSmall,
              ]}
              resizeMode="cover"
            />
          </View>
        </View>

        {/* ===================================================
         * 하단 기능 설명
         * ================================================= */}

        <View
          style={[
            styles.featureSection,
            isCompact && styles.featureSectionCompact,
            isSmall && styles.featureSectionSmall,
          ]}
        >
          {/* Feature 1 */}

          <View
            style={[
              styles.featureItem,
              isSmall && styles.featureItemSmall,
            ]}
          >
            <Image
              source={require('../../assets/images/start/icon-pen.png')}
              style={styles.featureIcon}
              resizeMode="contain"
            />

            <View style={styles.featureText}>
              <Text style={styles.featureTitle}>
                자유로운 기록
              </Text>

              <Text style={styles.featureSubtitle}>
                타임라인·노트·데이터로 자유롭게
              </Text>
            </View>
          </View>

          {/* Feature 2 */}

          <View
            style={[
              styles.featureItem,
              isSmall && styles.featureItemSmall,
            ]}
          >
            <Image
              source={require('../../assets/images/start/icon-ai.png')}
              style={styles.featureIcon}
              resizeMode="contain"
            />

            <View style={styles.featureText}>
              <Text style={styles.featureTitle}>
                AI 여행 추천
              </Text>

              <Text style={styles.featureSubtitle}>
                취향과 일정에 맞춰 한 번에
              </Text>
            </View>
          </View>

          {/* Feature 3 */}

          <View
            style={[
              styles.featureItem,
              isSmall && styles.featureItemSmall,
            ]}
          >
            <Image
              source={require('../../assets/images/start/icon-share.png')}
              style={styles.featureIcon}
              resizeMode="contain"
            />

            <View style={styles.featureText}>
              <Text style={styles.featureTitle}>
                함께 만드는 여행
              </Text>

              <Text style={styles.featureSubtitle}>
                일행과 계획을 공유하고 함께
              </Text>
            </View>
          </View>
        </View>
      </View>
    </ScreenCanvas>
  );
}

const styles = {
  /* =========================================================
   * App icon
   * ======================================================= */

  appIcon: {
    position: 'absolute' as const,

    left: 68,
    top: 45,

    width: 80,
    height: 75,
  },

  appIconCompact: {
    left: 56,
    top: 42,
  },

  appIconSmall: {
    left: 40,
    top: 36,

    width: 72,
    height: 68,
  },

  /* =========================================================
   * Main content
   * ======================================================= */

  content: {
    position: 'absolute' as const,

    left: 260,
    right: 260,

    top: 210,
    bottom: 130,

    justifyContent: 'space-between' as const,
  },

  contentCompact: {
    left: 180,
    right: 180,

    top: 175,
    bottom: 100,
  },

  contentSmall: {
    left: 120,
    right: 120,

    top: 145,
    bottom: 80,
  },

  /* =========================================================
   * Hero
   * ======================================================= */

  hero: {
    width: '100%' as const,

    minHeight: 410,

    flexDirection: 'row' as const,

    alignItems: 'center' as const,

    justifyContent: 'space-between' as const,

    gap: 80,
  },

  heroCompact: {
    gap: 48,
  },

  /**
   * 진짜 작은 화면에서만 세로 배치
   */
  heroSmall: {
    minHeight: 750,

    flexDirection: 'column' as const,

    justifyContent: 'flex-start' as const,

    alignItems: 'center' as const,

    gap: 55,
  },

  /* =========================================================
   * Left hero
   * ======================================================= */

  heroText: {
    flex: 1,

    maxWidth: 560,

    justifyContent: 'center' as const,

    alignItems: 'flex-start' as const,

    transform: [
      {
        translateX: 120,
      },
    ],
  },

  /**
   * 중간 화면에서는 좌측 이동량을 줄여서
   * 가운데 영역이 너무 좁아지는 것을 방지
   */
  heroTextCompact: {
    maxWidth: 520,

    transform: [
      {
        translateX: 60,
      },
    ],
  },

  /**
   * small에서는 column 배치이므로
   * translateX를 완전히 제거
   */
  heroTextSmall: {
    width: '100%' as const,

    maxWidth: 720,

    alignItems: 'center' as const,

    transform: [
      {
        translateX: 0,
      },
    ],
  },

  miniBrandRow: {
    flexDirection: 'row' as const,

    alignItems: 'center' as const,

    gap: 22,
  },

  yeoback: {
    fontFamily: FontFamily.logo,

    fontSize: 34,

    color: Colors.primaryMuted,
  },

  yeobackSmall: {
    fontSize: 31,
  },

  brandLine: {
    width: 115,
    height: 1,

    backgroundColor: Colors.primaryMuted,
  },

  wordmark: {
    marginTop: 4,

    fontFamily: FontFamily.logo,

    fontSize: 108,

    lineHeight: 125,

    color: Colors.primary,
  },

  wordmarkCompact: {
    fontSize: 96,
    lineHeight: 112,
  },

  wordmarkSmall: {
    fontSize: 90,
    lineHeight: 106,

    textAlign: 'center' as const,
  },

  tagline: {
    marginTop: 2,

    fontFamily: FontFamily.thin,

    fontSize: 21,

    color: Colors.textBody,
  },

  taglineSmall: {
    fontSize: 19,

    textAlign: 'center' as const,
  },

  /* =========================================================
   * Auth buttons
   * ======================================================= */

  authRow: {
    flexDirection: 'row' as const,

    alignItems: 'center' as const,

    gap: 18,

    marginTop: 34,
  },

  authRowSmall: {
    justifyContent: 'center' as const,

    marginTop: 28,
  },

  authButton: {
    width: 155,
    height: 43,
  },

  authButtonSmall: {
    width: 145,
    height: 42,
  },

  /* =========================================================
   * Photo
   * ======================================================= */

  photoArea: {
    width: 350,
    height: 400,

    position: 'relative' as const,

    alignItems: 'center' as const,

    justifyContent: 'center' as const,

    flexShrink: 0,

    transform: [
      {
        translateX: -45,
      },
    ],
  },

  /**
   * compact에서는 사진의 좌측 이동량도 감소
   */
  photoAreaCompact: {
    width: 320,
    height: 370,

    transform: [
      {
        translateX: -20,
      },
    ],
  },

  /**
   * small에서는 가운데 정렬
   */
  photoAreaSmall: {
    width: 330,
    height: 390,

    transform: [
      {
        translateX: 0,
      },
    ],
  },

  shadow3: {
    position: 'absolute' as const,

    width: 275,
    height: 365,
  },

  shadow2: {
    position: 'absolute' as const,

    width: 260,
    height: 348,
  },

  shadow1: {
    position: 'absolute' as const,

    width: 247,
    height: 332,
  },

  photo: {
    position: 'absolute' as const,

    width: 225,
    height: 310,

    borderRadius: 118,
  },

  shadow3Small: {
    width: 250,
    height: 335,
  },

  shadow2Small: {
    width: 237,
    height: 318,
  },

  shadow1Small: {
    width: 225,
    height: 302,
  },

  photoSmall: {
    width: 205,
    height: 282,

    borderRadius: 108,
  },

  /* =========================================================
   * Features
   * ======================================================= */

  featureSection: {
    width: '100%' as const,

    minHeight: 150,

    borderTopWidth: 1,

    borderTopColor: Colors.primaryMuted,

    paddingTop: 38,

    paddingHorizontal: 24,

    flexDirection: 'row' as const,

    alignItems: 'flex-start' as const,

    justifyContent: 'space-between' as const,

    gap: 32,
  },

  featureSectionCompact: {
    paddingHorizontal: 8,

    gap: 20,
  },

  /**
   * 진짜 작은 화면에서만 기능 설명을 세로 배치
   */
  featureSectionSmall: {
    flexDirection: 'column' as const,

    paddingTop: 32,

    paddingHorizontal: 60,

    gap: 24,
  },

  featureItem: {
    flex: 1,

    minWidth: 0,

    flexDirection: 'row' as const,

    alignItems: 'center' as const,

    justifyContent: 'center' as const,

    gap: 18,
  },

  featureItemSmall: {
    width: '100%' as const,

    flex: 0,

    justifyContent: 'flex-start' as const,
  },

  featureIcon: {
    width: 40,
    height: 40,

    flexShrink: 0,
  },

  featureText: {
    flexShrink: 1,

    gap: 4,
  },

  featureTitle: {
    fontFamily: FontFamily.medium,

    fontSize: 19,

    color: Colors.primary,
  },

  featureSubtitle: {
    fontFamily: FontFamily.extraLight,

    fontSize: 14,

    lineHeight: 20,

    color: Colors.primaryMuted,
  },
};