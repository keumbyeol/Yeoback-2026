
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import {
  Pressable,
  ScrollView,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';

import { ModalCard } from '@/common/components/modal/ModalCard';
import { ModalCloseButton } from '@/features/search/common/components/ModalCloseButton';
import { RefreshIcon } from '@/common/components/icon/SharedIcons';
import { FireIcon } from '@/features/search/common/components/icons';
import type { SearchSort } from '@/api/search';

type IconComponent = (props: {
  size?: number;
  color?: string;
}) => React.ReactElement;

const REGIONS = ['전체', '서울', '부산', '인천', '강원'];

function NameSortIcon({
  size = 14,
  color = '#173C76',
}: {
  size?: number;
  color?: string;
}) {
  return (
    <Text
      className="font-pretendard-semibold"
      style={{
        fontSize: Math.max(10, size - 2),
        color,
      }}
    >
      가
    </Text>
  );
}

const SORT_OPTIONS: {
  label: string;
  caption: string;
  value: SearchSort;
  icon: IconComponent;
}[] = [
  {
    icon: RefreshIcon,
    label: '기본순',
    caption: '기본 정렬',
    value: 'default',
  },
  {
    icon: NameSortIcon,
    label: '이름순',
    caption: '가나다순',
    value: 'name',
  },
  {
    icon: FireIcon,
    label: '인기순',
    caption: '찜 많은 순',
    value: 'popular',
  },
];

function RegionChip({
  label,
  active,
  onPress,
}: {
  label: string;
  active: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      className={`h-10 min-w-[68px] items-center justify-center rounded-xl border px-3 ${
        active
          ? 'border-[#173C76] bg-[#EAF2FF]'
          : 'border-[#D8E0EC] bg-white'
      }`}
      style={({ pressed }) => ({
        opacity: pressed ? 0.7 : 1,
      })}
    >
      <Text className="font-pretendard-medium text-[13px] text-text">
        {label}
      </Text>
    </Pressable>
  );
}

function SortOptionTile({
  icon: Icon,
  label,
  caption,
  active,
  onPress,
}: {
  icon: IconComponent;
  label: string;
  caption: string;
  active: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      className={`min-h-[72px] min-w-[84px] flex-1 items-center justify-center gap-1 rounded-xl border px-2 py-2 ${
        active
          ? 'border-[#173C76] bg-[#EAF2FF]'
          : 'border-[#D8E0EC] bg-white'
      }`}
      style={({ pressed }) => ({
        opacity: pressed ? 0.7 : 1,
      })}
    >
      <View
        className={`h-[22px] w-[22px] items-center justify-center rounded-full ${
          active ? 'bg-[#173C76]' : 'bg-transparent'
        }`}
      >
        <Icon
          size={14}
          color={active ? '#FFFFFF' : '#173C76'}
        />
      </View>
      <Text className="font-pretendard-medium text-[12px] text-text">
        {label}
      </Text>
      <Text className="font-pretendard-regular text-[10px] text-text-secondary">
        {caption}
      </Text>
    </Pressable>
  );
}

export default function AccommodationFilterScreen() {
  const router = useRouter();
  const { width, height } = useWindowDimensions();
  const isMobile = width < 768;

  const modalWidth = Math.min(558, Math.max(1, width - 32));
  const modalHeight = Math.min(
    isMobile ? 650 : 540,
    Math.max(1, height - 32),
  );

  const params = useLocalSearchParams<{
    region?: string;
    imageOnly?: string;
    sort?: string;
  }>();

  const initialRegion =
    typeof params.region === 'string' && params.region.trim() !== ''
      ? params.region
      : '전체';

  const initialImageOnly = params.imageOnly === 'true';

  const initialSort: SearchSort =
    params.sort === 'name' || params.sort === 'popular'
      ? params.sort
      : 'default';

  const [selectedRegion, setSelectedRegion] = useState(initialRegion);
  const [imageOnly, setImageOnly] = useState(initialImageOnly);
  const [sort, setSort] = useState<SearchSort>(initialSort);

  const handleReset = () => {
    setSelectedRegion('전체');
    setImageOnly(false);
    setSort('default');
  };

  const handleApply = () => {
    router.replace({
      pathname: '/search/accommodation/accommodation',
      params: {
        region: selectedRegion === '전체' ? '' : selectedRegion,
        imageOnly: String(imageOnly),
        sort,
      },
    });
  };

  return (
    <ModalCard
      width={modalWidth}
      height={modalHeight}
      onRequestClose={() => router.back()}
    >
      <View className="h-full w-full">
        <ModalCloseButton
          onPress={() => router.back()}
          style={{
            position: 'absolute',
            top: 16,
            right: 16,
            zIndex: 20,
          }}
        />

        <ScrollView
          className="min-h-0 flex-1"
          contentContainerStyle={{
            paddingHorizontal: isMobile ? 20 : 32,
            paddingTop: 36,
            paddingBottom: 20,
          }}
          showsVerticalScrollIndicator={false}
        >
          <View className="mb-7 pr-7">
            <Text
              className={`font-pretendard-semibold text-text ${
                isMobile ? 'text-[18px]' : 'text-[20px]'
              }`}
            >
              숙소를 더 편하게 찾아보세요
            </Text>
            <Text className="mt-2 font-pretendard-regular text-[13px] text-text-secondary">
              원하는 지역과 조건을 선택해 보세요.
            </Text>
          </View>

          <View
            className={`gap-4 ${
              isMobile ? 'flex-col' : 'flex-row'
            }`}
          >
            <View className={isMobile ? 'gap-1' : 'w-[122px] gap-1'}>
              <Text className="font-pretendard-semibold text-[13px] text-text">
                01
              </Text>
              <Text className="font-pretendard-semibold text-[17px] text-text">
                지역
              </Text>
              <Text className="font-pretendard-regular text-[11px] leading-[16px] text-text-secondary">
                숙소를 찾을 지역을 선택하세요.
              </Text>
            </View>

            <View className="min-w-0 flex-1 flex-row flex-wrap gap-2">
              {REGIONS.map((region) => (
                <RegionChip
                  key={region}
                  label={region}
                  active={selectedRegion === region}
                  onPress={() => setSelectedRegion(region)}
                />
              ))}
            </View>
          </View>

          <View className="my-5 h-px w-full bg-[#E5E9EF]" />

          <View
            className={`gap-4 ${
              isMobile ? 'flex-col' : 'flex-row'
            }`}
          >
            <View className={isMobile ? 'gap-1' : 'w-[122px] gap-1'}>
              <Text className="font-pretendard-semibold text-[13px] text-text">
                02
              </Text>
              <Text className="font-pretendard-semibold text-[17px] text-text">
                사진
              </Text>
              <Text className="font-pretendard-regular text-[11px] leading-[16px] text-text-secondary">
                사진이 있는 숙소만 확인할 수 있어요.
              </Text>
            </View>

            <Pressable
              onPress={() => setImageOnly((current) => !current)}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: imageOnly }}
              className={`min-h-12 min-w-0 flex-1 flex-row items-center gap-3 rounded-xl border px-3 py-2 ${
                imageOnly
                  ? 'border-[#173C76] bg-[#EAF2FF]'
                  : 'border-[#D8E0EC] bg-white'
              }`}
            >
              <View
                className={`h-[18px] w-[18px] shrink-0 items-center justify-center rounded border ${
                  imageOnly
                    ? 'border-[#173C76] bg-[#173C76]'
                    : 'border-[#9FB2CC] bg-white'
                }`}
              >
                {imageOnly && (
                  <Text className="font-pretendard-semibold text-[11px] text-white">
                    ✓
                  </Text>
                )}
              </View>

              <View className="min-w-0 flex-1">
                <Text className="font-pretendard-medium text-[13px] text-text">
                  사진 있는 숙소만 보기
                </Text>
                <Text className="mt-0.5 font-pretendard-regular text-[10px] text-text-secondary">
                  이미지가 등록된 결과만 표시
                </Text>
              </View>
            </Pressable>
          </View>

          <View className="my-5 h-px w-full bg-[#E5E9EF]" />

          <View
            className={`gap-4 ${
              isMobile ? 'flex-col' : 'flex-row'
            }`}
          >
            <View className={isMobile ? 'gap-1' : 'w-[122px] gap-1'}>
              <Text className="font-pretendard-semibold text-[13px] text-text">
                03
              </Text>
              <Text className="font-pretendard-semibold text-[17px] text-text">
                정렬 기준
              </Text>
              <Text className="font-pretendard-regular text-[11px] leading-[16px] text-text-secondary">
                결과를 어떤 순서로 볼지 선택하세요.
              </Text>
            </View>

            <View className="min-w-0 flex-1 flex-row gap-2">
              {SORT_OPTIONS.map((option) => (
                <SortOptionTile
                  key={option.value}
                  icon={option.icon}
                  label={option.label}
                  caption={option.caption}
                  active={sort === option.value}
                  onPress={() => setSort(option.value)}
                />
              ))}
            </View>
          </View>
        </ScrollView>

        <View className="flex-row items-center justify-between gap-3 border-t border-[#E5E9EF] bg-white px-5 py-3">
          <Pressable
            onPress={handleReset}
            accessibilityRole="button"
            className="min-h-10 flex-row items-center gap-1.5 px-2"
          >
            <RefreshIcon size={14} color="#173C76" />
            <Text className="font-pretendard-medium text-[14px] text-text">
              초기화
            </Text>
          </Pressable>

          <Pressable
            onPress={handleApply}
            accessibilityRole="button"
            className={`min-h-10 items-center justify-center rounded-xl bg-[#173C76] px-5 ${
              isMobile ? 'min-w-[120px]' : 'min-w-[176px]'
            }`}
            style={({ pressed }) => ({
              opacity: pressed ? 0.75 : 1,
            })}
          >
            <Text className="font-pretendard-semibold text-[14px] text-white">
              적용하기
            </Text>
          </Pressable>
        </View>
      </View>
    </ModalCard>
  );
}
