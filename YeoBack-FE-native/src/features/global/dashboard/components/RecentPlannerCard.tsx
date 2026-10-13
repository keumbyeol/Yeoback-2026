
import React from 'react';
import {
  Image,
  Pressable,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import type { Planner } from '@/api/planner';
import type { PlannerMember } from '@/api/companion';

type Props = {
  planners: Planner[];
  membersByPlanner: Record<number, PlannerMember[]>;
  onPress?: (planner: Planner) => void;
  onViewAll?: () => void;
};

const MAX_VISIBLE_MEMBERS = 4;
const AVATAR_SIZE = 27;

function MemberAvatars({
  members,
}: {
  members: PlannerMember[];
}) {
  if (members.length === 0) {
    return null;
  }

  const visibleMembers = members.slice(0, MAX_VISIBLE_MEMBERS);
  const remainingCount = members.length - MAX_VISIBLE_MEMBERS;

  return (
    <View
      className="flex-row items-center"
      style={{ marginTop: 3 }}
    >
      {visibleMembers.map((member, index) => (
        <View
          key={member.memberId}
          style={{
            width: AVATAR_SIZE,
            height: AVATAR_SIZE,
            borderRadius: AVATAR_SIZE / 2,
            borderWidth: 2,
            borderColor: '#FFFFFF',
            backgroundColor: '#E8F2FC',
            alignItems: 'center',
            justifyContent: 'center',
            overflow: 'hidden',
            marginLeft: index === 0 ? 0 : -7,
            zIndex: visibleMembers.length - index,
          }}
        >
          {member.profileImage ? (
            <Image
              source={{ uri: member.profileImage }}
              style={{
                width: '100%',
                height: '100%',
              }}
              resizeMode="cover"
            />
          ) : (
            <Ionicons
              name="person"
              size={15}
              color="#6A9DD2"
            />
          )}
        </View>
      ))}

      {remainingCount > 0 && (
        <View
          style={{
            minWidth: AVATAR_SIZE,
            height: AVATAR_SIZE,
            paddingHorizontal: 5,
            borderRadius: AVATAR_SIZE / 2,
            borderWidth: 2,
            borderColor: '#FFFFFF',
            backgroundColor: '#DCE5EE',
            alignItems: 'center',
            justifyContent: 'center',
            marginLeft: -7,
          }}
        >
          <Text
            className="font-pretendard-semibold text-text"
            style={{ fontSize: 10 }}
          >
            +{remainingCount}
          </Text>
        </View>
      )}

      <Text
        className="font-pretendard-regular text-xs text-text-muted"
        style={{ marginLeft: 8 }}
      >
        {members.length}명 참여
      </Text>
    </View>
  );
}

export default function RecentPlannerCard({
  planners,
  membersByPlanner,
  onPress,
  onViewAll,
}: Props) {
  const recent = [
    ...new Map(
      planners.map((planner) => [
        planner.plannerId,
        planner,
      ]),
    ).values(),
  ]
    .sort((a, b) =>
      b.startDate.localeCompare(a.startDate),
    )
    .slice(0, 3);

  return (
    <View
      className="rounded-card border border-border-light bg-surface p-5"
      style={{ gap: 15 }}
    >
      <View className="flex-row items-center justify-between">
        <Text className="font-pretendard-semibold text-lg text-text">
          최근 플래너
        </Text>

        <Pressable
          onPress={onViewAll}
          accessibilityRole="button"
        >
          <Text className="font-pretendard-medium text-sm text-primary-dark">
            전체 보기 →
          </Text>
        </Pressable>
      </View>

      {recent.length === 0 ? (
        <Text className="py-4 font-pretendard-regular text-sm text-text-secondary">
          아직 플래너가 없어요.
        </Text>
      ) : (
        recent.map((planner) => {
          const members =
            membersByPlanner[planner.plannerId] ?? [];

          return (
            <Pressable
              key={planner.plannerId}
              onPress={() => onPress?.(planner)}
              className="flex-row items-center"
              style={{ gap: 12 }}
              accessibilityRole="button"
            >
              {planner.coverImageUrl ? (
                <Image
                  source={{
                    uri: planner.coverImageUrl,
                  }}
                  className="h-16 w-20 rounded-lg"
                  resizeMode="cover"
                />
              ) : (
                <View className="h-16 w-20 items-center justify-center rounded-lg bg-primary-lighter">
                  <Ionicons
                    name="images-outline"
                    size={24}
                    color="#6A9DD2"
                  />
                </View>
              )}

              <View
                className="flex-1"
                style={{ gap: 4 }}
              >
                <Text
                  className="font-pretendard-semibold text-sm text-text"
                  numberOfLines={1}
                >
                  {planner.title}
                </Text>

                <Text className="font-pretendard-regular text-xs text-text-secondary">
                  {planner.startDate} ~ {planner.endDate}
                </Text>

                {planner.region ? (
                  <Text className="font-pretendard-regular text-xs text-text-muted">
                    {planner.region}
                  </Text>
                ) : null}

                <MemberAvatars members={members} />
              </View>

              <Ionicons
                name="chevron-forward"
                size={17}
                color="#8A9AAB"
              />
            </Pressable>
          );
        })
      )}

      <Text className="font-pretendard-regular text-xs text-text-muted">
        여행 시작일이 늦은 순서로 표시해요.
      </Text>
    </View>
  );
}
