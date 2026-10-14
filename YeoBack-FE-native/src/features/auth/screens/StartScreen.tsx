
import { useRouter } from 'expo-router';
import { useWindowDimensions, Image, ScrollView, Text, View } from 'react-native';

import { AuthButton } from '@/features/auth/components/AuthButton';

export default function StartScreen() {
  const router = useRouter();
  const { width } = useWindowDimensions();

  const isMobile = width < 768;
  const isTablet = width >= 768 && width < 1024;

  const photoScale = isMobile ? 0.72 : isTablet ? 0.82 : 1;

  const photoWidth = 350 * photoScale;
  const photoHeight = 400 * photoScale;

  return (
    <View className="flex-1 bg-background">
      <ScrollView
        className="flex-1"
        contentContainerStyle={{
          flexGrow: 1,
        }}
        showsVerticalScrollIndicator={false}
      >
        <View className="w-full flex-1">
          <View className="w-full px-6 pt-6 tablet:px-10 desktop:px-[68px] desktop:pt-[45px]">
            <Image
              source={require('@/assets/images/start/app-icon.png')}
              style={{
                width: 80,
                height: 75,
              }}
              resizeMode="contain"
            />
          </View>

          <View className="mx-auto w-full max-w-[1135px] flex-1 justify-between px-6 pb-12 pt-10 tablet:px-8 desktop:pb-[130px] desktop:pt-[90px]">
            <View
              className={
                isMobile
                  ? 'w-full flex-col items-center gap-10'
                  : 'w-full flex-row items-center justify-between gap-10'
              }
            >
              <View
                className={
                  isMobile
                    ? 'w-full items-center justify-center'
                    : 'min-w-0 flex-1 items-start justify-center'
                }
              >
                <View className="flex-row items-center gap-[22px]">
                  <Text className="font-nanum text-[34px] text-text-muted">
                    yeoback
                  </Text>

                  <View className="h-px w-[115px] bg-text-muted" />
                </View>

                <Text
                  className="mt-1 font-nanum text-text"
                  style={{
                    fontSize: isMobile ? 82 : 108,
                    lineHeight: isMobile ? 100 : 125,
                  }}
                >
                  여백
                </Text>

                <Text
                  className={
                    isMobile
                      ? 'mt-0.5 text-center font-pretendard-thin text-[18px] text-text'
                      : 'mt-0.5 font-pretendard-thin text-[21px] text-text'
                  }
                >
                  여행의 빈 공간을 채우는 기록
                </Text>

                <View className="mt-[34px] flex-row items-center gap-[18px]">
                  <AuthButton
                    label="로그인"
                    variant="filled"
                    style={{
                      width: isMobile ? 135 : 155,
                      height: 43,
                    }}
                    onPress={() => router.push('/auth/login')}
                  />

                  <AuthButton
                    label="회원가입"
                    variant="outline"
                    style={{
                      width: isMobile ? 135 : 155,
                      height: 43,
                    }}
                    onPress={() => router.push('/auth/signup')}
                  />
                </View>
              </View>

              <View
                className="shrink-0 items-center justify-center"
                style={{
                  width: photoWidth,
                  height: photoHeight,
                }}
              >
                <View
                  className="items-center justify-center"
                  style={{
                    width: 350,
                    height: 400,
                    transform: [{ scale: photoScale }],
                  }}
                >
                  <View
                    style={{
                      width: 245,
                      height: 330,
                      borderRadius: 125,
                      backgroundColor: '#D5DAE0',
                      padding: 5,
                      shadowColor: '#66717D',
                      shadowOffset: {
                        width: 5,
                        height: 7,
                      },
                      shadowOpacity: 0.35,
                      shadowRadius: 9,
                      elevation: 9,
                    }}
                  >
                    <View
                      style={{
                        flex: 1,
                        borderRadius: 120,
                        backgroundColor: '#F8FAFC',
                        padding: 5,
                        borderWidth: 2,
                        borderColor: '#B8C0C9',
                      }}
                    >
                      <View
                        style={{
                          flex: 1,
                          borderRadius: 115,
                          backgroundColor: '#FFFFFF',
                          padding: 4,
                        }}
                      >
                        <View
                          style={{
                            flex: 1,
                            borderRadius: 110,
                            overflow: 'hidden',
                          }}
                        >
                          <Image
                            source={require('@/assets/images/start/photo-card.png')}
                            style={{
                              width: '100%',
                              height: '100%',
                            }}
                            resizeMode="cover"
                          />
                        </View>
                      </View>
                    </View>
                  </View>
                </View>
              </View>
            </View>

            <View className="mt-14 w-full border-t border-primary-light px-0 pt-[38px] tablet:px-4 desktop:px-6">
              <View
                className={
                  isMobile
                    ? 'w-full flex-col gap-8'
                    : 'w-full flex-row items-start justify-between gap-8'
                }
              >
                <View className="min-w-0 flex-1 flex-row items-center justify-center gap-[18px]">
                  <Image
                    source={require('@/assets/images/start/icon-pen.png')}
                    style={{
                      width: 40,
                      height: 40,
                    }}
                    resizeMode="contain"
                  />

                  <View className="shrink">
                    <Text className="font-pretendard-medium text-[19px] text-text">
                      맞춤형 여행 설계
                    </Text>

                    <Text className="mt-1 font-pretendard-extralight text-[14px] leading-5 text-text-muted">
                      타임라인·데이터·노트로 자유롭게
                    </Text>
                  </View>
                </View>

                <View className="min-w-0 flex-1 flex-row items-center justify-center gap-[18px]">
                  <Image
                    source={require('@/assets/images/start/icon-ai.png')}
                    style={{
                      width: 40,
                      height: 40,
                    }}
                    resizeMode="contain"
                  />

                  <View className="shrink">
                    <Text className="font-pretendard-medium text-[19px] text-text">
                      스마트한 예산 관리
                    </Text>

                    <Text className="mt-1 font-pretendard-extralight text-[14px] leading-5 text-text-muted">
                      여행 예산부터 동행자 정산까지
                    </Text>
                  </View>
                </View>

                <View className="min-w-0 flex-1 flex-row items-center justify-center gap-[18px]">
                  <Image
                    source={require('@/assets/images/start/icon-share.png')}
                    style={{
                      width: 40,
                      height: 40,
                    }}
                    resizeMode="contain"
                  />

                  <View className="shrink">
                    <Text className="font-pretendard-medium text-[19px] text-text">
                      여행 챌린지
                    </Text>

                    <Text className="mt-1 font-pretendard-extralight text-[14px] leading-5 text-text-muted">
                      여행의 기록을 새로운 성취로
                    </Text>
                  </View>
                </View>
              </View>
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}
