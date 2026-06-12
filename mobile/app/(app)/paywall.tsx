import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { router } from 'expo-router';
import { COLORS } from '../../src/constants';

const PLANS = [
  {
    id: 'monthly',
    label: 'Aylık',
    price: '₺199',
    period: '/ay',
    highlight: false,
    features: ['Sınırsız sayfa', 'Tüm yazı türleri', 'PDF & EPUB export'],
  },
  {
    id: 'yearly',
    label: 'Yıllık',
    price: '₺999',
    period: '/yıl',
    highlight: true,
    badge: '2 ay bedava',
    features: ['Sınırsız sayfa', 'Tüm yazı türleri', 'PDF & EPUB export', 'Basılı kitap indirimi', 'Öncelikli destek'],
  },
];

export default function Paywall() {
  const handlePurchase = (planId: string) => {
    // In-app purchase entegrasyonu buraya eklenecek (RevenueCat)
    Alert.alert('Yakında', 'Ödeme sistemi entegre edilecek.');
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <TouchableOpacity style={styles.close} onPress={() => router.back()}>
        <Text style={styles.closeText}>✕</Text>
      </TouchableOpacity>

      {/* Hero */}
      <View style={styles.hero}>
        <Text style={styles.heroEmoji}>✨</Text>
        <Text style={styles.heroTitle}>Nova Pro</Text>
        <Text style={styles.heroSub}>
          Kitabın 5 sayfayı geçti.{'\n'}Hikayeni sınırsız sürdür.
        </Text>
      </View>

      {/* Features */}
      {['Sınırsız sayfa ve kitap', 'Nova\'nın tüm modları açık', 'PDF, EPUB ve basılı kitap', 'Günlük görevler ve hatırlatmalar', 'Sesli giriş + klavye'].map((f) => (
        <View key={f} style={styles.feature}>
          <Text style={styles.featureCheck}>✓</Text>
          <Text style={styles.featureText}>{f}</Text>
        </View>
      ))}

      {/* Plans */}
      <View style={styles.plans}>
        {PLANS.map((plan) => (
          <TouchableOpacity
            key={plan.id}
            style={[styles.planCard, plan.highlight && styles.planHighlight]}
            onPress={() => handlePurchase(plan.id)}
            activeOpacity={0.85}
          >
            {plan.badge && (
              <View style={styles.planBadge}>
                <Text style={styles.planBadgeText}>{plan.badge}</Text>
              </View>
            )}
            <Text style={styles.planLabel}>{plan.label}</Text>
            <View style={styles.planPriceRow}>
              <Text style={[styles.planPrice, plan.highlight && { color: COLORS.nova }]}>{plan.price}</Text>
              <Text style={styles.planPeriod}>{plan.period}</Text>
            </View>
            <View style={[styles.planBtn, plan.highlight && { backgroundColor: COLORS.nova }]}>
              <Text style={styles.planBtnText}>Seç</Text>
            </View>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={styles.legal}>
        Abonelik App Store / Google Play üzerinden yönetilir.
        İstediğin zaman iptal edebilirsin.
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  content: { paddingHorizontal: 24, paddingTop: 56, paddingBottom: 40 },
  close: { alignSelf: 'flex-end', padding: 8, marginBottom: 8 },
  closeText: { color: COLORS.textMuted, fontSize: 20 },

  hero: { alignItems: 'center', marginBottom: 32 },
  heroEmoji: { fontSize: 56, marginBottom: 12 },
  heroTitle: { fontSize: 40, fontWeight: '900', color: COLORS.nova, letterSpacing: -1, marginBottom: 10 },
  heroSub: { fontSize: 16, color: COLORS.textMuted, textAlign: 'center', lineHeight: 24 },

  feature: { flexDirection: 'row', alignItems: 'center', gap: 14, marginBottom: 14 },
  featureCheck: { color: COLORS.success, fontSize: 18, fontWeight: '700' },
  featureText: { color: COLORS.text, fontSize: 15 },

  plans: { flexDirection: 'row', gap: 14, marginTop: 28, marginBottom: 24 },
  planCard: {
    flex: 1, backgroundColor: COLORS.bgCard, borderRadius: 20, padding: 20,
    borderWidth: 1.5, borderColor: COLORS.border, alignItems: 'center',
  },
  planHighlight: { borderColor: COLORS.nova, backgroundColor: `${COLORS.nova}10` },
  planBadge: {
    backgroundColor: COLORS.nova, borderRadius: 10, paddingHorizontal: 10, paddingVertical: 4,
    marginBottom: 10,
  },
  planBadgeText: { color: '#fff', fontSize: 11, fontWeight: '700' },
  planLabel: { color: COLORS.textMuted, fontSize: 13, fontWeight: '600', marginBottom: 8 },
  planPriceRow: { flexDirection: 'row', alignItems: 'flex-end', gap: 2, marginBottom: 16 },
  planPrice: { fontSize: 30, fontWeight: '900', color: COLORS.text },
  planPeriod: { color: COLORS.textMuted, fontSize: 13, marginBottom: 4 },
  planBtn: {
    backgroundColor: COLORS.bgElevated, borderRadius: 12, paddingVertical: 12,
    paddingHorizontal: 24, width: '100%', alignItems: 'center',
  },
  planBtnText: { color: '#fff', fontWeight: '700', fontSize: 14 },

  legal: { color: COLORS.textDim, fontSize: 12, textAlign: 'center', lineHeight: 18 },
});
