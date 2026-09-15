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

  /**
   * true일 경우
   * 카드 영역 밖으로 나가는 요소를 잘라내지 않는다.
   *
   * 예:
   * 드롭다운 / 팝오버
   */
  allowOverflow?: boolean;
};


/**
 * 공통 모달 카드
 *
 * - 기존 화면 위에 표시
 * - 배경 반투명 dim
 * - Web에서는 backdrop blur 적용
 * - 바깥 영역 클릭 시 닫기
 * - allowOverflow=true이면 카드 밖 요소 표시 허용
 */
export function ModalCard({
  width,
  height,
  onRequestClose,
  children,
  style,
  allowOverflow = false,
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

            /*
             * 기본값은 기존과 동일하게 hidden.
             *
             * allowOverflow=true인 모달에서만
             * dropdown/popover가 카드 밖으로 표시된다.
             */
            overflow:
              allowOverflow
                ? 'visible'
                : 'hidden',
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