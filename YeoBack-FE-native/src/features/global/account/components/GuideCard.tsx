import { Image, StyleSheet, Text, View, type ImageSourcePropType, type StyleProp, type ViewStyle } from 'react-native';

import { Colors, FontFamily } from '@/constants/theme';

type Props = {
  image: ImageSourcePropType;
  label: string;
  style?: StyleProp<ViewStyle>;
};

/** One of the two repeated "여행 가이드북" cards on My Page (photo + centered label). */
export function GuideCard({ image, label, style }: Props) {
  return (
    <View style={[styles.card, style]}>
      <Image source={image} style={styles.image} resizeMode="cover" />
      <View style={styles.labelWrap}>
        <Text style={styles.label}>{label}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.white,
    borderRadius: 10,
    overflow: 'hidden',
    boxShadow: '0px 4px 12px rgba(0, 31, 97, 0.12)',
  },
  image: {
    width: '100%',
    height: 121,
  },
  labelWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    fontFamily: FontFamily.semiBold,
    fontSize: 18,
    color: Colors.primary,
    textAlign: 'center',
  },
});
