import { StyleSheet, Text, TextInput, View } from 'react-native';

import { Colors, FontFamily } from '@/constants/theme';

type Props = {
  label: string;
  left: number;
  top: number;
  width: number;
  secureTextEntry?: boolean;
  placeholder?: string;
};

/** Label-above-input pair repeated across the "프로필 설정" form fields. */
export function LabeledInput({ label, left, top, width, secureTextEntry, placeholder }: Props) {
  return (
    <View style={{ position: 'absolute', left, top, width }}>
      <Text style={styles.label}>{label}</Text>
      <TextInput style={styles.input} secureTextEntry={secureTextEntry} placeholder={placeholder} />
    </View>
  );
}

const styles = StyleSheet.create({
  label: {
    marginBottom: 10,
    fontFamily: FontFamily.regular,
    fontSize: 14,
    color: Colors.textBody,
  },
  input: {
    height: 34,
    borderWidth: 1,
    borderColor: 'rgba(0, 31, 97, 0.25)',
    borderRadius: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.7)',
    paddingHorizontal: 10,
  },
});
