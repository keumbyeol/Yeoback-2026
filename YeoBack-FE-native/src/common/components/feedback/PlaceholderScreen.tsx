import { Text } from 'react-native';

import { AppShell } from '@/common/components/layout/AppShell';
import { ScreenCanvas } from '@/common/components/layout/ScreenCanvas';
import { Colors, FontFamily } from '@/constants/theme';

type Props = {
  title: string;
  activeRoute?: string;
  withShell?: boolean;
};

/** Temporary placeholder used before a screen's real Figma design is implemented. */
export function PlaceholderScreen({ title, activeRoute, withShell = true }: Props) {
  const message = (
    <Text
      style={{
        flex: 1,
        textAlign: 'center',
        textAlignVertical: 'center',
        fontFamily: FontFamily.regular,
        fontSize: 28,
        color: Colors.primary,
      }}
    >
      {title}
      {'\n'}(준비중)
    </Text>
  );

  if (withShell) {
    return (
      <AppShell activeRoute={activeRoute} contentWidth={1343} contentHeight={954}>
        {message}
      </AppShell>
    );
  }

  return (
    <ScreenCanvas width={1655} height={1050}>
      {message}
    </ScreenCanvas>
  );
}
