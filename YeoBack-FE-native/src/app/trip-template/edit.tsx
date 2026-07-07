import { useRouter } from 'expo-router';
import { Pressable, Text } from 'react-native';

import { ModalCard } from '@/components/common/ModalCard';
import { Colors, FontFamily } from '@/constants/theme';

const abs = (left: number, top: number, width?: number, height?: number) => ({
  position: 'absolute' as const,
  left,
  top,
  ...(width !== undefined ? { width } : {}),
  ...(height !== undefined ? { height } : {}),
});

export default function TripTemplateEditScreen() {
  const router = useRouter();

  return (
    <ModalCard width={479} height={203} onRequestClose={() => router.back()}>
      <Text style={[abs(0, 58, 479, 26), styles.message]}>해당 도안을 수정하시겠습니까?</Text>

      <Pressable style={[abs(139, 128, 95, 34), styles.confirmButton]} onPress={() => router.back()}>
        <Text style={styles.confirmLabel}>확인</Text>
      </Pressable>
      <Pressable style={[abs(244, 128, 95, 34), styles.cancelButton]} onPress={() => router.back()}>
        <Text style={styles.cancelLabel}>취소</Text>
      </Pressable>
    </ModalCard>
  );
}

const styles = {
  message: {
    fontFamily: FontFamily.semiBold,
    fontSize: 19,
    color: Colors.primary,
    textAlign: 'center' as const,
  },
  confirmButton: {
    backgroundColor: '#D2E4FF',
    borderWidth: 1,
    borderColor: '#6699E0',
    borderRadius: 8,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
  },
  confirmLabel: {
    fontFamily: FontFamily.semiBold,
    fontSize: 15,
    color: Colors.primary,
  },
  cancelButton: {
    backgroundColor: Colors.white,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 8,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
  },
  cancelLabel: {
    fontFamily: FontFamily.medium,
    fontSize: 15,
    color: Colors.primary,
  },
};
