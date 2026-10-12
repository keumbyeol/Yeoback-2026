
import { useEffect, useState } from 'react';
import {
  Image,
  Text,
  View,
} from 'react-native';

import {
  addPlannerPresenceListener,
  type PlannerPresenceUser,
} from '@/services/websocket';

type Props = {
  plannerId: number;
};

export default function PlannerPresenceAvatars({
  plannerId,
}: Props) {
  const [users, setUsers] = useState<PlannerPresenceUser[]>([]);

  useEffect(() => {
    if (!plannerId) {
      setUsers([]);
      return;
    }

    console.log(
      '[PlannerPresenceAvatars] listener 등록:',
      plannerId,
    );

    const unsubscribe = addPlannerPresenceListener(
      plannerId,
      (onlineUsers) => {
        console.log(
          '[PlannerPresenceAvatars] 접속자 변경:',
          plannerId,
          onlineUsers,
        );

        setUsers(onlineUsers);
      },
    );

    return () => {
      console.log(
        '[PlannerPresenceAvatars] listener 해제:',
        plannerId,
      );

      unsubscribe();
    };
  }, [plannerId]);

  if (users.length === 0) {
    return null;
  }

  const visibleUsers = users.slice(0, 4);
  const hiddenCount = users.length - visibleUsers.length;

  return (
    <View className="mr-2 flex-row items-center">
      {visibleUsers.map((user, index) => (
        <View
          key={user.userId}
          className="h-8 w-8 items-center justify-center overflow-hidden rounded-full border-2 border-white bg-white"
          style={{
            marginLeft: index === 0 ? 0 : -8,
            zIndex: visibleUsers.length - index,
            boxShadow: '0px 1px 4px rgba(0, 31, 97, 0.10)',
          }}
        >
          {user.profileImage ? (
            <Image
              source={{
                uri: user.profileImage,
              }}
              className="h-full w-full rounded-full"
            />
          ) : (
            <View className="h-full w-full items-center justify-center bg-[#EEF4FF]">
              <Text className="text-[12px] font-semibold text-[#003078]">
                {getInitial(user.nickname)}
              </Text>
            </View>
          )}
        </View>
      ))}

      {hiddenCount > 0 && (
        <View
          className="h-8 w-8 items-center justify-center overflow-hidden rounded-full border-2 border-white bg-[#EEF4FF]"
          style={{
            marginLeft: -8,
            boxShadow: '0px 1px 4px rgba(0, 31, 97, 0.10)',
          }}
        >
          <Text className="text-[10px] font-semibold text-[#003078]">
            +{hiddenCount}
          </Text>
        </View>
      )}
    </View>
  );
}

function getInitial(nickname?: string) {
  if (!nickname) {
    return '?';
  }

  return nickname.trim().charAt(0);
}
