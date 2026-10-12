
import { useState } from 'react';
import {
  Pressable,
  ScrollView,
  Text,
  View,
  type ViewStyle,
} from 'react-native';

type Props = {
  value: string;
  options: string[];
  onChange: (value: string) => void;
  style?: ViewStyle;
};

export function SelectPickerField({
  value,
  options,
  onChange,
  style,
}: Props) {
  const [open, setOpen] = useState(false);

  return (
    <View
      className={open ? 'relative z-[100]' : 'relative'}
      style={style}
    >
      <Pressable onPress={() => setOpen((v) => !v)}>
        <Text className="font-pretendard-semibold text-[16px] text-primary">
          {value}
        </Text>
      </Pressable>

      {open && (
        <View
          className="absolute left-0 top-[26px] z-[30] max-h-[220px] w-[160px] overflow-hidden rounded-[10px] border border-primary-muted bg-white py-[6px] shadow-lg"
          style={{
            boxShadow: '0px 6px 18px rgba(0, 31, 97, 0.18)',
          }}
        >
          <ScrollView
            className="max-h-[220px]"
            nestedScrollEnabled
            keyboardShouldPersistTaps="handled"
          >
            {options.map((option) => {
              const selected = option === value;

              return (
                <Pressable
                  key={option}
                  onPress={() => {
                    onChange(option);
                    setOpen(false);
                  }}
                  className={`h-8 justify-center px-[14px] ${
                    selected ? 'bg-[#EAF2FF]' : ''
                  }`}
                >
                  <Text
                    className={
                      selected
                        ? 'font-pretendard-semibold text-[14px] text-primary'
                        : 'font-pretendard-regular text-[14px] text-primary'
                    }
                  >
                    {option}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>
      )}
    </View>
  );
}
