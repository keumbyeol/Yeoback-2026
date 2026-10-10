import { useRouter } from 'expo-router';
import { Fragment, useState } from 'react';
import { Linking, View } from 'react-native';

import { ModalCard } from '@/common/components/modal/ModalCard';
import { ModalCloseButton } from '@/features/search/common/components/ModalCloseButton';
import { ReservationSiteRow } from '@/features/search/transport/components/ReservationSiteRow';

const abs = (left: number, top: number, width?: number, height?: number) => ({
  position: 'absolute' as const,
  left,
  top,
  ...(width !== undefined ? { width } : {}),
  ...(height !== undefined ? { height } : {}),
});

const sites = [
  { name: '아고다', logoText: 'agoda', logoColor: '#FFFFFF', logoTextColor: '#5528FF', url: 'https://www.agoda.com' },
  { name: 'NOL', logoText: 'NOL', logoColor: '#1428A0', logoTextColor: '#FFFFFF', url: 'https://nol.interpark.com' },
  { name: '익스피디아', logoText: 'EXP', logoColor: '#F2B705', logoTextColor: '#1B2A4A', url: 'https://www.expedia.co.kr' },
  { name: '호텔스닷컴', logoText: 'H', logoColor: '#D0021B', logoTextColor: '#FFFFFF', url: 'https://www.hotels.com' },
  { name: '트립닷컴', logoText: 'Trip.', logoColor: '#2B6CB0', logoTextColor: '#FFFFFF', url: 'https://www.trip.com' },
  { name: '에어비앤비', logoText: 'airbnb', logoColor: '#FFFFFF', logoTextColor: '#FF385C', url: 'https://www.airbnb.co.kr' },
];

const ROW_HEIGHT = 68;
const FIRST_TOP = 28;

export default function ReservationScreen() {
  const router = useRouter();
  const [selected, setSelected] = useState<string | null>(null);

  return (
    <ModalCard width={419} height={463} onRequestClose={() => router.back()}>
      <ModalCloseButton onPress={() => router.back()} style={abs(387, 16)} />

      {sites.map((site, i) => (
        <Fragment key={site.name}>
          <ReservationSiteRow
            name={site.name}
            logoText={site.logoText}
            logoColor={site.logoColor}
            logoTextColor={site.logoTextColor}
            selected={selected === site.name}
            onPress={() => {
              setSelected(site.name);
              Linking.openURL(site.url);
            }}
            style={abs(24, FIRST_TOP + i * ROW_HEIGHT, 371, 48)}
          />
          {i < sites.length - 1 && (
            <View
              style={[
                abs(24, FIRST_TOP + (i + 1) * ROW_HEIGHT - 10, 371, 1),
                { backgroundColor: '#E5E9EF' },
              ]}
            />
          )}
        </Fragment>
      ))}
    </ModalCard>
  );
}