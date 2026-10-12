
import {
  Text,
  TextInput,
  View,
  type TextInputProps,
} from 'react-native';

import type { Ref } from 'react';

import { Colors } from '@/constants/theme';

type Props = {
  label: string;
  left?: number;
  top?: number;
  width?: number;
  inputRef?: Ref<TextInput>;
  secureTextEntry?: boolean;
  placeholder?: string;
  value?: string;
  onChangeText?: (text: string) => void;
  autoCapitalize?: TextInputProps['autoCapitalize'];
  keyboardType?: TextInputProps['keyboardType'];
  returnKeyType?: TextInputProps['returnKeyType'];
  onSubmitEditing?: TextInputProps['onSubmitEditing'];
};

export function LabeledInput({
  label,
  left,
  top,
  width,
  inputRef,
  secureTextEntry,
  placeholder,
  value,
  onChangeText,
  autoCapitalize,
  keyboardType,
  returnKeyType,
  onSubmitEditing,
}: Props) {
  const isAbsolute =
    left !== undefined || top !== undefined;

  return (
    <View
      className={isAbsolute ? 'absolute' : 'w-full'}
      style={{
        ...(isAbsolute
          ? {
              left: left ?? 0,
              top: top ?? 0,
            }
          : {}),
        ...(width !== undefined
          ? { width }
          : {}),
      }}
    >
      <Text className="mb-2.5 font-pretendard text-[14px] text-text">
        {label}
      </Text>

      <TextInput
        ref={inputRef}
        className="h-[34px] w-full rounded-lg border border-[rgba(0,31,97,0.25)] bg-white/70 px-2.5 font-pretendard text-text"
        secureTextEntry={secureTextEntry}
        placeholder={placeholder}
        placeholderTextColor={Colors.placeholder}
        value={value}
        onChangeText={onChangeText}
        autoCapitalize={autoCapitalize}
        keyboardType={keyboardType}
        returnKeyType={returnKeyType}
        onSubmitEditing={onSubmitEditing}
      />
    </View>
  );
}
