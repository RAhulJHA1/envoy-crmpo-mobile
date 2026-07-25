import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Card, PrimaryButton } from '@/components/ui';
import { colors, spacing } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import { API_BASE_URL, hasModuleAccess } from '@/lib/api';

export default function ProfileScreen() {
  const { user, displayName, signOut } = useAuth();

  return (
    <SafeAreaView style={styles.safe} edges={['left', 'right']}>
      <View style={styles.content}>
        <Card>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{displayName.charAt(0).toUpperCase()}</Text>
          </View>
          <Text style={styles.name}>{displayName}</Text>
          <Text style={styles.meta}>{user?.email}</Text>
          <Text style={styles.meta}>{user?.roleName}</Text>
          {user?.department ? <Text style={styles.meta}>{user.department}</Text> : null}
        </Card>

        <Card style={{ marginTop: spacing.md }}>
          <Text style={styles.section}>Modules</Text>
          <Text style={styles.meta}>
            CRM: {hasModuleAccess(user, 'CRM') ? 'Enabled' : 'No access'}
          </Text>
          <Text style={styles.meta}>
            PO: {hasModuleAccess(user, 'PO') ? 'Enabled' : 'No access'}
          </Text>
          <Text style={[styles.meta, { marginTop: spacing.md }]}>API</Text>
          <Text style={styles.api}>{API_BASE_URL}</Text>
        </Card>

        <View style={{ marginTop: spacing.xl }}>
          <PrimaryButton title="Sign out" onPress={() => void signOut()} />
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  content: { padding: spacing.lg },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 18,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  avatarText: { color: '#fff', fontSize: 22, fontWeight: '800' },
  name: { fontSize: 20, fontWeight: '800', color: colors.text },
  meta: { marginTop: 4, color: colors.textSecondary, fontSize: 13 },
  section: { fontSize: 14, fontWeight: '700', color: colors.text, marginBottom: 6 },
  api: { marginTop: 4, fontSize: 11, color: colors.muted },
});
