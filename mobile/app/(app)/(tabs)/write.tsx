import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { COLORS } from '../../../src/constants';

export default function Write() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Yazmaya Başla</Text>
      <TouchableOpacity style={styles.btn} onPress={() => router.push('/(app)/select-type')} activeOpacity={0.85}>
        <Text style={styles.btnEmoji}>✨</Text>
        <Text style={styles.btnText}>Yeni Kitap Başlat</Text>
        <Text style={styles.btnSub}>Nova sana eşlik edecek</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg, justifyContent: 'center', paddingHorizontal: 28 },
  title: { fontSize: 32, fontWeight: '800', color: COLORS.text, marginBottom: 32, textAlign: 'center' },
  btn: {
    backgroundColor: COLORS.bgCard, borderRadius: 24, padding: 28,
    alignItems: 'center', borderWidth: 1, borderColor: COLORS.border,
  },
  btnEmoji: { fontSize: 52, marginBottom: 16 },
  btnText: { fontSize: 20, fontWeight: '700', color: COLORS.text, marginBottom: 6 },
  btnSub: { fontSize: 14, color: COLORS.textMuted },
});
