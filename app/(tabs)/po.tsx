import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  Card,
  EmptyState,
  LoadingBlock,
  SearchField,
  SectionHeader,
  StatTile,
  StatusChip,
  statusTone,
} from '@/components/ui';
import { colors, spacing } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import { api, formatCurrency, formatDate, hasModuleAccess } from '@/lib/api';

export default function PoScreen() {
  const { user } = useAuth();
  const router = useRouter();
  const [search, setSearch] = useState('');
  const canPo = hasModuleAccess(user, 'PO');

  const dashboard = useQuery({
    queryKey: ['po-dashboard'],
    queryFn: () => api.getPurchaseOrderDashboard(),
    enabled: canPo,
  });
  const orders = useQuery({
    queryKey: ['purchase-orders', search],
    queryFn: () => api.getPurchaseOrders({ search, page: 1, pageSize: 40 }),
    enabled: canPo,
  });

  if (!canPo) {
    return (
      <SafeAreaView style={styles.safe} edges={['left', 'right']}>
        <EmptyState title="PO not available" subtitle="Your account does not have Purchase Order access." />
      </SafeAreaView>
    );
  }

  const refreshing = dashboard.isRefetching || orders.isRefetching;

  return (
    <SafeAreaView style={styles.safe} edges={['left', 'right']}>
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              void dashboard.refetch();
              void orders.refetch();
            }}
          />
        }
        keyboardShouldPersistTaps="handled"
      >
        {dashboard.isLoading ? (
          <LoadingBlock />
        ) : dashboard.data ? (
          <>
            <Text style={styles.fy}>{dashboard.data.financialYearLabel}</Text>
            <View style={styles.statsGrid}>
              <StatTile
                label="Orders"
                value={String(dashboard.data.totalOrders)}
                accent={colors.po}
                soft={colors.poSoft}
              />
              <StatTile
                label="Total value"
                value={formatCurrency(dashboard.data.totalValue)}
                accent={colors.primary}
                soft={colors.primarySoft}
              />
              <StatTile
                label="Pending approval"
                value={String(dashboard.data.pendingApproval)}
                accent="#B06000"
                soft={colors.warningSoft}
              />
              <StatTile
                label="In fulfillment"
                value={String(dashboard.data.inFulfillment)}
                accent={colors.home}
                soft={colors.homeSoft}
              />
            </View>
          </>
        ) : null}

        <SearchField
          placeholder="Search PO number or vendor…"
          value={search}
          onChangeText={setSearch}
          style={{ marginBottom: spacing.md }}
        />

        {orders.isLoading ? (
          <LoadingBlock />
        ) : (orders.data?.items.length ?? 0) === 0 ? (
          <EmptyState title="No purchase orders" subtitle="Try a different search." />
        ) : (
          <>
            <SectionHeader title={`${orders.data!.totalCount} orders`} />
            {orders.data!.items.map((po) => (
              <Card
                key={po.id}
                style={styles.listCard}
                onPress={() => router.push(`/purchase-order/${po.id}`)}
              >
                <View style={styles.rowBetween}>
                  <Text style={styles.poNumber}>{po.poNumber}</Text>
                  <StatusChip label={po.statusLabel || po.status} tone={statusTone(po.statusLabel || po.status)} />
                </View>
                <Text style={styles.vendor}>{po.vendorName}</Text>
                <View style={styles.rowBetween}>
                  <Text style={styles.value}>{formatCurrency(po.amount)}</Text>
                  <Text style={styles.muted}>{formatDate(po.orderDate || po.createdDate)}</Text>
                </View>
              </Card>
            ))}
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  content: { padding: spacing.lg, paddingBottom: 40 },
  fy: { color: colors.textSecondary, fontWeight: '600', marginBottom: spacing.md },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md, marginBottom: spacing.lg },
  listCard: { marginBottom: spacing.sm },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  poNumber: { fontSize: 15, fontWeight: '800', color: colors.text },
  vendor: { marginTop: 4, color: colors.textSecondary, fontSize: 13 },
  value: { marginTop: 10, fontSize: 14, fontWeight: '700', color: colors.text },
  muted: { marginTop: 10, color: colors.muted, fontSize: 12 },
});
