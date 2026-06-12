import { View, Text, StyleSheet, TouchableOpacity, Alert, ScrollView } from 'react-native';
import { router } from 'expo-router';
import * as SecureStore from 'expo-secure-store';
import { COLORS, FREE_PAGE_LIMIT } from '../../../src/constants';
import { useStore } from '../../../src/lib/store';

export default function Profile() {
  const { user, reset } = useStore();

  const handleLogout = async () => {
    Alert.alert('Çıkış yap', 'Emin misin?', [
      { text: 'Vazgeç', style: 'cancel' },
      {
        text: 'Çıkış yap', style: 'destructive',
        onPress: async () => {
          await SecureStore.deleteItemAsync('token');
          reset();
          router.replace('/onboarding');
        },
      },
    ]);
  };

  const pagesUsed = user?.totalPages ?? 0;
  const pagesLeft = Math.max(0, FREE_PAGE_LIMIT - pagesUsed);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Profil</Text>

      {/* User card */}
      <View style={styles.userCard}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{user?.name?.[0]?.toUpperCase() ?? '?'}</Text>
        </View>
        <View>
          <Text style={styles.userName}>{user?.name}</Text>
          <Text style={styles.userEmail}>{user?.email}</Text>
        </View>
        {user?.isPro && (
          <View style={styles.proBadge}>
            <Text style={styles.proBadgeText}>PRO</Text>
          </View>
        )}
      </View>

      {/* Subscription status */}
      {!user?.isPro && (
        <View style={styles.subCard}>
          <Text style={styles.subTitle}>Ücretsiz Plan</Text>
          <Text style={styles.subDetail}>
            {pagesLeft > 0
              ? `${pagesLeft} sayfan daha kaldı (${pagesUsed}/${FREE_PAGE_LIMIT})`
              : 'Ücretsiz sayfaların bitti'}
          </Text>
          <View style={styles.progressBar}>
            <View style={[styles.progressFill, { width: `${(pagesUsed / FREE_PAGE_LIMIT) * 100}%` }]} />
          </View>
          <TouchableOpacity style={styles.upgradeBtn} onPress={() => router.push('/(app)/paywall')} activeOpacity={0.85}>
            <Text style={styles.upgradeBtnText}>✨ Nova Pro'ya Geç — Sınırsız Yaz</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Menu */}
      <View style={styles.menu}>
        <TouchableOpacity style={styles.menuItem} activeOpacity={0.7}>
          <Text style={styles.menuIcon}>🔔</Text>
          <Text style={styles.menuLabel}>Bildirimler</Text>
          <Text style={styles.menuArrow}>›</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.menuItem} activeOpacity={0.7}>
          <Text style={styles.menuIcon}>🔒</Text>
          <Text style={styles.menuLabel}>Gizlilik</Text>
          <Text style={styles.menuArrow}>›</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.menuItem} activeOpacity={0.7}>
          <Text style={styles.menuIcon}>💬</Text>
          <Text style={styles.menuLabel}>Destek</Text>
          <Text style={styles.menuArrow}>›</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.menuItem, { borderBottomWidth: 0 }]} onPress={handleLogout} activeOpacity={0.7}>
          <Text style={styles.menuIcon}>🚪</Text>
          <Text style={[styles.menuLabel, { color: COLORS.error }]}>Çıkış Yap</Text>
          <Text style={styles.menuArrow}>›</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  content: { paddingTop: 60, paddingHorizontal: 20, paddingBottom: 40 },
  title: { fontSize: 32, fontWeight: '800', color: COLORS.text, marginBottom: 28 },
  userCard: {
    flexDirection: 'row', alignItems: 'center', gap: 16,
    backgroundColor: COLORS.bgCard, borderRadius: 20, padding: 20,
    borderWidth: 1, borderColor: COLORS.border, marginBottom: 20,
  },
  avatar: {
    width: 52, height: 52, borderRadius: 26, backgroundColor: COLORS.nova,
    justifyContent: 'center', alignItems: 'center',
  },
  avatarText: { color: '#fff', fontSize: 22, fontWeight: '800' },
  userName: { fontSize: 17, fontWeight: '700', color: COLORS.text },
  userEmail: { color: COLORS.textMuted, fontSize: 13, marginTop: 2 },
  proBadge: { marginLeft: 'auto', backgroundColor: COLORS.accent, borderRadius: 8, paddingHorizontal: 10, paddingVertical: 4 },
  proBadgeText: { color: '#fff', fontSize: 11, fontWeight: '800' },

  subCard: {
    backgroundColor: `${COLORS.nova}10`, borderRadius: 20, padding: 20,
    borderWidth: 1, borderColor: `${COLORS.nova}30`, marginBottom: 24,
  },
  subTitle: { fontSize: 15, fontWeight: '700', color: COLORS.text, marginBottom: 4 },
  subDetail: { color: COLORS.textMuted, fontSize: 13, marginBottom: 12 },
  progressBar: { height: 6, backgroundColor: COLORS.border, borderRadius: 3, marginBottom: 16 },
  progressFill: { height: 6, backgroundColor: COLORS.nova, borderRadius: 3 },
  upgradeBtn: { backgroundColor: COLORS.nova, borderRadius: 14, paddingVertical: 14, alignItems: 'center' },
  upgradeBtnText: { color: '#fff', fontWeight: '700', fontSize: 14 },

  menu: {
    backgroundColor: COLORS.bgCard, borderRadius: 20, borderWidth: 1, borderColor: COLORS.border,
  },
  menuItem: {
    flexDirection: 'row', alignItems: 'center', gap: 14,
    paddingVertical: 16, paddingHorizontal: 20,
    borderBottomWidth: 1, borderBottomColor: COLORS.border,
  },
  menuIcon: { fontSize: 20 },
  menuLabel: { flex: 1, fontSize: 15, color: COLORS.text, fontWeight: '500' },
  menuArrow: { color: COLORS.textDim, fontSize: 20 },
});
