import { Pressable, Text } from 'react-native';

type AddScheduleButtonProps = {
  onAddSchedule: () => void;
  onSearchPlace: () => void;
};

/** 타임라인 일정 추가 버튼. 기존 버튼의 디자인과 동작을 그대로 유지합니다. */
export function AddScheduleButton({ onAddSchedule, onSearchPlace }: AddScheduleButtonProps) {
  return (
    <>
      <Pressable
        className="h-[33px] items-center justify-center rounded-2xl border border-[#8A9AAB] px-[18px] active:bg-[#EAF2FF]"
        onPress={onAddSchedule}
      >
        <Text className="font-pretendard-light text-[13px] text-text">+ 일정 추가</Text>
      </Pressable>
      <Pressable
        className="h-[33px] items-center justify-center rounded-2xl border border-[#8A9AAB] px-[18px] active:bg-[#EAF2FF]"
        onPress={onSearchPlace}
      >
        <Text className="font-pretendard-light text-[13px] text-text">+ 장소 검색해서 추가</Text>
      </Pressable>
    </>
  );
}
