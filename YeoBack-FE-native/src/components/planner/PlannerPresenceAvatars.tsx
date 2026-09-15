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

    const unsubscribe =
      addPlannerPresenceListener(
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
    <View style={styles.container}>
      {visibleUsers.map((user, index) => (
        <View
          key={user.userId}
          style={[
            styles.avatar,
            {
              marginLeft:
                index === 0
                  ? 0
                  : -8,

              zIndex:
                visibleUsers.length - index,
            },
          ]}
        >
          {user.profileImage ? (
            <Image
              source={{
                uri: user.profileImage,
              }}
              style={styles.image}
            />
          ) : (
            <View style={styles.fallback}>
              <Text style={styles.fallbackText}>
                {getInitial(user.nickname)}
              </Text>
            </View>
          )}
        </View>
      ))}


      {hiddenCount > 0 && (
        <View
          style={[
            styles.avatar,
            styles.moreAvatar,
            {
              marginLeft: -8,
            },
          ]}
        >
          <Text style={styles.moreText}>
            +{hiddenCount}
          </Text>
        </View>
      )}
    </View>
  );
}


function getInitial(
  nickname?: string,
) {
  if (!nickname) {
    return '?';
  }

  return nickname.trim().charAt(0);
}


const styles = {
  container: {
    flexDirection:
      'row' as const,

    alignItems:
      'center' as const,

    marginRight:
      8,
  },


  avatar: {
    width:
      32,

    height:
      32,

    borderRadius:
      16,

    backgroundColor:
      '#FFFFFF',

    borderWidth:
      2,

    borderColor:
      '#FFFFFF',

    overflow:
      'hidden' as const,

    alignItems:
      'center' as const,

    justifyContent:
      'center' as const,

    boxShadow:
      '0px 1px 4px rgba(0, 31, 97, 0.10)',
  },


  image: {
    width:
      '100%' as const,

    height:
      '100%' as const,

    borderRadius:
      16,
  },


  fallback: {
    width:
      '100%' as const,

    height:
      '100%' as const,

    alignItems:
      'center' as const,

    justifyContent:
      'center' as const,

    backgroundColor:
      '#EEF4FF',
  },


  fallbackText: {
    fontSize:
      12,

    fontWeight:
      '600' as const,

    color:
      '#003078',
  },


  moreAvatar: {
    backgroundColor:
      '#EEF4FF',

    borderColor:
      '#FFFFFF',
  },


  moreText: {
    fontSize:
      10,

    fontWeight:
      '600' as const,

    color:
      '#003078',
  },
};