import { Text, View } from 'react-native';

import { Colors, FontFamily } from '@/constants/theme';

import { ChevronDownIcon } from '@/components/common/SharedIcons';
import {
  AlignIcon,
  BulletListIcon,
  ChecklistIcon,
  ImageGlyphIcon,
  LinkIcon,
  MinusIcon,
  NumberedListIcon,
  TableIcon,
} from './NoteToolbarIcons';

type Props = {
  /** Left inset of the content pane inside the full canvas. */
  left: number;
  /** Top inset of the content pane inside the full canvas. */
  top: number;
};

const abs = (left: number, top: number, width?: number, height?: number) => ({
  position: 'absolute' as const,
  left,
  top,
  ...(width !== undefined ? { width } : {}),
  ...(height !== undefined ? { height } : {}),
});

/** Rich-text editor toolbar shown at the top of the Planner Note screen. */
export function NoteToolbar({ left, top }: Props) {
  const c = (x: number, y: number, w?: number, h?: number) => abs(left + x, top + y, w, h);

  return (
    <View style={[c(163, 195, 1095, 42), { pointerEvents: 'box-none' }]}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, position: 'absolute', left: 80, top: 6 }}>
        <Text style={styles.bodyLabel}>본문</Text>
        <ChevronDownIcon size={9} />
      </View>

      <View style={[c(170, 191, 1, 26), styles.divider]} />

      <Text style={[c(202, 190, 20, 22), styles.glyph, { fontFamily: FontFamily.bold }]}>B</Text>
      <Text style={[c(242, 190, 20, 22), styles.glyph, { fontStyle: 'italic' }]}>I</Text>
      <Text style={[c(282, 190, 20, 22), styles.glyph, { textDecorationLine: 'underline' }]}>U</Text>
      <Text style={[c(322, 190, 20, 22), styles.glyph, { textDecorationLine: 'line-through' }]}>S</Text>

      <View style={[c(362, 191, 1, 26), styles.divider]} />

      <View style={c(397, 193, 18, 18)}>
        <BulletListIcon size={18} />
      </View>
      <View style={c(437, 193, 18, 18)}>
        <NumberedListIcon size={18} />
      </View>
      <View style={c(477, 193, 18, 18)}>
        <ChecklistIcon size={18} />
      </View>
      <View style={c(517, 193, 18, 18)}>
        <AlignIcon size={18} />
      </View>
      <View style={c(557, 193, 18, 18)}>
        <LinkIcon size={18} />
      </View>
      <View style={c(597, 193, 18, 18)}>
        <TableIcon size={18} />
      </View>
      <View style={c(637, 193, 18, 18)}>
        <ImageGlyphIcon size={18} />
      </View>

      <View style={[c(682, 191, 1, 26), styles.divider]} />

      <View style={c(715, 193, 18, 18)}>
        <MinusIcon size={18} />
      </View>
      <Text style={[c(745, 196, 30, 20), styles.counter]}>99</Text>
    </View>
  );
}

const styles = {
  bodyLabel: {
    fontFamily: FontFamily.regular,
    fontSize: 15,
    color: Colors.primary,
  },
  divider: {
    backgroundColor: Colors.primaryMuted,
  },
  glyph: {
    fontFamily: FontFamily.semiBold,
    fontSize: 15,
    color: Colors.primary,
    textAlign: 'center' as const,
  },
  counter: {
    fontFamily: FontFamily.light,
    fontSize: 13,
    color: Colors.primaryMuted,
  },
};
