import { useQuery } from '@tanstack/react-query';
import { useLocalSearchParams } from 'expo-router';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Card, EmptyState, LoadingBlock, StatusChip, statusTone } from '@/components/ui';
import { colors, spacing } from '@/constants/theme';
import { api, formatDate } from '@/lib/api';

export default function CustomerDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const customerId = Number(id);

  const query = useQuery({
    queryKey: ['customer', customerId],
    queryFn: () => api.getCustomer(customerId),
    enabled: Number.isFinite(customerId) && customerId > 0,
  });

  if (query.isLoading) return <LoadingBlock />;
  if (!query.data) {
    return <EmptyState title="Customer not found" subtitle="It may have been removed or you lack access." />;
  }

  const c = query.data;

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Card>
        <View style={styles.header}>
          <Text style={styles.title}>{c.name}</Text>
          <StatusChip label={c.status} tone={statusTone(c.status)} />
        </View>
        <Row label="Company" value={c.company} />
        <Row label="Email" value={c.email} />
        <Row label="Phone" value={c.phone} />
        <Row label="Industry" value={c.industry} />
        <Row label="City" value={[c.city, c.state, c.country].filter(Boolean).join(', ')} />
        <Row label="Owner" value={c.assignedToUserName} />
        <Row label="Created" value={formatDate(c.createdAt)} />
      </Card>
    </ScrollView>
  );
}

function Row({ label, value }: { label: string; value?: string | null }) {
  if (!value) return null;
  return (
    <View style={styles.row}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  content: { padding: spacing.lg },
  header: { flexDirection: 'row', justifyContent: 'space-between', gap: 12, marginBottom: spacing.md },
  title: { flex: 1, fontSize: 22, fontWeight: '800', color: colors.text },
  row: { marginTop: spacing.md },
  label: { fontSize: 12, fontWeight: '700', color: colors.muted, marginBottom: 2 },
  value: { fontSize: 15, color: colors.text },
});
