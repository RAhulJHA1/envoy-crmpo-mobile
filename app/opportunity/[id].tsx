import { useQuery } from '@tanstack/react-query';
import { useLocalSearchParams } from 'expo-router';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Card, EmptyState, LoadingBlock, StatusChip, statusTone } from '@/components/ui';
import { colors, spacing } from '@/constants/theme';
import { api, formatCurrency, formatDate } from '@/lib/api';

export default function OpportunityDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const opportunityId = Number(id);

  const query = useQuery({
    queryKey: ['opportunity', opportunityId],
    queryFn: () => api.getOpportunity(opportunityId),
    enabled: Number.isFinite(opportunityId) && opportunityId > 0,
  });

  if (query.isLoading) return <LoadingBlock />;
  if (!query.data) {
    return <EmptyState title="Lead not found" subtitle="It may have been removed or you lack access." />;
  }

  const o = query.data;

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Card>
        <View style={styles.header}>
          <Text style={styles.title}>{o.title}</Text>
          <StatusChip label={o.stage} tone={statusTone(o.stage)} />
        </View>
        <Text style={styles.company}>{o.company}</Text>
        <Row
          label="Value"
          value={o.canViewValue === false ? 'Hidden' : formatCurrency(o.value, o.currency || 'INR')}
        />
        <Row label="Probability" value={`${o.probability}%`} />
        <Row label="Contact" value={o.contactName} />
        <Row label="Customer" value={o.customerName} />
        <Row label="Owner" value={o.assignedToUserName} />
        <Row label="Source" value={o.leadSource} />
        <Row label="Expected close" value={formatDate(o.expectedCloseDate)} />
        <Row label="Created" value={formatDate(o.createdAt)} />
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
  header: { flexDirection: 'row', justifyContent: 'space-between', gap: 12, marginBottom: spacing.sm },
  title: { flex: 1, fontSize: 22, fontWeight: '800', color: colors.text },
  company: { fontSize: 15, color: colors.textSecondary, marginBottom: spacing.sm },
  row: { marginTop: spacing.md },
  label: { fontSize: 12, fontWeight: '700', color: colors.muted, marginBottom: 2 },
  value: { fontSize: 15, color: colors.text },
});
