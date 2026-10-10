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

import CompanionModal from '@/features/planner/creation/modals/CompanionModal';
import PlannerPresenceAvatars from '@/features/planner/collaboration/components/PlannerPresenceAvatars';

import {
  CompanionAddIcon,
  HeartIcon,
  ListIcon,
  MapIcon,
  ShareIcon,
} from './icons';


type Props = {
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


  const handleAddCompanion = () => {
    setOpen(false);

    setCompanionModalOpen(true);
  };


  return (
    <>
      {/* =====================================================
       * 접속자 프로필 + 리스트 버튼
       * =================================================== */}
      <View style={styles.topRow}>

        <PlannerPresenceAvatars
          plannerId={plannerId}
        />


        <View style={styles.wrapper}>

          {/* =================================================
           * 바깥 영역 클릭 감지
           *
           * 메뉴보다 아래 레이어에 둔다.
           * ================================================= */}
          {open && (
            <Pressable
              style={styles.backdrop}
              onPress={() =>
                setOpen(false)
              }
            />
          )}


          {/* ===============================================
           * 펼쳐지는 메뉴
           * ============================================= */}
          {open && (
            <View style={styles.menu}>

              <ListItem
                label="일행 추가"
                onPress={
                  handleAddCompanion
                }
              >
                <CompanionAddIcon
                  size={24}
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
                  size={24}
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
                  size={24}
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
                  size={24}
                  color={Colors.primary}
                />
              </ListItem>

            </View>
          )}


          {/* ===============================================
           * 기존 리스트 버튼
           * ============================================= */}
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
              size={21}
              color={Colors.primary}
            />
          </Pressable>

        </View>
      </View>


      {/* =====================================================
       * 일행 추가 모달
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
      <View style={styles.iconArea}>
        {children}
      </View>

      <Text style={styles.label}>
        {label}
      </Text>
    </Pressable>
  );
}


const styles = {

  // =========================================================
  // 바깥쪽 한 줄
  // =========================================================
  topRow: {
    flexDirection:
      'row' as const,

    alignItems:
      'center' as const,

    justifyContent:
      'flex-end' as const,
  },


  // =========================================================
  // 리스트 버튼 + 메뉴의 기준 영역
  // =========================================================
  wrapper: {
    position:
      'relative' as const,

    zIndex:
      2000,

    elevation:
      2000,
  },


  // =========================================================
  // 메뉴 바깥 클릭 감지용
  //
  // 메뉴보다 낮은 레이어에 둔다.
  // =========================================================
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
      0,

    elevation:
      0,
  },


  // =========================================================
  // 리스트 버튼
  // =========================================================
  trigger: {
    width:
      36,

    height:
      36,

    borderRadius:
      18,

    alignItems:
      'center' as const,

    justifyContent:
      'center' as const,

    backgroundColor:
      'rgba(255, 255, 255, 0.72)',

    borderWidth:
      1,

    borderColor:
      Colors.primary,

    boxShadow:
      '0px 1px 4px rgba(0, 31, 97, 0.06)',

    zIndex:
      3,

    elevation:
      3,
  },


  triggerOpen: {
    backgroundColor:
      'rgba(244, 248, 255, 0.82)',
  },


  triggerPressed: {
    opacity:
      0.7,
  },


  // =========================================================
  // 펼쳐지는 메뉴
  // =========================================================
  menu: {
    position:
      'absolute' as const,

    top:
      44,

    right:
      0,

    flexDirection:
      'row' as const,

    alignItems:
      'center' as const,

    gap:
      4,

    backgroundColor:
      'rgba(255, 255, 255, 0.82)',

    borderWidth:
      1,

    borderColor:
      'rgba(0, 47, 120, 0.18)',

    borderRadius:
      9,

    paddingVertical:
      9,

    paddingHorizontal:
      8,

    boxShadow:
      '0px 2px 6px rgba(0, 31, 97, 0.06)',

    zIndex:
      2,

    elevation:
      2,
  },


  // =========================================================
  // 메뉴 항목
  // =========================================================
  item: {
    width:
      58,

    minHeight:
      45,

    alignItems:
      'center' as const,

    justifyContent:
      'center' as const,

    gap:
      5,

    borderRadius:
      7,
  },


  itemPressed: {
    backgroundColor:
      'rgba(0, 47, 120, 0.06)',

    opacity:
      0.7,
  },


  iconArea: {
    height:
      25,

    alignItems:
      'center' as const,

    justifyContent:
      'center' as const,
  },


  label: {
    fontFamily:
      FontFamily.regular,

    fontSize:
      10,

    color:
      Colors.primary,

    textAlign:
      'center' as const,

    whiteSpace:
      'nowrap' as const,
  },
};