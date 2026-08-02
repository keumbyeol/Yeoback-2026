import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';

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
  /** Character count shown in the bottom-right of the toolbar. */
  charCount?: number;
};

const abs = (left: number, top: number, width?: number, height?: number) => ({
  position: 'absolute' as const,
  left,
  top,
  ...(width !== undefined ? { width } : {}),
  ...(height !== undefined ? { height } : {}),
});

type Mark = 'bold' | 'italic' | 'underline' | 'strike';

const iconTools = [
  { icon: BulletListIcon, x: 397 },
  { icon: NumberedListIcon, x: 437 },
  { icon: ChecklistIcon, x: 477 },
  { icon: AlignIcon, x: 517 },
  { icon: LinkIcon, x: 557 },
  { icon: TableIcon, x: 597 },
  { icon: ImageGlyphIcon, x: 637 },
];

/** Rich-text editor toolbar shown at the top of the Planner Note screen. Mark
 * toggles are local visual state only (no rich-text engine is wired up), so
 * clicking a tool responds and highlights, but doesn't reformat the note body. */
export function NoteToolbar({ left, top, charCount = 0 }: Props) {
  const c = (x: number, y: number, w?: number, h?: number) => abs(left + x, top + y, w, h);
  const [marks, setMarks] = useState<Record<Mark, boolean>>({
    bold: false,
    italic: false,
    underline: false,
    strike: false,
  });
  const [activeTool, setActiveTool] = useState<number | null>(null);

  const toggleMark = (mark: Mark) => setMarks((prev) => ({ ...prev, [mark]: !prev[mark] }));

  return (
    <View style={[c(163, 195, 1095, 42), { pointerEvents: 'box-none' }]}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, position: 'absolute', left: 80, top: 6 }}>
        <Text style={styles.bodyLabel}>본문</Text>
        <ChevronDownIcon size={9} />
      </View>

      <View style={[c(170, 191, 1, 26), styles.divider]} />

      <Pressable onPress={() => toggleMark('bold')} style={[c(202, 190, 20, 22), marks.bold && styles.glyphActive]}>
        <Text style={[styles.glyph, { fontFamily: FontFamily.bold }]}>B</Text>
      </Pressable>
      <Pressable onPress={() => toggleMark('italic')} style={[c(242, 190, 20, 22), marks.italic && styles.glyphActive]}>
        <Text style={[styles.glyph, { fontStyle: 'italic' }]}>I</Text>
      </Pressable>
      <Pressable onPress={() => toggleMark('underline')} style={[c(282, 190, 20, 22), marks.underline && styles.glyphActive]}>
        <Text style={[styles.glyph, { textDecorationLine: 'underline' }]}>U</Text>
      </Pressable>
      <Pressable onPress={() => toggleMark('strike')} style={[c(322, 190, 20, 22), marks.strike && styles.glyphActive]}>
        <Text style={[styles.glyph, { textDecorationLine: 'line-through' }]}>S</Text>
      </Pressable>

      <View style={[c(362, 191, 1, 26), styles.divider]} />

      {iconTools.map(({ icon: Icon, x }) => (
        <Pressable
          key={x}
          onPress={() => setActiveTool((prev) => (prev === x ? null : x))}
          style={[c(x, 193, 18, 18), activeTool === x && styles.iconActive]}
        >
          <Icon size={18} />
        </Pressable>
      ))}

      <View style={[c(682, 191, 1, 26), styles.divider]} />

      <View style={c(715, 193, 18, 18)}>
        <MinusIcon size={18} />
      </View>
      <Text style={[c(745, 196, 30, 20), styles.counter]}>{charCount}</Text>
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
  glyphActive: {
    backgroundColor: '#EAF2FF',
    borderRadius: 4,
  },
  iconActive: {
    backgroundColor: '#EAF2FF',
    borderRadius: 4,
  },
  counter: {
    fontFamily: FontFamily.light,
    fontSize: 13,
    color: Colors.primaryMuted,
  },
};
