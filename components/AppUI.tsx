import { Feather } from '@expo/vector-icons';
import React from 'react';
import {
  ActivityIndicator,
  Platform,
  Pressable,
  ScrollView,
  StyleProp,
  StyleSheet,
  Text,
  TextStyle,
  View,
  ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useColors } from '@/hooks/useColors';

/**
 * Icon names come from the API as plain strings, so callers cannot be
 * type-checked against the icon font union. They are narrowed here, at the
 * single point where the value is handed to the icon font.
 */
export type FeatherIconName = React.ComponentProps<typeof Feather>['name'];

export function Screen({
  children,
  scroll = false,
  style,
}: {
  children: React.ReactNode;
  scroll?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const insets = useSafeAreaInsets();
  const colors = useColors();
  const top = Platform.OS === 'web' ? Math.max(insets.top, 67) : insets.top;
  const bottom = Platform.OS === 'web' ? 34 : insets.bottom;
  const contentStyle = [styles.screen, { backgroundColor: colors.background, paddingTop: top + 10, paddingBottom: bottom + 92 }, style];
  if (scroll) {
    return <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={contentStyle}>{children}</ScrollView>;
  }
  return <View style={contentStyle}>{children}</View>;
}

export function IconBadge({
  icon,
  color,
  size = 44,
}: {
  icon: FeatherIconName | string;
  color: string;
  size?: number;
}) {
  return (
    <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: `${color}18`, alignItems: 'center', justifyContent: 'center' }}>
      <Feather name={icon as FeatherIconName} size={size * 0.48} color={color} />
    </View>
  );
}

export function Header({
  title,
  subtitle,
  onBack,
  right,
}: {
  title: string;
  subtitle?: string;
  onBack?: () => void;
  right?: React.ReactNode;
}) {
  const colors = useColors();
  return (
    <View style={styles.header}>
      {onBack ? (
        <Pressable onPress={onBack} hitSlop={12} style={styles.backButton}>
          <Feather name="arrow-left" size={21} color={colors.foreground} />
        </Pressable>
      ) : null}
      <View style={{ flex: 1 }}>
        <Text style={[styles.headerTitle, { color: colors.foreground }]}>{title}</Text>
        {subtitle ? <Text style={[styles.headerSubtitle, { color: colors.mutedForeground }]}>{subtitle}</Text> : null}
      </View>
      {right}
    </View>
  );
}

export function SectionTitle({ title, action, onAction }: { title: string; action?: string; onAction?: () => void }) {
  const colors = useColors();
  return (
    <View style={styles.sectionTitleRow}>
      <Text style={[styles.sectionTitle, { color: colors.foreground }]}>{title}</Text>
      {action ? <Pressable onPress={onAction}><Text style={[styles.sectionAction, { color: colors.primary }]}>{action}</Text></Pressable> : null}
    </View>
  );
}

export function ProgressBar({ progress, color }: { progress: number; color?: string }) {
  const colors = useColors();
  return (
    <View style={[styles.progressTrack, { backgroundColor: colors.secondary }]}>
      <View style={[styles.progressFill, { backgroundColor: color ?? colors.primary, width: `${Math.min(progress, 1) * 100}%` }]} />
    </View>
  );
}

export function PrimaryButton({
  title,
  onPress,
  icon,
  disabled = false,
  loading = false,
  style,
}: {
  title: string;
  onPress: () => void;
  icon?: React.ComponentProps<typeof Feather>['name'];
  disabled?: boolean;
  loading?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const colors = useColors();
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      style={({ pressed }) => [styles.primaryButton, { backgroundColor: disabled ? colors.border : colors.primary, opacity: pressed ? 0.86 : 1 }, style]}
    >
      {loading ? <ActivityIndicator color={colors.primaryForeground} /> : null}
      {!loading ? <Text style={[styles.primaryButtonText, { color: colors.primaryForeground }]}>{title}</Text> : null}
      {!loading && icon ? <Feather name={icon} size={18} color={colors.primaryForeground} /> : null}
    </Pressable>
  );
}

export function SmallPill({ label, color, textColor }: { label: string; color: string; textColor?: string }) {
  return <View style={[styles.smallPill, { backgroundColor: color }]}><Text style={[styles.smallPillText, { color: textColor ?? '#FFFFFF' }]}>{label}</Text></View>;
}

export function StatItem({ value, label, color }: { value: string; label: string; color: string }) {
  const colors = useColors();
  return (
    <View style={styles.statItem}>
      <Text style={[styles.statValue, { color }]}>{value}</Text>
      <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>{label}</Text>
    </View>
  );
}

export const textStyles: Record<string, TextStyle> = {
  body: { fontSize: 14, lineHeight: 21 },
  caption: { fontSize: 11, lineHeight: 16 },
};

const styles = StyleSheet.create({
  screen: { flexGrow: 1, paddingHorizontal: 20 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 48, marginBottom: 16 },
  backButton: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center', backgroundColor: '#FFFFFF' },
  headerTitle: { fontFamily: 'Inter_700Bold', fontSize: 22 },
  headerSubtitle: { fontFamily: 'Inter_400Regular', fontSize: 12, marginTop: 3 },
  sectionTitleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 },
  sectionTitle: { fontFamily: 'Inter_700Bold', fontSize: 16 },
  sectionAction: { fontFamily: 'Inter_600SemiBold', fontSize: 12 },
  progressTrack: { height: 7, borderRadius: 4, overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: 4 },
  primaryButton: { minHeight: 52, borderRadius: 17, paddingHorizontal: 20, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 9 },
  primaryButtonText: { fontFamily: 'Inter_700Bold', fontSize: 14 },
  smallPill: { borderRadius: 10, paddingHorizontal: 9, paddingVertical: 5, alignSelf: 'flex-start' },
  smallPillText: { fontFamily: 'Inter_700Bold', fontSize: 10 },
  statItem: { flex: 1, alignItems: 'center', gap: 3 },
  statValue: { fontFamily: 'Inter_700Bold', fontSize: 17 },
  statLabel: { fontFamily: 'Inter_400Regular', fontSize: 10 },
});