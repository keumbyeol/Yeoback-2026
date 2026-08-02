import { useState } from 'react';
import { Pressable, Text, View, type ViewStyle } from 'react-native';

import { Colors, FontFamily } from '@/constants/theme';

export type GuestCounts = { adults: number; children: number };

type Props = {
  value: GuestCounts;
  onChange: (value: GuestCounts) => void;
  style?: ViewStyle;
};

const formatLabel = (v: GuestCounts) => `성인 ${v.adults}명, 어린이 ${v.children}명`;

function StepperRow({
  label,
  count,
  min,
  onChange,
}: {
  label: string;
  count: number;
  min: number;
  onChange: (next: number) => void;
}) {
  return (
    <View style={styles.stepperRow}>
      <Text style={styles.stepperLabel}>{label}</Text>
      <View style={styles.stepperControls}>
        <Pressable
          onPress={() => onChange(Math.max(min, count - 1))}
          style={[styles.stepperButton, count <= min && styles.stepperButtonDisabled]}
          disabled={count <= min}
        >
          <Text style={styles.stepperButtonText}>−</Text>
        </Pressable>
        <Text style={styles.stepperCount}>{count}</Text>
        <Pressable onPress={() => onChange(count + 1)} style={styles.stepperButton}>
          <Text style={styles.stepperButtonText}>+</Text>
        </Pressable>
      </View>
    </View>
  );
}

/** Popover field for picking adult/child guest counts with +/- steppers,
 * replacing a plain free-text "성인 2명, 어린이 0명" input. */
export function GuestPickerField({ value, onChange, style }: Props) {
  const [open, setOpen] = useState(false);

  return (
    <View style={[style, open && styles.wrapperOpen]}>
      <Pressable onPress={() => setOpen((v) => !v)}>
        <Text style={styles.valueText}>{formatLabel(value)}</Text>
      </Pressable>

      {open && (
        <View style={styles.popover}>
          <StepperRow
            label="성인"
            count={value.adults}
            min={1}
            onChange={(adults) => onChange({ ...value, adults })}
          />
          <StepperRow
            label="어린이"
            count={value.children}
            min={0}
            onChange={(children) => onChange({ ...value, children })}
          />
          <Pressable onPress={() => setOpen(false)} style={styles.doneButton}>
            <Text style={styles.doneButtonText}>완료</Text>
          </Pressable>
        </View>
      )}
    </View>
  );
}

const styles = {
  wrapperOpen: {
    zIndex: 100,
  },
  valueText: {
    fontFamily: FontFamily.semiBold,
    fontSize: 16,
    color: Colors.primary,
  },
  popover: {
    position: 'absolute' as const,
    top: 26,
    right: 0,
    width: 200,
    backgroundColor: Colors.white,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: Colors.primaryMuted,
    boxShadow: '0px 6px 18px rgba(0, 31, 97, 0.18)',
    padding: 14,
    zIndex: 30,
  },
  stepperRow: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    justifyContent: 'space-between' as const,
    marginBottom: 10,
  },
  stepperLabel: {
    fontFamily: FontFamily.regular,
    fontSize: 14,
    color: Colors.primary,
  },
  stepperControls: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    gap: 10,
  },
  stepperButton: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.primary,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
  },
  stepperButtonDisabled: {
    borderColor: Colors.primaryMuted,
    opacity: 0.5,
  },
  stepperButtonText: {
    fontFamily: FontFamily.semiBold,
    fontSize: 14,
    color: Colors.primary,
  },
  stepperCount: {
    fontFamily: FontFamily.semiBold,
    fontSize: 14,
    color: Colors.primary,
    minWidth: 18,
    textAlign: 'center' as const,
  },
  doneButton: {
    marginTop: 4,
    backgroundColor: Colors.primary,
    borderRadius: 8,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    height: 32,
  },
  doneButtonText: {
    fontFamily: FontFamily.semiBold,
    fontSize: 13,
    color: Colors.white,
  },
};
