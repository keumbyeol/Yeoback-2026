import { useRouter } from 'expo-router';
import { Fragment } from 'react';
import { View } from 'react-native';

import { ModalCard } from '@/components/common/ModalCard';
import { ModalCloseButton } from '@/components/search/ModalCloseButton';
import { ReservationSiteRow } from '@/components/search/ReservationSiteRow';

const abs = (left: number, top: number, width?: number, height?: number) => ({
  position: 'absolute' as const,
  left,
  top,
  ...(width !== undefined ? { width } : {}),
  ...(height !== undefined ? { height } : {}),
});

const sites = [
  { name: '아고다', logoText: 'agoda', logoColor: '#FFFFFF', logoTextColor: '#5528FF' },
  { name: 'NOL', logoText: 'NOL', logoColor: '#1428A0', logoTextColor: '#FFFFFF' },
  { name: '익스피디아', logoText: 'EXP', logoColor: '#F2B705', logoTextColor: '#1B2A4A' },
  { name: '호텔스닷컴', logoText: 'H', logoColor: '#D0021B', logoTextColor: '#FFFFFF' },
  { name: '트립닷컴', logoText: 'Trip.', logoColor: '#2B6CB0', logoTextColor: '#FFFFFF' },
  { name: '에어비앤비', logoText: 'airbnb', logoColor: '#FFFFFF', logoTextColor: '#FF385C' },
];

const ROW_HEIGHT = 68;
const FIRST_TOP = 28;

export default function ReservationScreen() {
  const router = useRouter();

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
