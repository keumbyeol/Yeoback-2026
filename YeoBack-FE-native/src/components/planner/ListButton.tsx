import { useState, type ReactNode } from 'react';
import {
  Pressable,
  Text,
  View,
} from 'react-native';

import {
  Colors,
  FontFamily,
} from '@/constants/theme';

import CompanionModal from '@/components/planner/panels/CompanionModal';

import {
  CompanionAddIcon,
  HeartIcon,
  ListIcon,
  MapIcon,
  ShareIcon,
} from './icons';


type Props = {
  /**
   * 현재 선택되어 있는 플래너 ID
   *
   * CompanionModal에서
   * 현재 플래너의 일행을 조회하거나
   * 친구를 초대할 때 사용한다.
   */
  plannerId: number;

  onWishlist?: () => void;
  onMapPlace?: () => void;
  onShare?: () => void;
};


type ListItemProps = {
  label: string;
  onPress?: () => void;
  children: ReactNode;
};


/**
 * 타임라인 / 노트 / 데이터 페이지에서 공통으로 사용하는 부가기능 버튼.
 *
 * - 리스트 버튼 클릭 → 메뉴 열기/닫기
 * - 일행 추가 클릭 → CompanionModal 열기
 * - 메뉴 항목 클릭 → 메뉴 닫기 + 해당 기능 실행
 * - 메뉴 바깥 클릭 → 메뉴 닫기
 */
export function ListButton({
  plannerId,
  onWishlist,
  onMapPlace,
  onShare,
}: Props) {
  const [
    open,
    setOpen,
  ] = useState(false);


  /**
   * 일행 추가 모달
   */
  const [
    companionModalOpen,
    setCompanionModalOpen,
  ] = useState(false);


  const handlePress = (
    callback?: () => void,
  ) => {
    setOpen(false);

    callback?.();
  };


  /**
   * 일행 추가
   */
  const handleAddCompanion = () => {
    setOpen(false);

    setCompanionModalOpen(true);
  };


  return (
    <>
      {/* =====================================================
       * 바깥 영역 클릭 감지
       * =================================================== */}

      {open && (
        <Pressable
          style={styles.backdrop}
          onPress={() =>
            setOpen(false)
          }
        />
      )}


      <View style={styles.wrapper}>
        {/* =================================================
         * 펼쳐지는 메뉴
         * =============================================== */}

        {open && (
          <View style={styles.menu}>
            <ListItem
              label="일행 추가"
              onPress={
                handleAddCompanion
              }
            >
              <CompanionAddIcon
                size={42}
                color={Colors.primary}
              />
            </ListItem>


            <ListItem
              label="찜 목록"
              onPress={() =>
                handlePress(
                  onWishlist,
                )
              }
            >
              <HeartIcon
                size={42}
                color={Colors.primary}
              />
            </ListItem>


            <ListItem
              label="지도 & 장소"
              onPress={() =>
                handlePress(
                  onMapPlace,
                )
              }
            >
              <MapIcon
                size={42}
                color={Colors.primary}
              />
            </ListItem>


            <ListItem
              label="여행 공유하기"
              onPress={() =>
                handlePress(
                  onShare,
                )
              }
            >
              <ShareIcon
                size={42}
                color={Colors.primary}
              />
            </ListItem>
          </View>
        )}


        {/* =================================================
         * 리스트 버튼
         * =============================================== */}

        <Pressable
          style={({ pressed }) => [
            styles.trigger,

            open &&
              styles.triggerOpen,

            pressed &&
              styles.triggerPressed,
          ]}
          onPress={() =>
            setOpen(
              (value) => !value,
            )
          }
        >
          <ListIcon
            size={30}
            color={Colors.primary}
          />
        </Pressable>
      </View>


      {/* =====================================================
       * 일행 추가 모달
       *
       * 현재 플래너 ID를 CompanionModal에 전달
       * =================================================== */}

      <CompanionModal
        visible={
          companionModalOpen
        }
        onClose={() =>
          setCompanionModalOpen(
            false,
          )
        }
        plannerId={
          plannerId
        }
      />
    </>
  );
}


function ListItem({
  label,
  onPress,
  children,
}: ListItemProps) {
  return (
    <Pressable
      style={({ pressed }) => [
        styles.item,

        pressed &&
          styles.itemPressed,
      ]}
      onPress={
        onPress
      }
    >
      <View
        style={
          styles.iconCircle
        }
      >
        {children}
      </View>

      <Text
        style={
          styles.label
        }
      >
        {label}
      </Text>
    </Pressable>
  );
}


const styles = {
  /**
   * 메뉴가 열렸을 때 화면 전체를 덮는 투명 레이어.
   */
  backdrop: {
    position:
      'absolute' as const,

    top:
      -10000,

    left:
      -10000,

    right:
      -10000,

    bottom:
      -10000,

    backgroundColor:
      'transparent',

    zIndex:
      1999,

    elevation:
      1999,
  },


  wrapper: {
    position:
      'relative' as const,

    zIndex:
      2000,

    elevation:
      2000,
  },


  trigger: {
    width:
      48,

    height:
      48,

    borderRadius:
      24,

    alignItems:
      'center' as const,

    justifyContent:
      'center' as const,

    backgroundColor:
      Colors.white,

    borderWidth:
      1,

    borderColor:
      Colors.primary,

    boxShadow:
      '0px 2px 8px rgba(0, 31, 97, 0.10)',
  },


  triggerOpen: {
    backgroundColor:
      '#F4F8FF',
  },


  triggerPressed: {
    opacity:
      0.75,
  },


  menu: {
    position:
      'absolute' as const,

    top:
      58,

    right:
      0,

    flexDirection:
      'row' as const,

    alignItems:
      'flex-start' as const,

    gap:
      18,

    backgroundColor:
      Colors.white,

    borderRadius:
      14,

    paddingVertical:
      14,

    paddingHorizontal:
      18,

    boxShadow:
      '0px 3px 14px rgba(0, 31, 97, 0.12)',

    zIndex:
      2001,

    elevation:
      2001,
  },


  item: {
    width:
      76,

    alignItems:
      'center' as const,

    gap:
      6,
  },


  itemPressed: {
    opacity:
      0.6,
  },


  iconCircle: {
    width:
      62,

    height:
      62,

    borderRadius:
      31,

    borderWidth:
      2,

    borderColor:
      Colors.primary,

    alignItems:
      'center' as const,

    justifyContent:
      'center' as const,
  },


  label: {
    fontFamily:
      FontFamily.regular,

    fontSize:
      13,

    color:
      Colors.primary,

    textAlign:
      'center' as const,

    whiteSpace:
      'nowrap' as const,
  },
};