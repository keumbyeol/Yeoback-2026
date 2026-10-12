
import { useRouter } from 'expo-router';
import { useState } from 'react';
import {
  Alert,
  Linking,
  ScrollView,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';

import { ModalCard } from '@/common/components/modal/ModalCard';
import { ModalCloseButton } from '@/features/search/common/components/ModalCloseButton';
import { ReservationSiteRow } from '@/features/search/transport/components/ReservationSiteRow';

const sites = [
  {
    name: '아고다',
    logoText: 'agoda',
    logoColor: '#FFFFFF',
    logoTextColor: '#5528FF',
    url: 'https://www.agoda.com',
  },
  {
    name: 'NOL',
    logoText: 'NOL',
    logoColor: '#1428A0',
    logoTextColor: '#FFFFFF',
    url: 'https://nol.interpark.com',
  },
  {
    name: '익스피디아',
    logoText: 'EXP',
    logoColor: '#F2B705',
    logoTextColor: '#1B2A4A',
    url: 'https://www.expedia.co.kr',
  },
  {
    name: '호텔스닷컴',
    logoText: 'H',
    logoColor: '#D0021B',
    logoTextColor: '#FFFFFF',
    url: 'https://www.hotels.com',
  },
  {
    name: '트립닷컴',
    logoText: 'Trip.',
    logoColor: '#2B6CB0',
    logoTextColor: '#FFFFFF',
    url: 'https://www.trip.com',
  },
  {
    name: '에어비앤비',
    logoText: 'airbnb',
    logoColor: '#FFFFFF',
    logoTextColor: '#FF385C',
    url: 'https://www.airbnb.co.kr',
  },
];

export default function ReservationScreen() {
  const router = useRouter();
  const { width, height } = useWindowDimensions();
  const isMobile = width < 768;

  const modalWidth = Math.min(419, Math.max(1, width - 32));
  const modalHeight = Math.min(490, Math.max(1, height - 32));

  const [selected, setSelected] = useState<string | null>(null);

  const handleSitePress = async (name: string, url: string) => {
    setSelected(name);

    try {
      await Linking.openURL(url);
    } catch (error) {
      console.error('예약 사이트 이동 실패:', error);
      Alert.alert(
        '사이트 연결 실패',
        '예약 사이트를 열 수 없어요. 잠시 후 다시 시도해 주세요.',
      );
    }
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
            top: 14,
            right: 14,
            zIndex: 20,
          }}
        />

        <View
          className={`border-b border-[#E5E9EF] ${
            isMobile ? 'px-5 pb-4 pt-6' : 'px-6 pb-4 pt-6'
          }`}
        >
          <Text className="pr-8 font-pretendard-semibold text-[18px] text-text">
            숙소 예약 사이트
          </Text>
          <Text className="mt-1.5 font-pretendard-regular text-[12px] text-text-secondary">
            원하는 사이트를 선택하면 해당 사이트로 이동해요.
          </Text>
        </View>

        <ScrollView
          className="min-h-0 flex-1"
          contentContainerStyle={{
            paddingHorizontal: isMobile ? 16 : 24,
            paddingVertical: 12,
          }}
          showsVerticalScrollIndicator={false}
        >
          {sites.map((site, index) => (
            <View key={site.name}>
              <ReservationSiteRow
                name={site.name}
                logoText={site.logoText}
                logoColor={site.logoColor}
                logoTextColor={site.logoTextColor}
                selected={selected === site.name}
                onPress={() => {
                  void handleSitePress(site.name, site.url);
                }}
                style={{
                  width: '100%',
                  height: 48,
                }}
              />

              {index < sites.length - 1 && (
                <View className="my-2.5 h-px w-full bg-[#E5E9EF]" />
              )}
            </View>
          ))}
        </ScrollView>
      </View>
    </ModalCard>
  );
}
