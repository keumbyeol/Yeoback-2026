import { Text } from 'react-native';

import { Header } from '@/components/common/Header';
import { ScreenCanvas } from '@/components/common/ScreenCanvas';
import { Sidebar } from '@/components/common/Sidebar';
import { Colors, FontFamily } from '@/constants/theme';

type Props = {
  title: string;
  activeRoute?: string;
  withShell?: boolean;
};

/** Temporary placeholder used before a screen's real Figma design is implemented. */
export function PlaceholderScreen({ title, activeRoute, withShell = true }: Props) {
  return (
    <ScreenCanvas width={1655} height={1050}>
      {withShell && (
        <>
          <Header frameWidth={1655} />
          <Sidebar activeRoute={activeRoute} />
        </>
      )}
      <Text
        style={{
          position: 'absolute',
          left: withShell ? 313 : 0,
          top: 96,
          width: withShell ? 1655 - 313 : 1655,
          height: 954,
          textAlign: 'center',
          textAlignVertical: 'center',
          fontFamily: FontFamily.regular,
          fontSize: 28,
          color: Colors.primary,
        }}
      >
        {title}{'\n'}(준비중)
      </Text>
    </ScreenCanvas>
  );
}
