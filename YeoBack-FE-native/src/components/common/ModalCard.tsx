import {
  Platform,
  Pressable,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native';

import {
  Colors,
} from '@/constants/theme';


type Props = {
  width: number;
  height: number;

  onRequestClose?: () => void;

  children?: React.ReactNode;

  style?: ViewStyle;
};


/**
 * 공통 모달 카드
 *
 * - 기존 화면 위에 표시
 * - 배경 반투명 dim
 * - Web에서는 backdrop blur 적용
 * - 바깥 영역 클릭 시 닫기
 *
 * 검색 필터 / AI 모달 등에서 공통 사용
 */
export function ModalCard({
  width,
  height,
  onRequestClose,
  children,
  style,
}: Props) {

  return (
    <View
      style={
        styles.root
      }
      pointerEvents="box-none"
    >
      {/* =====================================================
          배경 클릭 영역

          기존처럼 단색 회색으로 덮지 않고
          투명도가 있는 navy 계열 overlay 사용.
      ===================================================== */}

      <Pressable
        style={
          styles.backdrop
        }
        onPress={
          onRequestClose
        }
        accessibilityRole="button"
        accessibilityLabel="모달 닫기"
      />


      {/* =====================================================
          Blur layer

          React Native Web에서는 CSS backdrop-filter 사용.
          native에서는 overlay만 적용된다.

          pointerEvents none이라 클릭 방해 없음.
      ===================================================== */}

      {Platform.OS ===
        'web' && (
        <View
          pointerEvents="none"
          style={[
            styles.blurLayer,

            {
              backdropFilter:
                'blur(7px)',

              WebkitBackdropFilter:
                'blur(7px)',
            } as ViewStyle,
          ]}
        />
      )}


      {/* =====================================================
          Modal Card
      ===================================================== */}

      <View
        style={[
          styles.card,

          {
            width,
            height,
          },

          style,
        ]}
      >
        {
          children
        }
      </View>
    </View>
  );
}


const styles =
  StyleSheet.create({

    /* =======================================================
       전체 화면
    ======================================================= */

    root: {
      position:
        'absolute',

      left:
        0,

      top:
        0,

      right:
        0,

      bottom:
        0,

      alignItems:
        'center',

      justifyContent:
        'center',

      zIndex:
        9999,
    },


    /* =======================================================
       반투명 overlay

       완전 회색이 아니라
       여백 컬러 계열 navy를 아주 연하게 사용.
    ======================================================= */

    backdrop: {
      position:
        'absolute',

      left:
        0,

      top:
        0,

      right:
        0,

      bottom:
        0,

      backgroundColor:
        'rgba(11, 25, 48, 0.26)',
    },


    /* =======================================================
       Web blur
    ======================================================= */

    blurLayer: {
      position:
        'absolute',

      left:
        0,

      top:
        0,

      right:
        0,

      bottom:
        0,

      backgroundColor:
        'rgba(255, 255, 255, 0.035)',
    },


    /* =======================================================
       실제 흰색 모달
    ======================================================= */

    card: {
      position:
        'relative',

      backgroundColor:
        'rgba(255, 255, 255, 0.97)',

      borderRadius:
        16,

      borderWidth:
        1,

      borderColor:
        'rgba(0, 31, 97, 0.08)',

      overflow:
        'hidden',

      shadowColor:
        '#001F61',

      shadowOffset: {
        width:
          0,

        height:
          10,
      },

      shadowOpacity:
        0.15,

      shadowRadius:
        24,

      elevation:
        14,
    },
  });