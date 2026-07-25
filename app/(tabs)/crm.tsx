import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import {
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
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
import { colors, radii, spacing } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import { api, formatCurrency, formatDate, hasModuleAccess } from '@/lib/api';

type CrmTab = 'overview' | 'customers' | 'leads';

export default function CrmScreen() {
  const { user } = useAuth();
  const router = useRouter();
  const [tab, setTab] = useState<CrmTab>('overview');
  const [search, setSearch] = useState('');
  const canCrm = hasModuleAccess(user, 'CRM');

  const dashboard = useQuery({
    queryKey: ['crm-dashboard'],
    queryFn: () => api.getCrmDashboard(),
    enabled: canCrm,
  });
  const customers = useQuery({
    queryKey: ['customers', search],
    queryFn: () => api.getCustomers(search),
    enabled: canCrm && tab === 'customers',
  });
  const leads = useQuery({
    queryKey: ['opportunities', search],
    queryFn: () => api.getOpportunities(search),
    enabled: canCrm && tab === 'leads',
  });

  const tabs = useMemo(
    () =>
      [
        { id: 'overview' as const, label: 'Overview' },
        { id: 'customers' as const, label: 'Customers' },
        { id: 'leads' as const, label: 'Leads' },
      ] as const,
    []
  );

  if (!canCrm) {
    return (
      <SafeAreaView style={styles.safe} edges={['left', 'right']}>
        <EmptyState title="CRM not available" subtitle="Your account does not have CRM module access." />
      </SafeAreaView>
    );
  }

  const refreshing =
    dashboard.isRefetching || customers.isRefetching || leads.isRefetching;

  return (
    <SafeAreaView style={styles.safe} edges={['left', 'right']}>
      <View style={styles.tabs}>
        {tabs.map((t) => {
          const active = tab === t.id;
          return (
            <Pressable
              key={t.id}
              onPress={() => setTab(t.id)}
              style={[styles.tab, active && styles.tabActive]}
            >
              <Text style={[styles.tabText, active && styles.tabTextActive]}>{t.label}</Text>
            </Pressable>
          );
        })}
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              void dashboard.refetch();
              if (tab === 'customers') void customers.refetch();
              if (tab === 'leads') void leads.refetch();
            }}
          />
        }
        keyboardShouldPersistTaps="handled"
      >
        {tab !== 'overview' ? (
          <SearchField
            placeholder={tab === 'customers' ? 'Search customers…' : 'Search leads…'}
            value={search}
            onChangeText={setSearch}
            style={{ marginBottom: spacing.md }}
          />
        ) : null}

        {tab === 'overview' ? (
          dashboard.isLoading ? (
            <LoadingBlock />
          ) : dashboard.data ? (
            <>
              <Text style={styles.fy}>{dashboard.data.financialYearLabel}</Text>
              <View style={styles.statsGrid}>
                <StatTile
                  label="Open leads"
                  value={String(dashboard.data.kpis.openLeads)}
                  accent={colors.crm}
                  soft={colors.crmSoft}
                />
                <StatTile
                  label="Pipeline"
                  value={formatCurrency(dashboard.data.kpis.pipelineValue)}
                  accent={colors.primary}
                  soft={colors.primarySoft}
                />
                <StatTile
                  label="Won (FY)"
                  value={formatCurrency(dashboard.data.kpis.wonValueFy)}
                  accent={colors.success}
                  soft={colors.successSoft}
                />
                <StatTile
                  label="Win rate"
                  value={`${Math.round(dashboard.data.kpis.fyWinRatePercent)}%`}
                  accent="#B06000"
                  soft={colors.warningSoft}
                />
              </View>
              <Card>
                <Text style={styles.cardTitle}>This month</Text>
                <Text style={styles.muted}>
                  {dashboard.data.kpis.wonThisMonth} deals won ·{' '}
                  {formatCurrency(dashboard.data.kpis.wonValueThisMonth)}
                </Text>
              </Card>
            </>
          ) : (
            <EmptyState title="No CRM data" subtitle="Pull to refresh or check API connectivity." />
          )
        ) : null}

        {tab === 'customers' ? (
          customers.isLoading ? (
            <LoadingBlock />
          ) : (customers.data?.length ?? 0) === 0 ? (
            <EmptyState title="No customers" subtitle="Try a different search." />
          ) : (
            <>
              <SectionHeader title={`${customers.data!.length} customers`} />
              {customers.data!.map((c) => (
                <Card
                  key={c.id}
                  style={styles.listCard}
                  onPress={() => router.push(`/customer/${c.id}`)}
                >
                  <View style={styles.rowBetween}>
                    <Text style={styles.itemTitle}>{c.name}</Text>
                    <StatusChip label={c.status} tone={statusTone(c.status)} />
                  </View>
                  <Text style={styles.muted}>{c.company || c.email || '—'}</Text>
                  {c.city ? <Text style={styles.muted}>{c.city}</Text> : null}
                </Card>
              ))}
            </>
          )
        ) : null}

        {tab === 'leads' ? (
          leads.isLoading ? (
            <LoadingBlock />
          ) : (leads.data?.length ?? 0) === 0 ? (
            <EmptyState title="No leads" subtitle="Try a different search." />
          ) : (
            <>
              <SectionHeader title={`${leads.data!.length} leads`} />
              {leads.data!.map((o) => (
                <Card
                  key={o.id}
                  style={styles.listCard}
                  onPress={() => router.push(`/opportunity/${o.id}`)}
                >
                  <View style={styles.rowBetween}>
                    <Text style={styles.itemTitle} numberOfLines={1}>
                      {o.title}
                    </Text>
                    <StatusChip label={o.stage} tone={statusTone(o.stage)} />
                  </View>
                  <Text style={styles.muted}>{o.company}</Text>
                  <View style={styles.rowBetween}>
                    <Text style={styles.value}>
                      {o.canViewValue === false ? '•••' : formatCurrency(o.value, o.currency || 'INR')}
                    </Text>
                    <Text style={styles.muted}>{formatDate(o.expectedCloseDate)}</Text>
                  </View>
                </Card>
              ))}
            </>
          )
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  tabs: {
    flexDirection: 'row',
    marginHorizontal: spacing.lg,
    marginTop: spacing.sm,
    backgroundColor: colors.surface,
    borderRadius: radii.pill,
    padding: 4,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
  },
  tab: { flex: 1, paddingVertical: 10, alignItems: 'center', borderRadius: radii.pill },
  tabActive: { backgroundColor: colors.primarySoft },
  tabText: { fontSize: 13, fontWeight: '600', color: colors.textSecondary },
  tabTextActive: { color: colors.primary },
  content: { padding: spacing.lg, paddingBottom: 40 },
  fy: { color: colors.textSecondary, fontWeight: '600', marginBottom: spacing.md },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md, marginBottom: spacing.md },
  listCard: { marginBottom: spacing.sm },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  itemTitle: { flex: 1, fontSize: 15, fontWeight: '700', color: colors.text },
  cardTitle: { fontSize: 15, fontWeight: '700', color: colors.text, marginBottom: 4 },
  muted: { color: colors.textSecondary, fontSize: 13, marginTop: 2 },
  value: { marginTop: 8, fontSize: 14, fontWeight: '700', color: colors.text },
});
