import { usePathname, useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Colors, FontFamily } from '@/constants/theme';

const TABS = [
  { label: '타임라인', path: '/planner/schedule/timeline' },
  { label: '노트', path: '/planner/schedule/note' },
  { label: '데이터', path: '/planner/schedule/data' },
] as const;

export function ScheduleSwitcher() {
  const router = useRouter();
  const pathname = usePathname();

  return (
    <View style={styles.container}>
      {TABS.map((tab) => {
        const active = pathname === tab.path;
        return (
          <Pressable
            key={tab.path}
            onPress={() => { if (!active) router.replace(tab.path); }}
            style={[styles.tab, active && styles.activeTab]}
          >
            <Text style={[styles.label, active && styles.activeLabel]}>{tab.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flexDirection: 'row', alignItems: 'center', gap: 8, alignSelf: 'flex-start', marginBottom: 12 },
  tab: { paddingHorizontal: 18, paddingVertical: 9, borderRadius: 20, backgroundColor: Colors.white, borderWidth: 1, borderColor: Colors.primary },
  activeTab: { backgroundColor: Colors.primary },
  label: { fontFamily: FontFamily.medium, fontSize: 14, color: Colors.primary },
  activeLabel: { color: Colors.white },
});
