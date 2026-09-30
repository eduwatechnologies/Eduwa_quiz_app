import { Feather } from '@expo/vector-icons';
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { useAdBanner } from '@/lib/api/hooks';
import { useColors } from '@/hooks/useColors';

export function AdBanner({ placement = 'home' }: { placement?: string }) {
  const colors = useColors();
  const { data: ad, isError } = useAdBanner(placement);

  if (isError) return null;
  if (ad?.skip) return null;

  const title = ad?.title ?? 'Sponsored';
  const subtitle = ad?.subtitle ?? 'Relevant study resources may appear here';
  const cta = ad?.cta ?? 'Learn more';
  const url = ad?.url;

  return (
    <Pressable
      onPress={() => {
        if (url) void Linking.openURL(url);
      }}
      disabled={!url}
      style={({ pressed }) => [
        styles.container,
        { backgroundColor: colors.muted, borderColor: colors.border, opacity: pressed && url ? 0.85 : 1 },
      ]}
      accessibilityRole="link"
    >
      <View style={[styles.icon, { backgroundColor: colors.card }]}>
        <Feather name="minus" size={15} color={colors.mutedForeground} />
      </View>
      <View style={styles.copy}>
        <Text style={[styles.title, { color: colors.mutedForeground }]}>{title}</Text>
        <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>{subtitle}</Text>
      </View>
      {url ? <Text style={[styles.cta, { color: colors.mutedForeground }]}>{cta}</Text> : <Text style={[styles.adLabel, { color: colors.mutedForeground }]}>AD</Text>}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: { minHeight: 58, borderRadius: 16, borderWidth: 1, borderStyle: 'dashed', paddingHorizontal: 11, flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 25 },
  icon: { width: 32, height: 32, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  copy: { flex: 1 },
  title: { fontFamily: 'Inter_600SemiBold', fontSize: 10 },
  subtitle: { fontFamily: 'Inter_400Regular', fontSize: 9, marginTop: 3 },
  cta: { fontFamily: 'Inter_700Bold', fontSize: 9 },
  adLabel: { fontFamily: 'Inter_700Bold', fontSize: 9, letterSpacing: 0.8 },
});
