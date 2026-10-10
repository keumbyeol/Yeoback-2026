import {
  Pressable,
  Text,
  View,
} from 'react-native';

import {
  useRouter,
} from 'expo-router';

import {
  Colors,
  FontFamily,
} from '@/constants/theme';

type Props = {
  title?: string;
};

export function NoActivePlanner({
  title = '선택된 여행이 없어요',
}: Props) {
  const router =
    useRouter();

  return (
    <View
      style={
        styles.root
      }
    >
      <Text
        style={
          styles.title
        }
      >
        {title}
      </Text>

      <Text
        style={
          styles.description
        }
      >
        기존 여행을 불러오거나
        새 여행을 만들어주세요.
      </Text>

      <View
        style={
          styles.buttonRow
        }
      >
        <Pressable
          onPress={() =>
            router.push(
              '/trip-list',
            )
          }
          style={
            styles.secondaryButton
          }
        >
          <Text
            style={
              styles.secondaryButtonText
            }
          >
            여행 불러오기
          </Text>
        </Pressable>

        <Pressable
          onPress={() =>
            router.push(
              '/planner/new',
            )
          }
          style={
            styles.primaryButton
          }
        >
          <Text
            style={
              styles.primaryButtonText
            }
          >
            + 새 여행 만들기
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = {
  root: {
    flex:
      1,

    alignItems:
      'center' as const,

    justifyContent:
      'center' as const,

    padding:
      40,
  },

  title: {
    fontFamily:
      FontFamily.semiBold,

    fontSize:
      24,

    color:
      Colors.primary,
  },

  description: {
    fontFamily:
      FontFamily.regular,

    fontSize:
      15,

    color:
      Colors.textBody,

    marginTop:
      10,

    textAlign:
      'center' as const,

    lineHeight:
      24,
  },

  buttonRow: {
    flexDirection:
      'row' as const,

    gap:
      10,

    marginTop:
      24,
  },

  secondaryButton: {
    height:
      42,

    paddingHorizontal:
      18,

    borderRadius:
      8,

    borderWidth:
      1,

    borderColor:
      Colors.primary,

    alignItems:
      'center' as const,

    justifyContent:
      'center' as const,

    backgroundColor:
      Colors.white,
  },

  secondaryButtonText: {
    fontFamily:
      FontFamily.medium,

    fontSize:
      14,

    color:
      Colors.primary,
  },

  primaryButton: {
    height:
      42,

    paddingHorizontal:
      18,

    borderRadius:
      8,

    backgroundColor:
      Colors.primary,

    alignItems:
      'center' as const,

    justifyContent:
      'center' as const,
  },

  primaryButtonText: {
    fontFamily:
      FontFamily.medium,

    fontSize:
      14,

    color:
      Colors.white,
  },
};