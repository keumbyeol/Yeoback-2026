import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { Colors, FontFamily } from '@/constants/theme';

import { ChevronDownIcon } from '@/common/components/icon/SharedIcons';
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
  /** Character count shown at the end of the toolbar. */
  charCount?: number;
};

type Mark = 'bold' | 'italic' | 'underline' | 'strike';

const iconTools = [BulletListIcon, NumberedListIcon, ChecklistIcon, AlignIcon, LinkIcon, TableIcon, ImageGlyphIcon];

/** Rich-text editor toolbar shown at the top of the Planner Note screen. Mark
 * toggles are local visual state only (no rich-text engine is wired up), so
 * clicking a tool responds and highlights, but doesn't reformat the note body.
 * flex 행으로 짜여져서 폭이 부족하면 자연스럽게 줄바꿈됨(flexWrap). */
export function NoteToolbar({ charCount = 0 }: Props) {
  const [marks, setMarks] = useState<Record<Mark, boolean>>({
    bold: false,
    italic: false,
    underline: false,
    strike: false,
  });
  const [activeTool, setActiveTool] = useState<number | null>(null);

  const toggleMark = (mark: Mark) => setMarks((prev) => ({ ...prev, [mark]: !prev[mark] }));

  return (
    <View style={styles.row}>
      <View style={styles.bodyLabelGroup}>
        <Text style={styles.bodyLabel}>본문</Text>
        <ChevronDownIcon size={9} />
      </View>

      <View style={styles.divider} />

      <Pressable onPress={() => toggleMark('bold')} style={[styles.glyphButton, marks.bold && styles.glyphActive]}>
        <Text style={[styles.glyph, { fontFamily: FontFamily.bold }]}>B</Text>
      </Pressable>
      <Pressable onPress={() => toggleMark('italic')} style={[styles.glyphButton, marks.italic && styles.glyphActive]}>
        <Text style={[styles.glyph, { fontStyle: 'italic' }]}>I</Text>
      </Pressable>
      <Pressable onPress={() => toggleMark('underline')} style={[styles.glyphButton, marks.underline && styles.glyphActive]}>
        <Text style={[styles.glyph, { textDecorationLine: 'underline' }]}>U</Text>
      </Pressable>
      <Pressable onPress={() => toggleMark('strike')} style={[styles.glyphButton, marks.strike && styles.glyphActive]}>
        <Text style={[styles.glyph, { textDecorationLine: 'line-through' }]}>S</Text>
      </Pressable>

      <View style={styles.divider} />

      {iconTools.map((Icon, i) => (
        <Pressable
          key={i}
          onPress={() => setActiveTool((prev) => (prev === i ? null : i))}
          style={[styles.iconButton, activeTool === i && styles.iconActive]}
        >
          <Icon size={18} />
        </Pressable>
      ))}

      <View style={styles.divider} />

      <View style={styles.iconButton}>
        <MinusIcon size={18} />
      </View>
      <Text style={styles.counter}>{charCount}</Text>
    </View>
  );
}

const styles = {
  row: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    flexWrap: 'wrap' as const,
    gap: 10,
    paddingVertical: 6,
  },
  bodyLabelGroup: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    gap: 4,
  },
  bodyLabel: {
    fontFamily: FontFamily.regular,
    fontSize: 15,
    color: Colors.primary,
  },
  divider: {
    width: 1,
    height: 26,
    backgroundColor: Colors.primaryMuted,
  },
  glyphButton: {
    width: 20,
    height: 22,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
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
  iconButton: {
    width: 18,
    height: 18,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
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
