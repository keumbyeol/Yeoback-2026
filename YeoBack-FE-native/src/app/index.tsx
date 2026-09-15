import { useRouter } from 'expo-router';
import {
  Image,
  Text,
  View,
} from 'react-native';

import { AuthButton } from '@/components/common/AuthButton';
import { ScreenCanvas } from '@/components/common/ScreenCanvas';
import { Colors, FontFamily } from '@/constants/theme';

export default function StartScreen() {
  const router = useRouter();

  return (
    <ScreenCanvas
      width={1655}
      height={1050}
    >
      {/* =====================================================
       * 좌측 상단 앱 아이콘
       * =================================================== */}

      <Image
        source={require('../../assets/images/start/app-icon.png')}
        style={styles.appIcon}
        resizeMode="contain"
      />

      {/* =====================================================
       * 전체 메인 콘텐츠
       * =================================================== */}

      <View style={styles.content}>
        {/* ===================================================
         * Hero
         * ================================================= */}

        <View style={styles.hero}>
          {/* ===============================================
           * 왼쪽 소개 영역
           * ============================================= */}

          <View style={styles.heroText}>
            <View style={styles.miniBrandRow}>
              <Text style={styles.yeoback}>
                yeoback
              </Text>

              <View style={styles.brandLine} />
            </View>

            <Text style={styles.wordmark}>
              여백
            </Text>

            <Text style={styles.tagline}>
              여행의 빈 공간을 채우는 기록
            </Text>

            {/* =============================================
             * 로그인 / 회원가입
             * =========================================== */}

            <View style={styles.authRow}>
              <AuthButton
                label="로그인"
                variant="filled"
                style={styles.authButton}
                onPress={() => router.push('/login')}
              />

              <AuthButton
                label="회원가입"
                variant="outline"
                style={styles.authButton}
                onPress={() => router.push('/signup')}
              />
            </View>
          </View>

          {/* ===============================================
           * 오른쪽 대표 이미지
           * ============================================= */}

          <View style={styles.photoArea}>
            <Image
              source={require('../../assets/images/start/card-shadow-3.png')}
              style={styles.shadow3}
              resizeMode="contain"
            />

            <Image
              source={require('../../assets/images/start/card-shadow-2.png')}
              style={styles.shadow2}
              resizeMode="contain"
            />

            <Image
              source={require('../../assets/images/start/card-shadow-1.png')}
              style={styles.shadow1}
              resizeMode="contain"
            />

            <Image
              source={require('../../assets/images/start/photo-card.png')}
              style={styles.photo}
              resizeMode="cover"
            />
          </View>
        </View>

        {/* ===================================================
         * 하단 기능 설명
         * ================================================= */}

        <View style={styles.featureSection}>
          {/* Feature 1 */}

          <View style={styles.featureItem}>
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

          <View style={styles.featureItem}>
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

          <View style={styles.featureItem}>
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

  tagline: {
    marginTop: 2,

    fontFamily: FontFamily.thin,

    fontSize: 21,

    color: Colors.textBody,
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

  authButton: {
    width: 155,
    height: 43,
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

  featureItem: {
    flex: 1,

    minWidth: 0,

    flexDirection: 'row' as const,

    alignItems: 'center' as const,

    justifyContent: 'center' as const,

    gap: 18,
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