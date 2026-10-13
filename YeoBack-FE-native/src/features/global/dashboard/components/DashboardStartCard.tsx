
import React from 'react';
import { View, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

type IconName = React.ComponentProps<typeof Ionicons>['name'];

type DashboardStatCardProps = {
  title: string;
  value: string | number;
  description?: string;
  icon: IconName;
};

export default function DashboardStatCard({
  title,
  value,
  description,
  icon,
}: DashboardStatCardProps) {
  return (
    <View
      className="flex-1 flex-row items-center rounded-card border border-border-light bg-surface p-4"
      style={{
        minHeight: 110,
        gap: 14,
      }}
    >
      <View className="h-14 w-14 items-center justify-center rounded-card bg-primary-lighter">
        <Ionicons name={icon} size={27} color="#397FC2" />
      </View>

      <View className="min-w-0 flex-1">
        <Text
          className="font-pretendard-medium text-text-secondary"
          style={{ fontSize: 13 }}
          numberOfLines={1}
        >
          {title}
        </Text>

        <Text
          className="mt-1 font-pretendard-bold text-text"
          style={{ fontSize: 23 }}
          numberOfLines={1}
          adjustsFontSizeToFit
        >
          {value}
        </Text>

        {description ? (
          <Text
            className="mt-1 font-pretendard-regular text-text-muted"
            style={{ fontSize: 11 }}
            numberOfLines={1}
          >
            {description}
          </Text>
        ) : null}
      </View>
    </View>
  );
}
