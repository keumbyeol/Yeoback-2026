
import { Award, CheckCircle2, Compass } from 'lucide-react-native';
import { Text, View, useWindowDimensions } from 'react-native';

export type ChallengeSummaryData = {
  inProgressCount: number;
  completedCount: number;
  earnedBadgeCount: number;
};

type ChallengeSummaryProps = {
  summary: ChallengeSummaryData;
};

type SummaryItemProps = {
  label: string;
  value: number;
  icon: 'progress' | 'completed' | 'badge';
  compact: boolean;
};

function SummaryItem({ label, value, icon, compact }: SummaryItemProps) {
  const iconBackground =
    icon === 'progress'
      ? 'bg-background-blue'
      : icon === 'completed'
        ? 'bg-[#E7F5EF]'
        : 'bg-[#FFF4DC]';

  const iconColor =
    icon === 'progress'
      ? '#397FC2'
      : icon === 'completed'
        ? '#4A9B83'
        : '#D6A14C';

  return (
    <View
      className={`min-w-0 flex-1 rounded-card border border-border bg-white shadow-card ${
        compact ? 'gap-2.5 p-3' : 'gap-4 p-5'
      }`}
    >
      <View
        className={`items-center justify-center rounded-xl ${iconBackground} ${
          compact ? 'h-9 w-9' : 'h-11 w-11'
        }`}
      >
        {icon === 'progress' ? (
          <Compass size={compact ? 19 : 23} color={iconColor} strokeWidth={1.8} />
        ) : icon === 'completed' ? (
          <CheckCircle2 size={compact ? 19 : 23} color={iconColor} strokeWidth={1.8} />
        ) : (
          <Award size={compact ? 19 : 23} color={iconColor} strokeWidth={1.8} />
        )}
      </View>

      <View className="gap-1">
        <Text
          className={`font-pretendard-medium text-text-secondary ${
            compact ? 'text-[11px]' : 'text-[13px]'
          }`}
          numberOfLines={2}
        >
          {label}
        </Text>

        <View className="flex-row items-baseline gap-1">
          <Text
            className={`font-pretendard-bold text-text ${
              compact ? 'text-[25px]' : 'text-[30px]'
            }`}
          >
            {Math.max(0, value).toLocaleString()}
          </Text>
          <Text className="font-pretendard text-[12px] text-text-muted">
            개
          </Text>
        </View>
      </View>
    </View>
  );
}

export function ChallengeSummary({ summary }: ChallengeSummaryProps) {
  const { width } = useWindowDimensions();
  const compact = width < 768;

  return (
    <View className="w-full flex-row gap-3">
      <SummaryItem
        label="진행 중인 챌린지"
        value={summary.inProgressCount}
        icon="progress"
        compact={compact}
      />
      <SummaryItem
        label="완료한 챌린지"
        value={summary.completedCount}
        icon="completed"
        compact={compact}
      />
      <SummaryItem
        label="획득한 뱃지"
        value={summary.earnedBadgeCount}
        icon="badge"
        compact={compact}
      />
    </View>
  );
}

export default ChallengeSummary;
