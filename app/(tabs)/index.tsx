import FontAwesome from '@expo/vector-icons/FontAwesome';
import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  Card,
  LoadingBlock,
  ModuleTile,
  SectionHeader,
  StatTile,
  StatusChip,
  statusTone,
} from '@/components/ui';
import { colors, spacing } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import { api, formatCurrency, hasModuleAccess } from '@/lib/api';

export default function HomeScreen() {
  const { user, displayName } = useAuth();
  const router = useRouter();
  const canCrm = hasModuleAccess(user, 'CRM');
  const canPo = hasModuleAccess(user, 'PO');

  const stats = useQuery({
    queryKey: ['dashboard-stats'],
    queryFn: () => api.getDashboardStats(),
  });
  const tasks = useQuery({
    queryKey: ['upcoming-tasks'],
    queryFn: () => api.getUpcomingTasks(),
  });

  const refreshing = stats.isRefetching || tasks.isRefetching;
  const onRefresh = () => {
    void stats.refetch();
    void tasks.refetch();
  };

  return (
    <SafeAreaView style={styles.safe} edges={['left', 'right']}>
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        <View style={styles.greeting}>
          <Text style={styles.hello}>Hello, {displayName.split(' ')[0]}</Text>
          <Text style={styles.role}>{user?.jobTitle || user?.roleName || 'Team member'}</Text>
        </View>

        <SectionHeader title="Apps" />
        <View style={styles.modules}>
          {canCrm ? (
            <ModuleTile
              title="CRM"
              subtitle="Customers, pipeline & activities"
              color={colors.crm}
              soft={colors.crmSoft}
              icon={<FontAwesome name="building" size={18} color="#fff" />}
              onPress={() => router.push('/(tabs)/crm')}
            />
          ) : null}
          {canPo ? (
            <ModuleTile
              title="Purchase"
              subtitle="Orders, approvals & vendors"
              color={colors.po}
              soft={colors.poSoft}
              icon={<FontAwesome name="shopping-cart" size={18} color="#fff" />}
              onPress={() => router.push('/(tabs)/po')}
            />
          ) : null}
        </View>

        <SectionHeader title="At a glance" />
        {stats.isLoading ? (
          <LoadingBlock />
        ) : stats.data ? (
          <View style={styles.statsGrid}>
            <StatTile
              label="Pipeline"
              value={formatCurrency(stats.data.pipelineValue)}
              accent={colors.crm}
              soft={colors.crmSoft}
            />
            <StatTile
              label="Customers"
              value={String(stats.data.activeCustomers)}
              accent={colors.primary}
              soft={colors.primarySoft}
            />
            <StatTile
              label="Open POs"
              value={String(stats.data.openPurchaseOrders)}
              accent={colors.po}
              soft={colors.poSoft}
            />
            <StatTile
              label="Approvals"
              value={String(stats.data.pendingApprovals)}
              accent="#B06000"
              soft={colors.warningSoft}
            />
          </View>
        ) : (
          <Card>
            <Text style={styles.muted}>Could not load dashboard stats.</Text>
          </Card>
        )}

        <SectionHeader title="Upcoming" actionLabel="Refresh" onAction={onRefresh} />
        {tasks.isLoading ? (
          <LoadingBlock />
        ) : (tasks.data?.length ?? 0) === 0 ? (
          <Card>
            <Text style={styles.muted}>No upcoming tasks right now.</Text>
          </Card>
        ) : (
          tasks.data!.slice(0, 5).map((task) => (
            <Card key={task.id} style={styles.taskCard}>
              <View style={styles.taskRow}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.taskTitle}>{task.task}</Text>
                  <Text style={styles.muted}>{task.due}</Text>
                </View>
                <StatusChip label={task.priority} tone={statusTone(task.priority)} />
              </View>
            </Card>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  content: { padding: spacing.lg, paddingBottom: 40 },
  greeting: { marginBottom: spacing.lg },
  hello: { fontSize: 26, fontWeight: '800', color: colors.text, letterSpacing: -0.4 },
  role: { marginTop: 4, color: colors.textSecondary, fontSize: 14 },
  modules: { flexDirection: 'row', gap: spacing.md, marginBottom: spacing.lg },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md, marginBottom: spacing.md },
  taskCard: { marginBottom: spacing.sm },
  taskRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  taskTitle: { fontSize: 14, fontWeight: '700', color: colors.text, marginBottom: 4 },
  muted: { color: colors.textSecondary, fontSize: 13 },
});
