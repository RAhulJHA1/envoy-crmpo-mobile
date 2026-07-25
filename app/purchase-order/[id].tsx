import { useQuery } from '@tanstack/react-query';
import { useLocalSearchParams } from 'expo-router';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import {
  Card,
  EmptyState,
  LoadingBlock,
  SectionHeader,
  StatusChip,
  statusTone,
} from '@/components/ui';
import { colors, spacing } from '@/constants/theme';
import { api, formatCurrency, formatDate } from '@/lib/api';

export default function PurchaseOrderDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const poId = Number(id);

  const query = useQuery({
    queryKey: ['purchase-order', poId],
    queryFn: () => api.getPurchaseOrder(poId),
    enabled: Number.isFinite(poId) && poId > 0,
  });

  if (query.isLoading) return <LoadingBlock />;
  if (!query.data) {
    return <EmptyState title="PO not found" subtitle="It may have been removed or you lack access." />;
  }

  const po = query.data;

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Card>
        <View style={styles.header}>
          <Text style={styles.title}>{po.poNumber}</Text>
          <StatusChip label={po.statusLabel || po.status} tone={statusTone(po.statusLabel || po.status)} />
        </View>
        <Row label="Vendor" value={po.vendorName} />
        <Row label="Amount" value={formatCurrency(po.amount)} />
        <Row label="GST" value={formatCurrency(po.gstAmount)} />
        <Row label="Order date" value={formatDate(po.orderDate || po.createdDate)} />
        <Row label="Expected delivery" value={formatDate(po.expectedDeliveryDate)} />
        <Row label="Requested by" value={po.requestedByUserName} />
        <Row label="Approved by" value={po.approvedByUserName} />
      </Card>

      <SectionHeader title={`Line items (${po.items?.length ?? 0})`} />
      {(po.items ?? []).map((item) => (
        <Card key={item.id} style={{ marginBottom: spacing.sm }}>
          <Text style={styles.itemName}>{item.itemName}</Text>
          {item.description ? <Text style={styles.muted}>{item.description}</Text> : null}
          <Text style={styles.muted}>
            Qty {item.quantity} {item.uom || ''} · {formatCurrency(item.unitPrice)} · Total{' '}
            {formatCurrency(item.totalPrice)}
          </Text>
        </Card>
      ))}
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
  content: { padding: spacing.lg, paddingBottom: 40 },
  header: { flexDirection: 'row', justifyContent: 'space-between', gap: 12, marginBottom: spacing.sm },
  title: { flex: 1, fontSize: 22, fontWeight: '800', color: colors.text },
  row: { marginTop: spacing.md },
  label: { fontSize: 12, fontWeight: '700', color: colors.muted, marginBottom: 2 },
  value: { fontSize: 15, color: colors.text },
  itemName: { fontSize: 14, fontWeight: '700', color: colors.text },
  muted: { marginTop: 4, fontSize: 12, color: colors.textSecondary },
});
